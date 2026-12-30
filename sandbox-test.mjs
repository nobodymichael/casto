import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--no-sandbox", "--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage({
    hasTouch: true,
    viewport: { width: 844, height: 390 },
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.goto("http://localhost:4173/casto/CASTO.html");
  await page.getByText("Sandbox").tap();
  await page.locator("#task").tap();
  await page.getByText("Demolka • WYŁ.").tap();
  await page.screenshot({ path: "/tmp/palety.jpg" });
  await page.getByText("Beton • 64 worki").tap();
  await page.locator("#hint").filter({ hasText: "1600 kg" }).waitFor();
  await page.keyboard.down("ArrowUp");
  await page.waitForTimeout(3600);
  await page.keyboard.up("ArrowUp");
  console.log(await page.locator(".metrics").innerText());
  await page.keyboard.press("z");
  await page.waitForTimeout(2600);
  const result = await page.locator(".metrics").innerText();
  console.log(result, errors);
  assert.match(result, /[1-9]\d* pkt/);
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
