import { chromium } from "playwright";
import sharp from "sharp";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome" });
try {
  await Promise.all(
    [1440, 1280, 768, 390, 360].map(async (width) => {
      const p = await browser.newPage({
        viewport: { width, height: 900 },
        hasTouch: width < 750,
        reducedMotion: width === 360 ? "reduce" : "no-preference",
      });
      p.setDefaultTimeout(5000);
      p.on("pageerror", (e) => console.log(e.message));
      await p.goto(
        width === 1440
          ? new URL("./Portfolio.html", import.meta.url).href
          : "http://localhost:5183/",
      );
      if (width !== 360) await p.click(".opening button");
      await p.waitForTimeout(1350);
      async function drag(el, dx, dy) {
        const r = await el.boundingBox(),
          x = r.x + r.width / 2,
          y = r.y + r.height / 2;
        await p.mouse.move(x, y);
        await p.mouse.down();
        await p.mouse.move(x + dx, y + dy, { steps: 5 });
        await p.mouse.up();
      }
      if (width === 390) await p.screenshot({ path: "../work/smallHero.png" });
      for (const el of await p.locator(".sticker").all()) {
        const old = await el.boundingBox();
        await drag(el, old.x > width / 2 ? -50 : 50, 32);
        const now = await el.boundingBox();
        assert(
          Math.abs(now.x - old.x) > 20,
          width + " " + (await el.getAttribute("class")),
        );
      }
      await p
        .getByRole("button", { name: "Reset stickers", exact: true })
        .click();
      await p.locator(".sim").scrollIntoViewIfNeeded();
      await p.waitForTimeout(750);
      await p.locator(".circuit").scrollIntoViewIfNeeded();
      if (width === 390 || width === 1440)
        await sharp(await p.locator(".sim").screenshot())
          .resize(Math.min(820, width))
          .png()
          .toFile("../work/sim" + width + ".png");
      const node = p.locator(".circuit button").nth(1);
      const path = () => p.locator(".traces path").first().getAttribute("d");
      const before = await path();
      await drag(node, 0, 50);
      assert.notEqual(before, await path());
      await p.click('[aria-label="Reset circuit layout"]');
      assert.equal(before, await path());
      if (width >= 1050)
        await p
          .getByRole("button", { name: "Light", exact: true })
          .dragTo(p.locator(".circuit"), { targetPosition: { x: 48, y: 90 } });
      else await p.getByRole("button", { name: "Light", exact: true }).click();
      assert.match(await p.innerText(".circuit"), /LDR/);
      await p.getByRole("button", { name: "Plant care" }).click();
      assert.match(await p.innerText(".circuit"), /Soil probe/);
      assert.equal(await p.evaluate(() => document.body.scrollWidth), width);
      console.log(width, "passed");
      await p.close();
    }),
  );
} finally {
  await browser.close();
}
