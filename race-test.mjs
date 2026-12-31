import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--no-sandbox", "--enable-unsafe-swiftshader"],
});
try {
  const p = await browser.newPage({
    viewport: { width: 844, height: 390 },
    hasTouch: true,
  });
  const errors = [];
  p.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  p.on("pageerror", (e) => {
    errors.push(e.message);
    console.log(e.message);
  });
  p.on("console", (m) => {
    if (m.type() === "error") console.log(m.text().slice(-300));
  });
  await p.goto(process.argv[2] || "http://localhost:4173/casto/");
  await p.getByText("Plac driftowy").tap();
  await p.locator("#radar").waitFor();
  await p.waitForTimeout(900);
  await p.screenshot({ path: "/tmp/plac.jpg" });
  console.log(await p.locator(".metrics").innerText());
  await p.keyboard.down("w");
  await p.keyboard.down("d");
  await p.keyboard.down("Space");
  await p
    .locator(".metrics")
    .filter({ hasText: /[67-8]\d°/ })
    .waitFor({ timeout: 30000 });
  await p.screenshot({ path: "/tmp/mega.jpg" });
  await p.keyboard.up("Space");
  await p.keyboard.up("d");
  await p.keyboard.up("w");
  console.log(await p.locator(".metrics").innerText());
  await p.keyboard.press("Escape");
  await p.getByText("Menu główne").tap();
  await p.getByText("Sandbox").tap();
  await p.locator(".metrics").waitFor();
  assert.equal(await p.locator("#radar").count(), 0);
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
