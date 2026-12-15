import { chromium } from "playwright";
import assert from "node:assert/strict";
import sharp from "sharp";
const browser = await chromium.launch({ channel: "chrome" });
try {
  for (const width of [1440, 1280, 768, 390, 360]) {
    const p = await browser.newPage({
      viewport: { width, height: 900 },
      hasTouch: width < 740,
      reducedMotion: width === 360 ? "reduce" : "no-preference",
    });
    p.setDefaultTimeout(4000);
    await p.goto(
      width === 1280
        ? new URL("./Portfolio.html#skills", import.meta.url).href
        : "http://localhost:5183/#skills",
    );
    await p.waitForSelector(".toolkey");
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(900);
    assert.equal(await p.locator(".toolkey").count(), 27);
    assert(
      await p.evaluate(
        () =>
          [...document.querySelectorAll(".toolkey img")].every(
            (i) => i.naturalWidth > 0,
          ) && document.body.scrollWidth <= innerWidth,
      ),
    );
    if (width === 1440 || width === 390) {
      await p.addStyleTag({
        content:
          "header{visibility:hidden}.shelf{opacity:1!important;transform:none!important}",
      });
      await sharp(await p.locator(".rack").screenshot())
        .resize(Math.min(900, width))
        .toFile("../work/keys" + width + ".png");
    }
    const key = p.locator(".toolkey").first();
    if (width < 740) await key.tap();
    else {
      await key.focus();
      await key.press("Enter");
    }
    assert.match(await p.innerText("#detail0"), /reusable/);
    if (width === 1280)
      for (const k of await p.locator(".toolkey").all()) {
        await k.click();
        assert.equal(
          await k.getAttribute("aria-pressed"),
          (await k.innerText()) === "React" ? "false" : "true",
        );
      }
    console.log(width, "passed");
    await p.close();
  }
} finally {
  await browser.close();
}

