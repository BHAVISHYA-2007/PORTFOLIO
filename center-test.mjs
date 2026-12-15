import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({ channel: "chrome" });
try {
  await Promise.all(
    [
      [1440, 900],
      [1280, 800],
      [768, 900],
      [664, 587],
      [390, 844],
      [360, 740],
    ].map(async ([width, height]) => {
      const p = await b.newPage({
        viewport: { width, height },
        hasTouch: width < 600,
      });
      await p.goto("http://localhost:5183/#projects");
      await p.waitForTimeout(1200);
      async function check(n) {
        const v = await p.evaluate(() => {
          const rail = document.querySelector(".rail"),
            idx = [...document.querySelectorAll(".chapters button")].findIndex(
              (b) => b.hasAttribute("aria-current"),
            );
          const r = rail.children[idx].getBoundingClientRect();
          return [
            idx,
            Math.round(r.x + r.width / 2 - innerWidth / 2),
            Math.round(r.top),
            Math.round(r.bottom),
            rail.scrollTop,
          ];
        });
        console.log(width, v);
        assert.equal(v[0], n);
        assert.ok(Math.abs(v[1]) <= 1);
      }
      await check(0);
      if (width >= 1050) {
        await p.mouse.wheel(0, Math.round(height * 0.36));
        await p.waitForTimeout(1450);
        await check(1);
      }
      for (const n of [5, 7, 2]) {
        await p.locator(".chapters button").nth(n).click();
        await p.waitForTimeout(1550);
        await check(n);
      }
      await p.close();
    }),
  );
} finally {
  await b.close();
}
