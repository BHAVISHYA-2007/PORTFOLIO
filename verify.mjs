import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({ channel: "chrome" });
try {
  const p = await b.newPage({ reducedMotion: "reduce" }),
    errors = [];
  p.setDefaultTimeout(4500);
  p.on("pageerror", (e) => errors.push(e.message));
  await p.goto(new URL("./Portfolio.html", import.meta.url).href);
  await p.waitForSelector("h1");
  await p.evaluate(() => document.fonts.ready);
  assert(await p.evaluate(() => document.fonts.check('40px "Archivo Black"')));
  const download = p.waitForEvent("download");
  await p.click(".intro [download]");
  assert.equal((await download).suggestedFilename(), "Bhavishya-Bhati.pdf");
  for (const card of await p.locator(".project button").all()) {
    await card.click();
    await p.waitForSelector("dialog[open]");
    console.log(await p.innerText("#title"));
    await p.click("dialog[open] .close");
  }
  assert(
    await p.evaluate(
      () => document.querySelector(".surface img").naturalWidth > 0,
    ),
  );
  await p.click('footer a[href="#home"]');
  await p.route("**/src/Contact.tsx*", async (route) => {
    const r = await route.fetch();
    let body = await r.text();
    body = body.replaceAll(
      "import.meta.env.VITE_FORM_ENDPOINT",
      '"/mock-message"',
    );
    await route.fulfill({ response: r, body });
  });
  let ok = false;
  await p.route("**/mock-message", (route) =>
    route.fulfill({ status: ok ? 200 : 400, body: "{}" }),
  );
  await p.goto("http://localhost:5183/#contact");
  await p.waitForSelector("form");
  for (const [key, val] of Object.entries({
    name: "Test",
    email: "test@example.com",
    subject: "Test",
    message: "Local test",
  }))
    await p.fill('[name="' + key + '"]', val);
  await p.getByText("Send message", { exact: true }).click();
  await p.getByText(/Delivery failed/).waitFor();
  ok = true;
  await p.click("form button");
  await p.getByText(/Message sent/).waitFor();
  assert.deepEqual(errors, []);
  console.log("Offline preview, resume, dialogs and mocked delivery passed");
} finally {
  await b.close();
}
