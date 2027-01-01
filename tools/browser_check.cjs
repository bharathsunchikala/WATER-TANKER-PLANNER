// Run against the local demo. Optional --record saves a short, silent browser walkthrough.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const path = require("node:path");
const baseURL = process.env.DEMO_URL || "http://127.0.0.1:8000";
const record = process.argv.includes("--record");
const docs = path.resolve(__dirname, "../docs");

async function check(browser, width) {
  const viewport = { width, height: width < 600 ? 844 : 820 };
  const video = record && width === 1280;
  const context = await browser.newContext({
    viewport, baseURL, reducedMotion: video ? "no-preference" : "reduce",
    recordVideo: video ? { dir: path.join(docs, "dist"), size: viewport } : undefined,
  });
  const page = await context.newPage();
  const errors = [];
  page.setDefaultTimeout(10000);
  page.on("pageerror", error => errors.push(error.message));
  page.on("response", response => {
    if (response.status() === 429) console.error("Demo message quota reached. Run against a fresh local demo process.");
  });
  page.on("console", message => { if (message.type() === "error") errors.push(message.text()); });
  const pause = async () => { if (video) await page.waitForTimeout(1600); };
  const level = feet => page.locator(".level").filter({ hasText: feet }).waitFor();
  const saved = () => page.evaluate(() => localStorage.getItem("demo"));
  await page.goto("/");
  await level("6 feet");
  await page.evaluate(() => document.fonts.ready);
  if (record) await page.screenshot({ path: path.join(docs, width === 390 ? "mobile.png" : "desktop.png") });
  await pause();
  await page.locator(".examples button").first().click();
  await page.locator(".choices button").first().waitFor();
  await level("6 feet");
  await pause();
  await page.locator(".choices button").first().click();
  await level("4 feet");
  await pause();
  const before = await saved();
  await page.locator(".scenario").evaluate(el => el.scrollIntoView({ block: "center" }));
  await pause();
  await page.getByRole("button", { name: "+12 h", exact: true }).click();
  assert.equal(await page.locator(".projection h3").innerText(), "Book now");
  assert.equal(await saved(), before);
  await pause();
  await page.getByRole("button", { name: "Reset" }).click();
  await page.evaluate(() => window.scrollTo(0, 0));
  await pause();
  await page.locator(".examples button").nth(1).click();
  await pause();
  await page.locator(".choices button").first().click();
  await level("5.5 feet");
  await pause();
  if (video) {
    const recording = page.video();
    await context.close();
    await recording.saveAs(path.join(docs, "walkthrough.webm"));
    await recording.delete();
  } else {
    await page.reload();
    await level("5.5 feet");
    await page.getByRole("button", { name: "Start again" }).click();
    await level("6 feet");
    for (const lang of ["te", "hi", "en"]) {
      await page.locator(`.languages [lang="${lang}"]`).click();
      await page.waitForFunction(lang => document.documentElement.lang === lang, lang);
      await page.locator(".examples button").first().click();
      await page.locator(".choices button").first().click();
      await page.locator(".level").filter({ hasText: /^4 / }).waitFor();
      await page.locator(".box-top button").first().click();
      await page.locator(".level").filter({ hasText: /^6 / }).waitFor();
    }
    for (const [url, selector] of [["/tankers", "table"], ["/accuracy", "h2"], ["/demo/committee", ".history li"]]) {
      await page.goto(url);
      await page.locator(selector).first().waitFor({ state: "attached" });
    }
    assert.ok(await page.locator(".preview .history li").count());
    assert.equal(await page.locator(".preview form, .preview input").count(), 0);
    const health = await (await context.request.get("/api/health")).json();
    if (!health.database) {
      await page.goto("/committee");
      await page.locator(".preview .history li").first().waitFor();
    }
    await context.close();
  }
  assert.deepEqual(errors, []);
  console.log(`Passed at ${width}px`);
}

(async () => {
  const browser = await chromium.launch();
  try {
    for (const width of [390, 1280]) await check(browser, width);
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
