import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--no-sandbox", "--enable-unsafe-swiftshader"],
});
try {
  const p = await browser.newPage({
    viewport: { width: 667, height: 375 },
    hasTouch: true,
  });
  p.on("pageerror", console.error);
  await p.addInitScript(() => {
    window.requestAnimationFrame = (f) => {
      window.frame = f;
      return 1;
    };
    window.time = 100;
    for (let key of [
      "drawElements",
      "drawElementsInstanced",
      "drawArrays",
      "drawArraysInstanced",
    ])
      WebGL2RenderingContext.prototype[key] = () => {};
  });
  await p.goto("http://localhost:4173/casto/");
  await p.locator(".home").waitFor({ state: "attached" });
  const click = (label) => p.getByText(label).evaluate((e) => e.click());
  await click("Rozpocznij zmianę");
  await click("Poranna", { exact: false });
  async function run(key, count, walking = false) {
    const precise = !walking && (key === "s" || (key === "w" && count > 10));
    if (precise) await p.keyboard.down("ShiftLeft");
    if (key) await p.keyboard.down(key);
    let result = await p.evaluate((n) => {
      for (let i = 0; i < n; i++) window.frame((window.time += 90));
      return [
        document.querySelector(".metrics")?.innerText,
        document.querySelector("#hint")?.innerText,
        document.querySelector("#task")?.innerText,
      ];
    }, count);
    if (key) await p.keyboard.up(key);
    if (precise) {
      await p.keyboard.up("ShiftLeft");
      await run("Space", 2);
    }
    console.log(key, count, result.join(" "));
    return result.join(" ");
  }
  for (const [key, n] of [
    ["f", 1],
    ["w", 41],
    ["g", 1],
    ["s", 62],
    ["g", 1],
    ["w", 22],
    ["f", 1],
  ])
    await run(key, n, true);
  await run("d", 15);
  await run("ArrowUp", 52);
  assert.match(await run("w", 24), /0.0 km|Podnieś/);
  assert.match(await run("", 5), /Podnieś/);
  await run("ArrowUp", 2);
  assert.match(await run("", 2), /kg/);
  await run("s", 28);
  await run("", 5);
  await run("ArrowDown", 52);
  await run("w", 28);
  await run("", 5);
  await run("ArrowDown", 4);
  assert.match(await run("", 2), /100 pkt/);
  await run("s", 25);
  await run("", 6);
  await run("x", 10);
  for (let cam of ["TPP", "FPV", "FORK", "ISO"]) {
    await run("c", 2);
    assert.equal(await p.locator("#cam").textContent(), cam);
  }
  await p.keyboard.press("Escape");
  await click("Menu główne");
  await click("Sandbox");
  for (const [key, n] of [
    ["f", 1],
    ["w", 41],
    ["g", 1],
    ["s", 62],
    ["g", 1],
    ["w", 22],
    ["f", 1],
  ])
    await run(key, n, true);
  await run("d", 15);
  await run("ArrowUp", 52);
  await run("w", 24);
  await run("", 5);
  await run("ArrowUp", 2);
  await run("s", 28);
  await run("", 5);
  await run("ArrowDown", 52);
  await run("x", 11);
  assert.match(await run("w", 9), /kg/);
} finally {
  await browser.close();
}
