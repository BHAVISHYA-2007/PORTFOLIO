import { chromium } from "playwright";
import sharp from "sharp";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome" });
try {
  await Promise.all(
    [1280, 390].map(async (width) => {
      const p = await browser.newPage({
        viewport: { width, height: 850 },
        hasTouch: width === 390,
      });
      p.setDefaultTimeout(4000);
      const errors = [];
      p.on("pageerror", (e) => errors.push(e.message));
      await p.goto("http://localhost:5183/#assembly");
      await p.waitForSelector("#assembly");
      await p.evaluate(() => document.fonts.ready);
      const snap = async (name, selector, amount) => {
        await p.evaluate(
          ([sel, v]) => {
            const r = document.querySelector(sel).getBoundingClientRect();
            window.scrollTo(0, scrollY + r.top - 90 + v);
          },
          [selector, amount],
        );
        await p.waitForTimeout(800);
        await sharp(await p.screenshot())
          .resize(width === 390 ? 230 : 500)
          .toFile("../work/" + name + width + ".png");
      };
      await snap("build", "#assembly", 180);
      await snap("end", "#assembly", 740);
      await snap("cards", "#achievements", 640);
      await snap("wall", "#certificates", 0);
      const grip = p.locator(".grip").first(),
        box = await grip.boundingBox();
      await p.mouse.move(box.x + 40, box.y + 20);
      await p.mouse.down();
      await p.mouse.move(box.x + 65, box.y + 48, { steps: 6 });
      await p.mouse.up();
      assert.ok((await grip.boundingBox()).x > box.x + 10);
      await p.locator(".inspect").first().click();
      await p.click('[aria-label="Zoom in"]');
      await p.click('[aria-label="Toggle fullscreen"]');
      await p.waitForTimeout(250);
      console.log(
        width,
        await p.evaluate(() => [
          document.fullscreenElement?.className,
          document.body.scrollWidth,
        ]),
      );
      await p.click('[aria-label="Close certificate"]');
      await snap("work", "#projects", width === 390 ? 0 : 255);
      console.log(errors);
      assert.deepEqual(errors, []);
    }),
  );
} finally {
  await browser.close();
}
