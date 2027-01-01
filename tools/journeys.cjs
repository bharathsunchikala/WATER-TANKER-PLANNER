const assert = require("node:assert/strict");
const { chromium } = require("playwright");
const live = process.argv.includes("--api");
const baseURL = process.env.DEMO_URL || (live ? "http://127.0.0.1:8000" : "http://127.0.0.1:5173");

async function run(browser, width) {
  const page = await browser.newPage({ baseURL, viewport: { width, height: 860 }, reducedMotion: "reduce" });
  page.setDefaultTimeout(9000);
  const errors = [],
    writes = [];
  let outage = false,
    sessions = 0;
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (msg) => {
    if (msg.type() === "error" && !(outage && msg.text().includes("Failed to load resource")))
      errors.push(msg.text());
  });
  page.on("request", (req) => {
    const path = new URL(req.url()).pathname;
    if (!path.startsWith("/api/")) return;
    if (!live || !path.startsWith("/api/v1/")) errors.push("Unexpected API " + path);
    if (path.endsWith("/demo/session")) sessions++;
    if (req.method() === "POST" && path.endsWith("/bookings"))
      writes.push([req.headers()["idempotency-key"], req.postDataJSON()]);
    if (
      req.headers()["x-supplier-token"] &&
      !path.endsWith("/status") &&
      !(path.endsWith("/simulator/update") && req.postDataJSON().scenario === "tanker_delivery")
    )
      errors.push("Unexpected supplier header");
  });
  await page.addInitScript(() => {
    window.spoken = [];
    Object.defineProperty(window, "speechSynthesis", {
      value: {
        cancel() {},
        speak(s) {
          window.spoken.push([s.lang, s.text]);
        },
      },
    });
    window.SpeechRecognition = class {
      start() {
        setTimeout(() => this.onresult({ results: [[{ transcript: "వాటర్ ట్యాంకర్ బుక్ చేయి" }]] }), 50);
      }
      abort() {}
    };
    // The stub supplies an already recognized transcript, without a real microphone.
    Object.defineProperty(navigator, "mediaDevices", { value: undefined });
  });
  const button = (name) => page.getByRole("button", { name, exact: true });
  const text = (value) => page.getByText(value, { exact: true }).first().waitFor();
  const role = (value) => page.getByLabel("Role", { exact: true }).selectOption(value);
  const lang = (value) => page.getByLabel("Language", { exact: true }).selectOption(value);
  const fit = async () => {
    await page.evaluate(() => document.fonts.ready);
    assert.ok(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
      "Overflow at " + width + " " + page.url(),
    );
  };
  const menu = async () => {
    if (width <= 1050) await button("Menu").click();
  };
  const nav = async (path) => {
    await menu();
    await page.locator('nav a[href="' + path + '"]').click();
    await page.waitForURL((url) => url.pathname === path);
    await page.locator('nav a[aria-current="page"][href="' + path + '"]').waitFor({ state: "attached" });
    if (path === "/voice") await page.locator(".chat").waitFor();
  };
  const reset = async () => {
    await menu();
    await button("Reset demo").click();
    await page.getByRole("dialog").getByRole("button", { name: "Reset demo" }).click();
    await page.getByRole("dialog").waitFor({ state: "hidden" });
    await text("8 hours");
    await text("5,000 L");
    await text(live ? "Supplier A" : "AquaFlow Tankers");
  };
  const review = async () => {
    await page.locator(".offers .offer button").first().click();
    await button("Confirm booking").waitFor();
  };
  const book = async () => {
    await review();
    await button("Confirm booking").click();
    await page.locator(".routeMap").waitFor();
  };
  const stage = async (n) =>
    page
      .locator(".timeline .done")
      .nth(n - 1)
      .waitFor();
  const passed = (n) => console.log((live ? "API" : "mock") + " " + width + "px case " + n + " passed");
  try {
    await page.goto("/");
    await page.locator(".metrics").waitFor();
    await fit();
    await page.locator(".demoMode").click();
    await button("Water level").click();
    await text("8 hours");
    await text("5,000 L");
    await text("₹1,500");
    await book();
    await fit();
    await page.reload();
    await stage(1);
    assert.equal(sessions, live ? 1 : 0);
    for (let i = 2; i <= (live ? 4 : 5); i++) {
      await button("Advance delivery").click();
      await stage(i);
    }
    await nav("/");
    await text("10,000 L");
    await text(/No tanker needed/);
    await role("admin");
    await page.locator(".stats").getByText("₹1,500", { exact: true }).first().waitFor();
    await fit();
    await reset();
    passed(1);
    await lang("te");
    await nav("/voice");
    await page.locator(".mic").click();
    const answer = page.locator(".bubble:not(.user)").last();
    await answer.waitFor();
    assert.match(await answer.innerText(), /[\u0c00-\u0c7f]/);
    await answer.locator("button").click();
    assert.equal(await page.evaluate(() => window.spoken.at(-1)[0]), "te-IN");
    assert.equal(writes.length, live ? 1 : 0);
    await page.locator(".chat a").click();
    await fit();
    await page.locator(".offer button").first().click();
    await button("బుకింగ్ నిర్ధారించు").click();
    await page.locator(".routeMap").waitFor();
    await fit();
    await lang("en");
    await reset();
    passed(2);
    await lang("hi");
    await nav("/voice");
    await page.locator(".command input").fill("कितना पानी बचा है?");
    await page.locator(".command button").click();
    await answer.waitFor();
    assert.match(await answer.innerText(), /[\u0900-\u097f].*5,000/);
    assert.equal(await page.evaluate(() => window.spoken.at(-1)[0]), "hi-IN");
    await fit();
    await lang("en");
    passed(3);
    await nav("/sim");
    await button("Unexpected leak").click();
    await text(live ? /Possible leakage/ : /Unusual consumption/);
    await fit();
    await role("admin");
    await text(live ? /Possible leakage/ : /Unusual consumption/);
    await page.locator(".recharts-surface").first().waitFor();
    if (live) {
      await text(/Possible leakage/);
      await text("950 L");
    }
    await fit();
    await reset();
    passed(4);
    await button("Adjust level").click();
    await button("75%").click();
    await button("Save changes").click();
    await text("15,000 L");
    await text(/No tanker needed/);
    await nav("/book");
    await text(/No tanker needed/);
    assert.equal(await page.locator(".offer button:enabled").count(), 0);
    await reset();
    passed(5);
    await book();
    await role("supplier");
    await button("Reject booking").click();
    await text(/No active delivery/);
    await role("caretaker");
    await text(live ? "Supplier C" : "SwiftDrop Supply");
    await text("₹1,700");
    await review();
    assert.equal(writes.length, live ? 3 : 0);
    await button("Confirm booking").click();
    await page.locator(".routeMap").waitFor();
    await nav("/history");
    await page.locator(".orderRow").nth(1).waitFor();
    await fit();
    await reset();
    passed(6);
    await review();
    if (live) {
      // Commit the real request and deliberately lose its response.
      await page.route(
        "**/api/v1/bookings",
        async (route) => {
          if (route.request().method() !== "POST") return route.continue();
          const res = await route.fetch();
          assert.equal(res.status(), 200);
          await route.abort("failed");
        },
        { times: 1 },
      );
      outage = true;
    } else await page.context().setOffline(true);
    await button("Confirm booking").evaluate((b) => {
      b.click();
      b.click();
    });
    if (live) {
      await button("Refresh status").waitFor();
      await button("Retry same booking").click();
    } else await page.context().setOffline(false);
    await page.locator(".routeMap").waitFor();
    outage = false;
    if (live) {
      assert.equal(writes.length, 6);
      assert.ok(writes.at(-1)[0]);
      assert.deepEqual(writes.at(-1), writes.at(-2));
    }
    await nav("/history");
    await page.locator(".orderRow").waitFor();
    assert.equal(await page.locator(".orderRow").count(), 1);
    passed(7);
    await reset();
    await nav("/history");
    await text("No bookings yet");
    await nav("/voice");
    assert.equal(await page.locator(".bubble").count(), 0);
    await nav("/explore");
    await page.locator(".proseBlock").first().waitFor();
    await fit();
    await nav("/about");
    await page.locator(".proseBlock").first().waitFor();
    await fit();
    await nav("/");
    await text("8 hours");
    passed(8);
    if (live) {
      await nav("/sim");
      await button("ML forecast").click();
      await button("Save changes").click();
      await text(/Gradient boosting/);
      await nav("/");
      await text(/Gradient boosting/);
      await page.reload();
      await text(/Gradient boosting/);
      await reset();
      await book();
      await button("Cancel booking").click();
      await text("Booking cancelled");
      await page.reload();
      await text("Booking cancelled");
      // Invalidate the actual visitor session using reset outside the UI.
      const token = await page.evaluate(
        () =>
          JSON.parse(
            sessionStorage.getItem(
              Object.keys(sessionStorage).find((k) => k.startsWith("jalmitra.session.")),
            ),
          ).session_token,
      );
      const res = await page.request.post(
        new URL("/api/v1/demo/reset", process.env.API_URL || baseURL).href,
        { headers: { Authorization: "Bearer " + token } },
      );
      assert.equal(res.status(), 200);
      outage = true;
      await page.reload();
      await button("Start a new demo").click();
      await text("8 hours");
      outage = false;
      assert.equal(writes.length, 7);
      console.log("ML planning, refresh, cancellation and expired session recovery passed");
    }
    assert.deepEqual(errors, []);
  } catch (e) {
    console.error(page.url(), errors, (await page.locator("body").innerText()).slice(-1100));
    throw e;
  } finally {
    await page.close();
  }
}
(async () => {
  const browser = await chromium.launch();
  try {
    for (const width of [1440, 390]) await run(browser, width);
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
