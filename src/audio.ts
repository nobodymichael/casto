import traction from "./traction.wav?inline";
import pump from "./pump.wav?inline";
import reverse from "./reverse.wav?inline";
let ctx: AudioContext, master: GainNode;
function loop(url: string) {
  const src = ctx.createBufferSource(),
    gain = ctx.createGain();
  gain.gain.value = 0;
  src.loop = true;
  src.connect(gain).connect(master);
  const raw = Uint8Array.from(atob(url.split(",")[1]), (c) => c.charCodeAt(0));
  const samples = new Int16Array(raw.buffer, 44);
  const buffer = ctx.createBuffer(1, samples.length, 24000);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < samples.length; i++) data[i] = samples[i] / 32768;
  src.buffer = buffer;
  src.start();
  return (rate: number, level: number) => {
    src.playbackRate.setTargetAtTime(rate, ctx.currentTime, 0.11);
    gain.gain.setTargetAtTime(level, ctx.currentTime, 0.042);
  };
}
let driveLoop: ReturnType<typeof loop>,
  pumpLoop: typeof driveLoop,
  reverseLoop: typeof driveLoop;
export function sound() {
  if (ctx) {
    ctx.resume();
    return;
  }
  ctx = new AudioContext();
  master = ctx.createGain();
  const limiter = ctx.createDynamicsCompressor();
  master.connect(limiter).connect(ctx.destination);
  noise = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  road = texture(0.85);
  oil = texture(3);
  grip = texture(7);
  let echo = ctx.createDelay(),
    gain = ctx.createGain();
  echo.delayTime.value = 0.061;
  gain.gain.value = 0.08;
  master.connect(echo).connect(gain).connect(ctx.destination);
  driveLoop = loop(traction);
  pumpLoop = loop(pump);
  reverseLoop = loop(reverse);
}
export function tone(f: number, d = 0.12) {
  if (!ctx) return;
  let o = ctx.createOscillator(),
    v = ctx.createGain();
  o.type = "triangle";
  o.frequency.value = f;
  v.gain.value = 0.105;
  v.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + d);
  o.connect(v).connect(master);
  o.start();
  o.stop(ctx.currentTime + d);
}
export function engine(
  speed: number,
  lifting: boolean,
  level: number,
  slip: number,
  throttle: boolean,
  mass: number,
  down: boolean,
  sideSpeed = 0,
) {
  if (!ctx) return;
  master.gain.setTargetAtTime(level, ctx.currentTime, 0.03);
  const rpm = Math.abs(speed + slip),
    load = throttle ? 1 : 0.48,
    moving = Math.min(1, rpm * 2);
  const spin = Math.min(
    1,
    Math.max(Math.abs(slip) / 4, Math.abs(sideSpeed) / 2),
  );
  driveLoop(0.68 + rpm * 0.145, moving * (0.36 + 0.12 * mass) * load);
  pumpLoop(down ? 0.64 : 1 - mass * 0.17, lifting ? (down ? 0.09 : 0.26) : 0);
  reverseLoop(1, speed < -0.08 ? 0.18 : 0);
  road(115 + rpm * 48, Math.min(1, Math.abs(speed) / 4) * (0.55 + mass * 0.24));
  oil(down ? 1060 : 550 + mass * 200, lifting ? (down ? 0.16 : 0.3) : 0);
  grip(1200 + 180 * Math.sin(ctx.currentTime * 11), spin * 0.46);
}
let noise: AudioBuffer,
  road: ReturnType<typeof texture>,
  oil: typeof road,
  grip: typeof road;
function texture(q: number) {
  const src = ctx.createBufferSource(),
    bp = ctx.createBiquadFilter(),
    amp = ctx.createGain();
  src.buffer = noise;
  src.loop = true;
  bp.type = "bandpass";
  bp.Q.value = q;
  amp.gain.value = 0;
  src.connect(bp).connect(amp).connect(master);
  src.start(0, Math.random() * 2);
  return (hz: number, g: number) => {
    bp.frequency.setTargetAtTime(hz, ctx.currentTime, 0.075);
    amp.gain.setTargetAtTime(g, ctx.currentTime, 0.052);
  };
}
export function impact(power: number) {
  if (!ctx) return;
  for (let j = 0; j < (power > 1 ? 7 : 3); j++) {
    const t = ctx.currentTime + j * (power > 1 ? 0.105 : 0.042),
      duration = 0.13 + power * 0.11;
    const src = ctx.createBufferSource(),
      bp = ctx.createBiquadFilter(),
      amp = ctx.createGain();
    src.buffer = noise;
    bp.type = j ? "bandpass" : "lowpass";
    bp.frequency.value = j ? 300 + Math.random() * 1500 : 185;
    bp.Q.value = j ? 2 : 1;
    amp.gain.setValueAtTime((power * (j ? 0.92 : 3)) / (1 + j * 0.35), t);
    amp.gain.exponentialRampToValueAtTime(0.001, t + duration);
    src.connect(bp).connect(amp).connect(master);
    src.start(t, Math.random(), duration);
  }
}
