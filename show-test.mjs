import { chromium } from "playwright";
import sharp from "sharp";
import assert from "node:assert/strict";
const b = await chromium.launch({ channel: "chrome" });
try {
  await Promise.all(
    [1440, 1280, 768, 390, 360].map(async (width) => {
      let p = await b.newPage({
        viewport: { width, height: width === 1280 ? 800 : 900 },
        hasTouch: width < 750,
      });
      p.on("pageerror", (e) => console.log(e.message));
      p.setDefaultTimeout(6000);
      await p.goto("http://localhost:5183/#projects");
      await p.waitForSelector(".rail");
      await p.waitForTimeout(1250);
      async function snap(n) {
        if ([1440, 390].includes(width))
          await sharp(await p.screenshot())
            .resize(Math.min(width, 830))
            .png()
            .toFile("../work/" + n + width + ".png");
      }
      await snap("projects");
      console.log(
        width,
        await p.evaluate(() => [
          document.body.scrollWidth,
          document.querySelector("#projects").className,
          document.querySelector(".rail").getBoundingClientRect().top,
          document.querySelector(".chapters").getBoundingClientRect().bottom,
        ]),
      );
      await p.click('[aria-label="Next project"]');
      await p.waitForTimeout(1150);
      console.log(
        width,
        await p.locator(".chapters [aria-current]").getAttribute("aria-label"),
      );
      await p.click('[aria-label="View Kolam"]');
      await p.click("dialog[open] .close");
      await p.goto("http://localhost:5183/#arcade");
      await p.reload();
      await p.waitForTimeout(1100);
      await snap("arc");
      await p.click(".launch");
      await p.waitForTimeout(1250);
      assert.match(await p.innerText(".scores"), /PTS 1/);
      await p.keyboard.press("Space");
      await p.getByText("Star Catch", { exact: true }).click();
      await p.click(".launch");
      await p.waitForTimeout(2900);
      assert.match(await p.innerText(".scores"), /PTS 1/);
      await p.keyboard.press("Space");
      await p.goto("http://localhost:5183/#home");
      await p.waitForTimeout(1200);
      await snap("home");
      await p.close();
    }),
  );
} finally {
  await b.close();
}
