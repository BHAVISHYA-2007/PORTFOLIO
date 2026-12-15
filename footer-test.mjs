import { chromium } from "playwright";
import sharp from "sharp";
import assert from "node:assert/strict";
const b = await chromium.launch({ channel: "chrome" });
try {
  await Promise.all(
    [360, 664, 1440].map(async (width) => {
      const p = await b.newPage({
        viewport: { width, height: 820 },
        reducedMotion: width === 664 ? "reduce" : "no-preference",
        hasTouch: width < 700,
      });
      await p.goto(new URL("./Portfolio.html#contact", import.meta.url).href);
      await p.waitForSelector("footer.signoff");
      await p.evaluate(async () => {
        await document.fonts.ready;
        window.scrollTo(0, document.body.scrollHeight);
      });
      await p.waitForTimeout(400);
      assert.equal(await p.locator(".socialStamps svg").count(), 3);
      assert.equal(await p.evaluate(() => document.body.scrollWidth), width);
      await sharp(await p.locator("footer").screenshot())
        .resize(Math.min(650, width))
        .toFile("../work/footer" + width + ".png");
      await p.locator(".liftOff").click();
      await p.waitForFunction(() => scrollY === 0, null, { timeout: 5500 });
      console.log(
        width,
        await p.evaluate(() => [scrollY, document.activeElement.className]),
      );
      assert.equal(await p.evaluate(() => scrollY), 0);
    }),
  );
} finally {
  await b.close();
}
