import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome" });
try {
  for (const width of [1440, 390]) {
    const p = await browser.newPage({
      viewport: { width, height: 900 },
      hasTouch: width === 390,
      isMobile: width === 390,
    });
    p.setDefaultTimeout(4000);
    await p.goto("http://localhost:5183/#skills");
    await p.waitForSelector(".rack");
    await p.waitForTimeout(1100);
    const keys = p.locator(".toolkey");
    const centers = () =>
      p.evaluate(() =>
        Array.from(document.querySelectorAll(".toolkey"), (el) => {
          let r = el.getBoundingClientRect();
          return [
            r.left + r.width / 2,
            r.top + el.querySelector(".solid").offsetHeight / 2 + 6,
          ];
        }),
      );
    const initial = await centers();
    const [x, y] = initial[0],
      target = initial[1];
    if (width === 1440) {
      await p.mouse.move(x, y);
      await p.mouse.down();
      await p.mouse.move(target[0] + 20, y, { steps: 7 });
      await p.mouse.up();
    } else {
      const session = await p.context().newCDPSession(p);
      for (let i = 0; i <= 8; i++) {
        await session.send("Input.dispatchTouchEvent", {
          type: i ? "touchMove" : "touchStart",
          touchPoints: [{ x: x + ((target[0] - x + 8) * i) / 8, y }],
        });
        await p.waitForTimeout(16);
      }
      await session.send("Input.dispatchTouchEvent", {
        type: "touchEnd",
        touchPoints: [],
      });
    }
    await p.waitForTimeout(600);
    let positions = await centers();
    console.log(width, initial.slice(0, 3), positions.slice(0, 3));
    assert((await p.locator(".displaced").count()) >= 2);
    assert.equal(await p.locator(".expanded").count(), 0);
    assert(positions.every(([x]) => x >= 0 && x <= width));
    await p.getByText("Reset logos").click();
    await p.waitForTimeout(650);
    assert.equal(await p.locator(".displaced").count(), 0);
    assert.deepEqual(await centers(), initial);
    if (width === 1440) {
      await p.mouse.move(x, y);
      await p.mouse.down();
      await p.mouse.move(...initial[7], { steps: 10 });
      await p.mouse.up();
      await p.waitForTimeout(300);
      assert(
        await keys.nth(7).evaluate((e) => e.classList.contains("displaced")),
      );
      await p.getByText("Reset logos").click();
      await p.waitForTimeout(600);
    }
    await keys.first().click();
    assert.match(await p.innerText("#detail0"), /reusable/);
    await p.close();
  }
} finally {
  await browser.close();
}
