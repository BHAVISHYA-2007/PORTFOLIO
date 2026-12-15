import { chromium } from "playwright";
import assert from "node:assert/strict";
import sharp from "sharp";
const b = await chromium.launch({
  channel: "chrome",
  args: [
    "--use-fake-device-for-media-stream",
    "--use-fake-ui-for-media-stream",
  ],
});
try {
  for (const width of [390, 1280, 360]) {
    const p = await b.newPage({
      viewport: { width, height: 850 },
      reducedMotion: width === 390 ? "reduce" : "no-preference",
    });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.setDefaultTimeout(12000);
    await p.goto(
      width !== 360
        ? "http://localhost:5183/#explore"
        : new URL("./Portfolio.html#explore", import.meta.url).href,
    );
    const click = (s) => p.locator(s).first().click();
    const tile = (i) => click(".extraTiles button:nth-child(" + i + ")");
    const snap = async (name) =>
      sharp(await p.screenshot())
        .resize(width === 390 ? 250 : 540)
        .toFile("../work/" + name + width + ".png");
    const exit = async () => {
      await p.keyboard.press("Escape");
      await p.waitForSelector(".extras dialog", { state: "hidden" });
    };
    await p.waitForSelector(".extraTiles");
    await p.locator("#explore").scrollIntoViewIfNeeded();
    await snap("tiles");
    await tile(1);
    for (const [q, a] of [
      ["what projects have you built?", "Delhi Sudarshan"],
      ["Tell me about Tatva", "Android"],
      ["its stack", "Voice"],
      ["What are your skills?", "React"],
      ["Experience", "ACTS"],
      ["Awards", "VisionX"],
    ]) {
      await p.fill(".bbChat input", q);
      await p.keyboard.press("Enter");
      assert.ok(
        (await p.locator(".transcript div").last().innerText()).includes(a),
        q,
      );
    }
    await snap("chat");
    await exit();
    await tile(2);
    await p.waitForTimeout(380);
    await snap("globe");
    await click(".placeList button:nth-child(3)");
    await p.waitForTimeout(1200);
    await snap("local");
    await exit();
    await tile(3);
    if (width !== 360) {
      await click(".booth button");
      await p.getByText("Capture", { exact: true }).click();
      assert.equal(
        await p
          .locator("video[muted],.booth video")
          .last()
          .evaluate((v) => v.srcObject === null),
        true,
      );
    }
    await p.setInputFiles(".fileBtn input", "public/media/editorial.webp");
    await p.fill(".booth input[maxlength]", "Test");
    await p.getByText("Violet", { exact: true }).click();
    await snap("booth");
    const download = p.waitForEvent("download");
    await click(".saveCard");
    assert.equal(
      (await sharp(await (await download).path()).metadata()).width,
      768,
    );
    await exit();
    await p.keyboard.type("orbit");
    await click(".secret");
    await p.locator("header .logo").click({ clickCount: 5 });
    await click(".secret");
    assert.deepEqual(errors, []);
    assert.equal(await p.evaluate(() => document.body.scrollWidth), width);
    console.log("passed", width);
    await p.close();
  }
} finally {
  await b.close();
}
