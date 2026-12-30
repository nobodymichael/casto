import { chromium } from "playwright";
import { mkdirSync } from "node:fs";
mkdirSync("shots", { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--no-sandbox", "--enable-unsafe-swiftshader"],
});
const p = await browser.newPage({
  hasTouch: true,
  viewport: { width: 1366, height: 768 },
});
p.on("pageerror", console.error);
await p.goto("http://localhost:4173/casto/");
await p.waitForSelector(".home");
for (const [width, height] of process.env.QUICK
  ? []
  : [
      [1366, 768],
      [667, 375],
      [844, 390],
      [874, 402],
      [1920, 1080],
    ]) {
  await p.setViewportSize({ width, height });
  await p.waitForTimeout(600);
  await p.screenshot({ path: "shots/home" + width + ".jpg" });
  await p.getByText("Sandbox").tap();
  await p.waitForTimeout(500);
  await p.screenshot({ path: "shots/game" + width + ".jpg" });
  await p.keyboard.press("Escape");
  await p.getByText("Menu główne").tap();
}
await p.setViewportSize({ width: 844, height: 390 });
await p.goto("http://localhost:4173/casto/CASTO.html");
await p.getByText("Sandbox").tap();
await p.waitForTimeout(800);
await p.screenshot({ path: "shots/iso.jpg" });
await p.keyboard.press("m");
await p.locator(".map").waitFor();
await p.screenshot({ path: "shots/plan.jpg" });
await p.keyboard.press("m");
if (!process.env.CLEAN) await p.keyboard.press("F3");
const cdp = await p.context().newCDPSession(p);
let rect = await p.locator(".wheel").boundingBox();
await cdp.send("Input.dispatchTouchEvent", {
  type: "touchStart",
  touchPoints: [{ x: rect.x + rect.width * 0.8, y: rect.y + 20 }],
});
await p
  .locator(".metrics")
  .filter({ hasText: "90°" })
  .waitFor({ timeout: 12000 });
await cdp.send("Input.dispatchTouchEvent", {
  type: "touchEnd",
  touchPoints: [],
});
console.log(
  await p.locator(".metrics").innerText(),
  await p.locator("pre").innerText(),
);
if (!(await p.locator(".metrics").innerText()).includes("90°"))
  throw Error("Skręt dotykowy");
await p.screenshot({ path: "shots/touch.jpg" });
await browser.close();
