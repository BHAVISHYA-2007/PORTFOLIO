import { chromium } from "playwright";
import sharp from "sharp";
import assert from "node:assert/strict";
const b = await chromium.launch({ channel: "chrome" }),
  errors = [];
try {
  await Promise.all(
    [1440, 1280, 768, 390, 360].map(async (width) => {
      const p = await b.newPage({
        viewport: {
          width,
          height: width === 1440 ? 900 : width === 1280 ? 800 : 844,
        },
        reducedMotion: width === 360 ? "reduce" : "no-preference",
      });
      p.setDefaultTimeout(5000);
      p.on("pageerror", (e) => errors.push(e.message));
      p.on("console", (m) => {
        if (m.type() === "error") errors.push(m.text());
      });
      await p.goto("http://localhost:5183");
      await p.waitForSelector("h1");
      await p.evaluate(() => document.fonts.ready);
      await p.waitForTimeout(8050);
      const info = await p.evaluate(() => [
        document.body.scrollWidth,
        document.querySelector("h1").getBoundingClientRect().right,
        document.querySelector(".line:last-child").getBoundingClientRect()
          .right,
        document.querySelector(".marquee").offsetTop,
      ]);
      console.log(width, info);
      assert.equal(info[0], width);
      await sharp(await p.screenshot())
        .resize(Math.min(width, 850))
        .toFile("../work/" + width + ".png");
      if (width <= 800) await p.click(".menu");
      await p.click('nav a[href="#projects"]');
      await p.waitForTimeout(1400);
      console.log(
        width,
        await p.evaluate(
          () => document.querySelector("#projects").getBoundingClientRect().top,
        ),
      );
      await p.click("article button");
      assert(await p.locator("dialog[open]").isVisible());
      await p.keyboard.press("Escape");
      await p.click(".launch");
      await p.keyboard.press("ArrowDown");
      await p.keyboard.press("Space");
      assert.equal(await p.innerText(".launch"), "Resume");
      assert.equal(
        await p.evaluate(() => document.querySelector("form").checkValidity()),
        false,
      );
    }),
  );
} finally {
  console.log(errors);
  await b.close();
}
assert.equal(errors.length, 0);
