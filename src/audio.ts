let ctx: AudioContext,
  master: GainNode,
  motor: OscillatorNode,
  volume: GainNode;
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
  motor = ctx.createOscillator();
  volume = ctx.createGain();
  volume.gain.value = 0;
  motor.connect(volume).connect(master);
  motor.start();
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
function voice(type: OscillatorType) {
  const osc = ctx.createOscillator(),
    gain = ctx.createGain();
  gain.gain.value = 0;
  osc.type = type;
  osc.connect(gain).connect(master);
  osc.start();
  return (hz: number, amp: number) => {
    osc.frequency.setTargetAtTime(hz, ctx.currentTime, 0.065);
    gain.gain.setTargetAtTime(amp, ctx.currentTime, 0.045);
  };
}
let voices: ReturnType<typeof voice>[] | undefined;
export function engine(
  speed: number,
  lifting: boolean,
  level: number,
  slip: number,
  throttle: boolean,
  mass: number,
  down: boolean,
) {
  if (!ctx) return;
  voices ??= [
    voice("triangle"),
    voice("sine"),
    voice("triangle"),
    voice("sine"),
  ];
  const [drive, inverter, pump, rubber] = voices;
  master.gain.setTargetAtTime(level, ctx.currentTime, 0.03);
  const rpm = Math.abs(speed + slip),
    load = throttle ? 1 : 0.48,
    moving = Math.min(1, rpm * 2);
  const now = ctx.currentTime,
    spin = Math.min(1, Math.abs(slip) / 4);
  const base = 48 + rpm * 18;
  volume.gain.setTargetAtTime(moving * (0.14 + 0.09 * mass), now, 0.06);
  motor.frequency.setTargetAtTime(base, now, 0.095);
  drive(base * 2.013, moving * 0.072 * load);
  inverter(base * 4.98, moving * (0.04 + mass * 0.025) * load);
  pump(123 + mass * 36 + 2 * Math.sin(now * 29), lifting && !down ? 0.096 : 0);
  rubber(660 + rpm * 34 + 32 * Math.sin(now * 23), spin * 0.041);
  road(115 + rpm * 48, Math.min(1, Math.abs(speed) / 4) * (0.55 + mass * 0.24));
  oil(down ? 1060 : 550 + mass * 200, lifting ? (down ? 0.16 : 0.3) : 0);
  grip(1200 + 180 * Math.sin(now * 11), spin * 0.46);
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
