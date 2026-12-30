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
  p.on("pageerror", console.error);
  await p.goto(process.argv[2] || "http://localhost:4173/casto/");
  await p.getByText("Sandbox").tap();
  await p.keyboard.down("Space");
  await p.keyboard.down("w");
  await p.getByText(/Poślizg/).waitFor();
  await p.waitForTimeout(1400);
  console.log(await p.locator("#hint").innerText());
  assert.match(await p.locator(".metrics").innerText(), /0.0 km/);
  await p.screenshot({ path: "/tmp/spin.jpg" });
  await p.keyboard.up("Space");
  await p.waitForFunction(
    () => !document.querySelector(".metrics").innerText.includes("0.0 km"),
  );
  console.log(await p.locator(".metrics").innerText());
  await p.keyboard.up("w");
  await p.keyboard.down("Space");
  await p.locator(".metrics").filter({ hasText: "0.0 km" }).waitFor();
  await p.keyboard.up("Space");
  await p.keyboard.down("d");
  await p.locator(".metrics").filter({ hasText: "90°" }).waitFor();
  await p.keyboard.up("d");
  await p.screenshot({ path: "/tmp/side.jpg" });
} finally {
  await browser.close();
}
