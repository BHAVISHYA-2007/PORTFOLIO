import { chromium } from "playwright";
import sharp from "sharp";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome" });
try {
  for (const width of [1280, 360]) {
    const p = await browser.newPage({
      viewport: { width, height: 850 },
      hasTouch: width === 360,
      reducedMotion: "reduce",
    });
    p.setDefaultTimeout(3500);
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    await p.goto(
      width === 360
        ? new URL("./Portfolio.html#arcade", import.meta.url).href
        : "http://localhost:5183/#arcade",
    );
    const root = p.locator("#arcade"),
      btn = (s) => root.locator(s);
    const click = async (s) => (width === 360 ? btn(s).tap() : btn(s).click());
    const snap = async (name) =>
      sharp(await p.screenshot())
        .resize(width === 360 ? 280 : 600)
        .toFile("../work/cab" + width + name + ".png");
    await root.scrollIntoViewIfNeeded();
    await click("[aria-label=Sound]");
    await snap("start");
    for (let i = 1; i <= 8; i++) {
      await click(".games button:nth-child(" + i + ")");
      await click(".launch");
      if (i === 1) {
        await click("[aria-label=Fullscreen]");
        await click('[aria-label="Exit fullscreen"]');
        await click("[aria-label=ArrowDown]");
      }
      if (i === 2) {
        await p.waitForTimeout(1350);
        await snap("brick");
      }
      if (i === 3) {
        await click(".tileGrid button:first-child");
        await snap("grid");
      }
      if (i === 4) await click(".pad button:nth-child(2)");
      if (i === 5) {
        await click(".tileGrid button:first-child");
        await click(".tileGrid button:nth-child(2)");
        assert.equal(await btn(".tileGrid img").count(), 2);
      }
      if (i === 6) {
        await btn("input").fill(await btn("code").innerText());
        await snap("typing");
        assert.ok(!(await btn(".scores").innerText()).startsWith("PTS 0"));
      }
      if (i === 7) {
        await snap("debug");
        await click(".debug button:first-of-type");
      }
      console.log(width, i, await btn(".scores").innerText());
      await click(".launch");
      await btn(".cabOverlay").waitFor();
      await click('[aria-label="Reset game"]');
    }
    await click(".games button:nth-child(2)");
    await btn(".scores")
      .getByText(/BEST [1-9]/)
      .waitFor();
    assert.deepEqual(errors, []);
    assert.equal(await p.evaluate(() => document.body.scrollWidth), width);
    await p.close();
  }
} finally {
  await browser.close();
}
