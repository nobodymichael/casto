import { t, step, spawn, reset, keys, drop } from "./sim";
import { render, view } from "./view";
import { bhp } from "./people";
import { fallen } from "./impact";
import { racks } from "./map";
function advance(n: number, ...inputs: string[]) {
  keys.clear();
  inputs.forEach((k) => keys.add(k));
  for (let i = 0; i < n; i++) step(0.015);
}
export function run(test: string) {
  reset();
  keys.clear();
  view.zoom = 0.92;
  const show = () => render(false, false, 0.4);
  if (test === "pivot") {
    Object.assign(t, { x: 1.5, z: 24.1, d: Math.PI / 2 });
    keys.add("KeyW");
    for (let i = 0; i < 650 && t.a < Math.PI * 2; i++) step(1 / 120);
    keys.clear();
    const cx = t.x - 1.62 * Math.sin(t.a),
      cz = t.z + 1.62 * Math.cos(t.a);
    show();
    return (
      t.hit === 0 &&
      t.a >= 2 * Math.PI &&
      Math.hypot(cx - 1.5, cz - 25.72) < 0.01
    );
  }
  if (test === "road") {
    Object.assign(t, { x: -12.85, z: -21, a: Math.PI });
    advance(305, "KeyW");
    const peak = t.v * 3.6;
    advance(50);
    show();
    return peak >= 19.99 && t.v * 3.6 > 16 && t.v * 3.6 < peak;
  }
  if (test === "impact") {
    const rack = racks.find((r) => r.id === 58 && r.side === 1)!;
    Object.assign(t, { x: rack.x, z: 25.8 });
    advance(180, "KeyW");
    advance(140);
    show();
    return fallen.get(rack)?.angle === Math.PI / 2;
  }
  if (test === "delivery") {
    Object.assign(t, { x: -7.1, z: 24.6, a: Math.PI });
    advance(1);
    show();
    return true;
  }
  Object.assign(t, { x: 1.75, z: 6 });
  advance(1);
  const load = spawn(0, 1.75, 4.76);
  advance(140, "ArrowUp");
  if (t.load !== load) throw Error("pickup");
  if (test === "gravity") {
    drop();
    advance(12);
    const mid = load.y;
    advance(70);
    return mid > 0 && mid < 2.1 && load.y === 0 && load.broken;
  }
  if (test === "tilt") {
    advance(60, "KeyQ");
    show();
    return Math.abs(load.g.rotation.x - 0.105) < 0.001;
  }
  bhp.root.position.set(1.8, 3.2);
  advance(20, "KeyW");
  show();
  if (t.v !== 0 || !t.warning || t.inspections !== 1) return false;
  advance(69, "ArrowDown");
  advance(3, "KeyW");
  return !t.warning && t.v > 0;
}
