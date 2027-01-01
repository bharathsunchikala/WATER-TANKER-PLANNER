const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const baseURL = process.env.DEMO_URL || "http://127.0.0.1:5173";
async function check(browser, width) {
  const page = await browser.newPage({
    baseURL,
    viewport: { width, height: width === 390 ? 844 : 900 },
    reducedMotion: "reduce",
  });
  const errors = [];
  page.setDefaultTimeout(7500);
  page.on("pageerror", (err) => errors.push(err.message));
  page.on("request", (req) => {
    if (new URL(req.url()).pathname.startsWith("/api/")) errors.push("Unexpected API in demo");
  });
  const button = (name) => page.getByRole("button", { name, exact: true });
  const role = (value) => page.getByLabel("Role", { exact: true }).selectOption(value);
  const state = () => page.evaluate(() => JSON.parse(localStorage.getItem("jalmitra.v1")));
  const fit = async () =>
    assert.ok(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
      "Overflow at " + width + " " + page.url(),
    );
  const open = async (path) => {
    await page.goto(path);
    await page.locator("main h1").waitFor();
    await fit();
  };
  const book = async () => {
    await button("Book tanker").first().click();
    await button("Confirm booking").click();
    await page.locator(".routeMap").waitFor();
  };
  await open("/");
  await page.getByText("8 hours", { exact: true }).waitFor();
  await page.evaluate(() => {
    window.SpeechRecognition = undefined;
    window.webkitSpeechRecognition = undefined;
  });
  await button("Tap to speak").click();
  await page.getByText(/Speech unavailable/).waitFor();
  await button("How much water is remaining?").click();
  await page.locator(".bubble.user").waitFor();
  await button("Clear conversation").click();
  await page.keyboard.press("Escape");
  if (process.argv.includes("--record")) {
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(1300);
    await page.screenshot({ path: "docs/jalmitra-" + width + ".png", fullPage: true });
  }
  await button("Adjust level").click();
  await button("50%").click();
  await button("Save changes").click();
  await page.getByText("10,000 L", { exact: true }).waitFor();
  await page.getByText(/No tanker needed/).waitFor();
  assert.equal(await button("Book tanker").count(), 0);
  await button("Adjust level").click();
  await page.getByRole("slider").fill("6000");
  await button("Save changes").click();
  await book();
  await fit();
  await role("supplier");
  await button("Reject booking").click();
  await role("caretaker");
  assert.equal((await state()).orders[0].name, "BlueSpring Water");
  await page.getByText("AquaFlow Tankers", { exact: true }).waitFor();
  await book();
  await role("supplier");
  await button("Accept booking").click();
  for (let j = 0; j < 3; j++) await button("Advance delivery").click();
  assert.equal((await state()).settings.water, 11000);
  await page.reload();
  await page.locator(".stats").waitFor();
  assert.equal((await state()).settings.water, 11000);
  assert.equal((await state()).orders.length, 2);
  await role("admin");
  await button("Last 30 days").click();
  await page.locator(".recharts-surface").first().waitFor();
  await fit();
  await page.locator('input[name="budget"]').fill("900");
  await button("Save changes").click();
  await page.getByText("Changes saved").waitFor();
  await role("caretaker");
  await button("Adjust level").click();
  await button("25%").click();
  await button("Save changes").click();
  await page.getByText(/No eligible supplier/).waitFor();
  await open("/sim");
  await button("Unexpected leak").click();
  await page.getByText(/Unusual consumption/).waitFor();
  await open("/voice");
  await button("Book a water tanker").click();
  await page.locator(".bubble.user").waitFor();
  assert.equal((await state()).orders.length, 2);
  await button("Clear conversation").click();
  await page.getByLabel("Language", { exact: true }).selectOption("hi");
  await page.locator(".command input").fill("टंकी आधी भरी है");
  await page.locator(".command button").click();
  await page.locator(".bubble.user").waitFor();
  assert.equal((await state()).settings.water, 10000);
  await page.getByLabel("Language", { exact: true }).selectOption("te");
  await page.locator(".command input").fill("సంపులో పావు వంతు నీళ్లు ఉన్నాయి");
  await page.locator(".command button").click();
  await page.locator(".bubble.user").nth(1).waitFor();
  assert.equal((await state()).settings.water, 5000);
  await page.getByLabel("Language", { exact: true }).selectOption("en");
  for (const path of ["/book", "/history", "/about", "/explore", "/track"]) await open(path);
  if (width <= 1050) await button("Menu").click();
  await button("Reset demo").click();
  await page.getByRole("dialog").getByText("Reset demo", { exact: true }).last().click();
  await page.locator(".tank").waitFor();
  assert.equal((await state()).orders.length, 0);
  await button("Demo Mode").click();
  for (let i = 0; i < 3; i++) await button("Next").click();
  await page.getByRole("dialog").getByRole("button", { name: "Close" }).last().click();
  await button("Emergency help").click();
  await page.getByRole("dialog").locator(".offer").first().waitFor();
  await fit();
  await page.getByRole("dialog").getByRole("button", { name: "Book tanker" }).first().click();
  await button("Cancel booking").click();
  assert.equal((await state()).orders.length, 0);
  await page.keyboard.press("Escape");
  if (width === 1440) {
    await button("Dark mode").click();
    await page.locator("html.dark").waitFor();
    await book();
    await page.evaluate(() => {
      const key = "jalmitra.v1",
        v = JSON.parse(localStorage.getItem(key));
      v.orders[0].changed -= 41000;
      localStorage.setItem(key, JSON.stringify(v));
    });
    await page.reload();
    await page.locator(".timeline .done").nth(4).waitFor();
    assert.equal((await state()).settings.water, 10000);
  }
  assert.deepEqual(errors, []);
  await page.close();
  console.log("Passed " + width + "px");
}
(async () => {
  const browser = await chromium.launch();
  try {
    for (const width of [1440, 768, 390]) await check(browser, width);
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
