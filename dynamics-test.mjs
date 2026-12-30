import { drive, flex, rest } from "./src/dynamics.ts";
import assert from "node:assert/strict";
function simulate(kg, height) {
  const state = { ...rest, v: 0, h: height };
  let x = 0,
    peak = 0;
  function run(seconds, gas, brake) {
    for (let i = 0; i < seconds * 120; i++) {
      const before = state.v;
      state.v = drive(state, 1 / 120, gas, brake, false, kg / 1200, 1);
      x += state.v / 120;
      flex(state, 1 / 120, kg / 1200, (state.v - before) * 120, 0, x);
      peak = Math.max(peak, Math.abs(height * Math.sin(state.pitch)));
    }
    return state.v * 3.6;
  }
  const speeds = [
    run(1, 1, false),
    run(1, 1, false),
    run(2, 1, false),
    run(3, 1, false),
  ];
  const coast = run(1, 0, false);
  const start = x;
  run(2, 0, true);
  assert.equal(state.v, 0);
  run(5, 0, false);
  assert.ok(Math.abs(state.pitch) < 0.005);
  return { speeds, coast, stopping: x - start, peak };
}
const empty = simulate(0, 0.1),
  heavy = simulate(1100, 5);
console.log({ empty, heavy });
assert.equal(empty.speeds.at(-1), 20);
assert.ok(
  empty.speeds[0] < empty.speeds[1] && empty.speeds[1] < empty.speeds[2],
);
assert.ok(empty.coast > 16 && empty.coast < 20);
assert.ok(heavy.stopping > empty.stopping && heavy.speeds[0] < empty.speeds[0]);
assert.ok(heavy.peak > 0.25 && empty.peak < 0.01);
const steady = [0.25, 0.5, 0.75, 1].map((gas) => {
  const state = { ...rest, v: 0 };
  for (let i = 0; i < 2400; i++)
    state.v = drive(state, 1 / 120, gas, false, false, 0, 1);
  return state.v * 3.6;
});
console.log("25%, 50%, 75%, 100%", steady);
assert.ok(steady.every((v, i) => !i || v > steady[i - 1]));
import { slide } from "./src/dynamics.ts";
function drift(v, d, brake, slow = false, kg = 0) {
  const s = { ...rest, v, d };
  for (let i = 0; i < 20; i++) slide(s, 1 / 120, brake, slow, kg / 1200, 1);
  return s.sideSpeed;
}
const rear = drift(5, 0.45, true);
assert(rear < -0.8);
assert.equal(drift(5, -0.45, true), -rear);
assert.equal(drift(5, 0, true), 0);
assert.equal(drift(1, 0.45, true), 0);
assert.equal(drift(5, 0.45, true, true), 0);
assert(Math.abs(drift(5, 0.45, false)) < Math.abs(rear));
assert(Math.abs(drift(5, 0.45, true, false, 1600)) < Math.abs(rear));
console.log("rear slip m/s", rear);
