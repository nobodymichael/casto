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
  master.connect(ctx.destination);
  let echo = ctx.createDelay(),
    gain = ctx.createGain();
  echo.delayTime.value = 0.15;
  gain.gain.value = 0.18;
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
  v.gain.value = 0.3;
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
  volume.gain.setTargetAtTime(moving * 0.16, ctx.currentTime, 0.045);
  motor.frequency.setTargetAtTime(65 + rpm * 35, ctx.currentTime, 0.07);
  drive(145 + rpm * 117, moving * 0.15 * load);
  inverter(
    380 + rpm * 208 + 12 * Math.sin(ctx.currentTime * 18),
    moving * 0.09 * load,
  );
  pump(440 + 9 * Math.sin(ctx.currentTime * 25), lifting ? 0.11 : 0);
  rubber(
    1020 + rpm * 72 + 55 * Math.sin(ctx.currentTime * 32),
    Math.min(1, Math.abs(slip) / 4) * 0.085,
  );
}
