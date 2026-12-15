import { chromium } from "playwright";
import sharp from "sharp";
import assert from "node:assert/strict";
const b = await chromium.launch({ channel: "chrome" });
try {
  await Promise.all(
    [390, 1440].map(async (width) => {
      const p = await b.newPage({ viewport: { width, height: 850 } });
      const url =
        width === 390
          ? new URL("./Portfolio.html", import.meta.url).href
          : "http://localhost:5183/";
      await p.goto(url);
      await p.waitForSelector(".opening");
      const t = Date.now();
      for (const ms of [1300, 5000]) {
        await p.waitForTimeout(Math.max(0, ms - Date.now() + t));
        await sharp(await p.screenshot())
          .resize(width === 390 ? 240 : 580)
          .toFile("../work/i" + width + ms + ".png");
      }
      await p.waitForSelector(".opening", { state: "detached", timeout: 4000 });
      console.log(width, Date.now() - t);
      await p.reload();
      await p.click(".opening button");
      assert.equal(await p.locator(".opening").count(), 0);
      await p.goto(url + "#achievements");
      await p.reload();
      await p.waitForSelector(".honors");
      await p.waitForTimeout(1000);
      assert.equal(await p.locator(".opening").count(), 0);
      console.log(
        await p.evaluate(() => [
          document.body.scrollWidth,
          ...Array.from(document.querySelectorAll(".honors img")).map(
            (x) => x.naturalWidth,
          ),
        ]),
      );
      if (width === 1440)
        await sharp(await p.locator(".honors").screenshot())
          .resize(630)
          .toFile("../work/honors.png");
    }),
  );
} finally {
  await b.close();
}
