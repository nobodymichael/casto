import { build } from "vite";
import { chromium } from "playwright";
import assert from "node:assert/strict";
import { resolve } from "node:path";
const out = await build({
  configFile: false,
  logLevel: "error",
  build: {
    write: false,
    lib: {
      entry: resolve("src/physics-check.ts"),
      formats: ["iife"],
      name: "testGame",
    },
  },
});
const browser = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--no-sandbox", "--enable-unsafe-swiftshader"],
});
try {
  const p = await browser.newPage({ viewport: { width: 800, height: 450 } });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await p.addScriptTag({ content: out[0].output[0].code });
  for (const scenario of process.argv.length > 2
    ? process.argv.slice(2)
    : [
        "load17",
        "load18",
        "load19",
        "load20",
        "load21",
        "chaos",
        "exit",
        "walk",
        "parking",
        "warehouse",
        "smoking",
        "wood",
        "shop",
        "cart",
        "facade",
        "checkout",
        "guardrail",
        "safe",
        "doors",
        "turn",
        "yard",
        "wall",
        "donut",
        "drift",
        "driftRack",
        "hinge",
        "pivot",
        "road",
        "tilt",
        "gravity",
        "guard",
        "impact",
        "delivery",
      ]) {
    const result = await p.evaluate((name) => {
      try {
        return testGame.run(name);
      } catch (e) {
        return String(e);
      }
    }, scenario);
    console.log(scenario, result);
    if (result !== true) errors.push([scenario, result]);
    await p.screenshot({ path: "/tmp/" + scenario + ".jpg" });
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
