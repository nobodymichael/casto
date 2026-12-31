import { race, setRace, route, tickRace } from "./circuit";
import { board, person, customers, floorState, toggleBarrier } from "./floor";
import { gates, secured } from "./store";
import {
  t,
  items,
  step,
  spawn,
  reset,
  keys,
  drop,
  supply,
  sandbox,
} from "./sim";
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
  t.real = false;
  keys.clear();
  view.zoom = 0.92;
  const show = () => render(false, false, 0.4);
  if (test === "lap") {
    setRace(true);
    const car = { x: 240, z: 0, a: 0, v: 8, sideSpeed: 0 };
    for (const i of [479, 480]) {
      car.x = route[i].x;
      car.z = route[i].z;
      tickRace(car, 0.1);
    }
    if (race.lap) return false;
    for (const p of route) {
      car.x = p.x;
      car.z = p.z;
      tickRace(car, 0.1);
    }
    const ok = Number(race.lap) === 1 && race.next === 1 && race.best > 0;
    setRace(false);
    return ok;
  }
  if (test === "track") {
    setRace(true);
    Object.assign(t, race.spawn);
    advance(175, "KeyW");
    const speed = t.v * 3.6;
    advance(21, "KeyD", "KeyW");
    advance(9, "Space");
    show();
    const result = [speed, t.sideSpeed, race.points, race.next];
    setRace(false);
    if (speed < 30 || Math.abs(t.sideSpeed) < 0.5 || result[2] <= 0)
      throw Error(JSON.stringify(result));
    return true;
  }
  if (test.startsWith("load")) {
    const id = Number(test.slice(4));
    view.quality = "PIXEL";
    const result = supply(id);
    const p = t.load;
    if (!p) return result;
    advance(95, "ArrowUp");
    show();
    if (p.y < 0.9) return "stuck " + p.y;
    drop();
    advance(80);
    return p.broken && p.y === 0 && !t.load;
  }
  if (test === "chaos") {
    sandbox.chaos = true;
    const rack = racks.find((r) => r.id === 58 && r.side === 1)!;
    Object.assign(t, { x: rack.x, z: 25.8, v: 4 });
    advance(200, "KeyW");
    sandbox.chaos = false;
    return fallen.has(rack);
  }
  if (test === "exit") {
    board(t, items);
    const client = customers.find((c) => c.id === 58)!;
    client.progress = 7;
    client.model.root.position.z = 7;
    person.set(0.1, 0, 1.8);
    toggleBarrier(t);
    person.set(0.1, 0, 19.8);
    toggleBarrier(t);
    if (secured(58)) return false;
    advance(1200);
    toggleBarrier(t);
    return secured(58);
  }
  if (test === "walk") {
    board(t, items);
    if (!floorState.walking) return false;
    advance(245, "KeyW");
    const first = toggleBarrier(t);
    advance(373, "KeyS");
    const second = toggleBarrier(t);
    show();
    if (!secured(58))
      throw Error(first + " " + second + " " + JSON.stringify(person));
    advance(135, "KeyW");
    board(t, items);
    return !floorState.walking;
  }
  if (test === "parking" || test === "warehouse") {
    const g = gates[test === "parking" ? 1 : 0];
    const dir = Math.sign(g.z);
    Object.assign(t, { x: g.x, z: 24 * dir, a: dir === 1 ? Math.PI : 0 });
    advance(245, "KeyW");
    advance(70, "Space");
    show();
    return t.z * dir > 32;
  }
  if (
    [
      "doors",
      "turn",
      "smoking",
      "wood",
      "shop",
      "cart",
      "facade",
      "checkout",
      "guardrail",
    ].includes(test)
  ) {
    const [x, z, a] = (
      {
        doors: [-29.415, -7, 0],
        turn: [1.44, 13, 0],
        smoking: [6, 36, 0],
        wood: [6, -22, 0],
        shop: [-30, 3, 0],
        cart: [-10, 39, 0],
        facade: [-14, 50, Math.PI],
        checkout: [-2, 25, Math.PI],
        guardrail: [1.4, 13, 0],
      } as Record<string, number[]>
    )[test];
    Object.assign(t, { x, z, a });
    if (test === "turn") {
      advance(80, "KeyD");
      advance(290, "ArrowUp");
    }
    advance(3);

    show();

    return true;
  }
  if (test === "safe") {
    const rack = racks.find((r) => r.id === 58 && r.side === 1)!;
    Object.assign(t, { x: rack.x, z: 25.8, v: 5.2 });
    advance(180, "KeyW");
    show();
    return !fallen.size && t.hit > 0;
  }
  if (test === "drift" || test === "driftRack") {
    Object.assign(t, {
      x: 1.5,
      z: test === "driftRack" ? 24.1 : 26.4,
      v: 5.5,
      d: 0.48,
    });
    advance(12, "Space");
    const slip = t.sideSpeed;
    const rearX = t.x - 1.57 * Math.sin(t.a);
    show();
    advance(40, "KeyA");
    if (test === "driftRack") return t.hit > 0 && Math.abs(t.sideSpeed) < 0.35;
    if (t.hit || Math.abs(t.sideSpeed) >= 0.35 || rearX >= 1.43 || slip >= -0.8)
      throw Error(
        JSON.stringify({ slip, rearX, end: t.sideSpeed, hits: t.hit }),
      );
    return (
      slip < -0.8 && rearX < 1.43 && Math.abs(t.sideSpeed) < 0.35 && t.hit === 0
    );
  }
  if (test === "hinge") {
    Object.assign(t, { x: 1.5, z: 24.1 });
    const { x, z } = t;
    advance(80, "KeyD");
    if (t.d !== Math.PI / 2 || Math.hypot(t.x - x, t.z - z) > 0.001)
      return false;
    advance(55, "KeyW", "KeyA");
    return t.a > 0 && t.d < Math.PI / 2 && t.x > x && t.z < z;
  }
  if (test === "pivot") {
    Object.assign(t, { x: 1.5, z: 24.1, d: Math.PI / 2 });
    keys.add("KeyW");
    for (let i = 0; i < 1150 && t.a < Math.PI * 2; i++) step(1 / 120);
    keys.clear();
    const cx = t.x - 1.57 * Math.sin(t.a),
      cz = t.z + 1.57 * Math.cos(t.a);
    show();
    return (
      t.hit === 0 &&
      t.a >= 2 * Math.PI &&
      Math.hypot(
        cx + 0.22 * Math.cos(t.a) - 1.72,
        cz + 0.22 * Math.sin(t.a) - 25.67,
      ) < 0.01
    );
  }
  if (test === "road") {
    floorState.night = true;
    Object.assign(t, { x: -17.5, z: -21, a: Math.PI });
    advance(305, "KeyW");
    const peak = t.v * 3.6;
    advance(50);
    show();
    return peak >= 19.99 && t.v * 3.6 > 16 && t.v * 3.6 < peak;
  }
  if (test === "impact") {
    t.real = true;
    const rack = racks.find((r) => r.id === 58 && r.side === 1)!;
    Object.assign(t, { x: rack.x, z: 25.8, v: 5.2 });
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
  advance(75);
  advance(3, "KeyW");
  return !t.warning && t.v > 0;
}
