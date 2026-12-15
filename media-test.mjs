import { chromium } from "playwright";
import sharp from "sharp";
import assert from "node:assert/strict";
const b = await chromium.launch({ channel: "chrome" });
try {
  const p = await b.newPage({
    viewport: { width: 1440, height: 900 },
    reducedMotion: "reduce",
  });
  p.setDefaultTimeout(6000);
  await p.goto(new URL("./Portfolio.html", import.meta.url).href);
  await p.waitForSelector("h1");
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: "Preview.png" });
  for (const selector of [".sim"]) {
    await p.locator(selector).scrollIntoViewIfNeeded();
    await p.waitForTimeout(500);
    await sharp(await p.locator(selector).screenshot())
      .resize(630)
      .toFile("../work/" + selector.slice(1) + ".png");
  }
  assert.equal(await p.locator("video, #gallery, a[href*=gallery]").count(),0);
  await p.getByText("Night light", { exact: true }).click();
  assert.equal(await p.innerText("output"), "Lamp · ON");
  await p.locator(".monitor input").press("End");
  assert.equal(await p.innerText("output"), "Lamp · OFF");
  await p.locator(".monitor input").press("Home");
  assert.equal(await p.innerText("output"), "Lamp · ON");
  const dl = p.waitForEvent("download");
  await p.click(".monitor a");
  assert.equal((await dl).suggestedFilename(), "automation.js");
  console.log("Simulator passed");
} finally {
  await b.close();
}
