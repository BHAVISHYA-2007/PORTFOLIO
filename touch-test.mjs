import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const p = await browser.newPage({
    hasTouch: true,
    isMobile: true,
    viewport: { width: 390, height: 844 },
  });
  await p.goto(new URL("./Portfolio.html", import.meta.url).href);
  await p.click(".opening button");
  await p.waitForTimeout(1500);
  const c = await p.context().newCDPSession(p);
  async function swipe(x, y, dx, dy) {
    for (let i = 0; i <= 12; i++) {
      await c.send("Input.dispatchTouchEvent", {
        type: i ? "touchMove" : "touchStart",
        touchPoints: [{ x: x + (dx * i) / 12, y: y + (dy * i) / 12 }],
      });
      await p.waitForTimeout(18);
    }
    await c.send("Input.dispatchTouchEvent", {
      type: "touchEnd",
      touchPoints: [],
    });
  }
  const face = p.locator(".faceKey");
  const r = await face.boundingBox();
  await swipe(r.x + r.width / 2, r.y + r.height / 2, -96, -155);
  await p.waitForTimeout(260);
  assert((await face.boundingBox()).x < r.x - 70);
  assert.equal(await p.evaluate(() => scrollY), 0);
  await swipe(185, 410, 0, -180);
  await p.waitForTimeout(600);
  assert(await p.evaluate(() => scrollY > 100));
  await p
    .locator(".circuit")
    .evaluate((el) => el.scrollIntoView({ block: "center" }));
  await p.waitForTimeout(850);
  const node = p.locator(".circuit button").nth(1),
    rect = await node.boundingBox();
  await swipe(rect.x + rect.width / 2, rect.y + rect.height / 2, 0, 64);
  assert((await node.boundingBox()).y > rect.y + 45);
  await p.getByRole("button", { name: "Moisture", exact: true }).tap();
  assert.match(await p.innerText(".circuit"), /Soil probe/);
  console.log("Touch throw, normal scroll, component drag and tap passed");
} finally {
  await browser.close();
}
