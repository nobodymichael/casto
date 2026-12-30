import { chromium } from "playwright";
import { build } from "vite";
import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
const bundle = await build({
  configFile: false,
  logLevel: "error",
  build: {
    write: false,
    lib: { entry: "src/audio.ts", formats: ["iife"], name: "gameSound" },
  },
});
const browser = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  const page = await browser.newPage();
  await page.addScriptTag({ content: bundle[0].output[0].code });
  const data = await page.evaluate(async () => {
    let ctx;
    window.AudioContext = class extends OfflineAudioContext {
      constructor() {
        super(1, 24000 * 8, 24000);
        ctx = this;
      }
    };
    gameSound.sound();
    for (let i = 0; i < 80; i++) {
      if (i) {
        const waiting = ctx.suspend(i / 10);
        if (i === 1) window.result = ctx.startRendering();
        else ctx.resume();
        await waiting;
      }
      const speed =
        i >= 45 && i < 68
          ? -1.5
          : Math.max(0, Math.min(i * 0.15, (42 - i) * 0.45));
      gameSound.engine(speed, i >= 45 && i < 68, 0.6, 0, i < 30, 1, false);
      if (i === 72) gameSound.impact(1.45);
    }
    ctx.resume();
    const buffer = await window.result;
    return Array.from(buffer.getChannelData(0));
  });
  const wav = Buffer.alloc(44 + data.length * 2);
  wav.write("RIFF");
  wav.writeUInt32LE(wav.length - 8, 4);
  wav.write("WAVEfmt ", 8);
  wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(1, 20);
  wav.writeUInt16LE(1, 22);
  wav.writeUInt32LE(24000, 24);
  wav.writeUInt32LE(48000, 28);
  wav.writeUInt16LE(2, 32);
  wav.writeUInt16LE(16, 34);
  wav.write("data", 36);
  wav.writeUInt32LE(data.length * 2, 40);
  let peak = 0;
  data.forEach((v, i) => {
    peak = Math.max(peak, Math.abs(v));
    wav.writeInt16LE(Math.round(v * 32767), 44 + 2 * i);
  });
  assert(peak > 0.03 && peak < 1);
  console.log("peak", peak);
  writeFileSync("/tmp/casto-audio.wav", wav);
} finally {
  await browser.close();
}
