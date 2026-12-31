import { race, driftYard } from "./circuit";
import { burst, fragments } from "./burst";
import { onFloor, floorState, resetFloor, humanAt, aisleAt } from "./floor";
import { boundary, secured } from "./store";
import { slide, drive, flex, rest, controls } from "./dynamics";
import { cart, spill } from "./events";
import { pallet, scene } from "./art";
import { startPose, wallX, slots, racks } from "./map";
import { width, goods } from "./products";
import { body, nose, fork, mast, inner, wheels } from "./truck";
import { advanceFalls, fallen, topple } from "./impact";
import { staff, bhp, szymon, patrol, resetPatrol } from "./people";
import { Quaternion, Vector3 } from "three";
export const keys = new Set<string>(),
  rad = Math.PI / 180,
  clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(x, b));
const { sin, cos, abs, hypot } = Math;
export function spawn(
  i: number,
  x: number,
  z: number,
  y = 0,
  a = 0,
  n = i === 13 ? 0 : 5,
) {
  let p = {
    i,
    x,
    z,
    y,
    a,
    n,
    g: pallet(i, n),
    w: width(i),
    h: 0.17 + n * 0.21,
    kg: Math.round(goods[i][1] * (n ? n / 5 : 1)),
    broken: false,
  };
  items.push(p);
  draw(p);
  return p;
}
type Load = {
  i: number;
  x: number;
  y: number;
  z: number;
  a: number;
  n: number;
  g: ReturnType<typeof pallet>;
  w: number;
  h: number;
  kg: number;
  broken: boolean;
};
export const items: Load[] = [];
function draw(p: Load) {
  p.g.position.set(p.x, p.y, p.z);
  p.g.rotation.set(0, -p.a, p.broken ? 0.085 : 0, "YXZ");
}
export const t = {
  x: startPose.x,
  z: startPose.z,
  a: 0,
  d: 0,
  ...rest,
  v: 0,
  slip: 0,
  h: 0.09,
  shift: 0,
  tilt: 0,
  battery: 100,
  real: false,
  load: null as Load | null,
  hit: 0,
  placed: 0,
  distance: 0,
  damage: 0,
  inspections: 0,
  warning: 0,
  crash: 0,
  ready: false,
};
export function reset() {
  controls.turn = 0;
  controls.pedal = 1;
  falling.clear();
  fragments(2);
  sandbox.points = 0;
  fallen.clear();
  resetPatrol();
  resetFloor();
  cart.visible = spill.visible = false;
  items.forEach((p) => {
    scene.remove(p.g);
    p.g.children.forEach((m) => {
      if ("dispose" in m) (m as any).dispose();
    });
  });
  items.length = 0;
  Object.assign(t, {
    x: startPose.x,
    z: startPose.z,
    a: 0,
    d: 0,
    ...rest,
    v: 0,
    slip: 0,
    h: 0.09,
    shift: 0,
    tilt: 0,
    battery: 100,
    load: null,
    hit: 0,
    placed: 0,
    distance: 0,
    damage: 0,
    inspections: 0,
    warning: 0,
    crash: 0,
  });
  slots.forEach((s, i) => {
    if (s.filled)
      spawn(
        s.type,
        s.x,
        s.z,
        s.y,
        Math.PI / 2,
        s.addr === "58-04-3"
          ? 4
          : s.type === 7 || s.type === 16
            ? 5
            : 3 + (i % 3),
      );
  });
  const osb = spawn(17, 8.74, -26.23);
  spawn(17, 8.74, -26.23, osb.h);
  spawn(17, 5.48, -26.23);
  spawn(5, -5.95, 28.5);
  spawn(0, -8, 27);
  spawn(4, -8, 28.6);
  spawn(13, -4, 27);
  spawn(13, -4, 28.6);
  sync();
}
function sync() {
  body.position.set(t.x, 0, t.z);
  body.rotation.y = -t.a;
  nose.rotation.y = -t.d;
  mast.rotation.set(t.tilt + t.pitch, 0, t.roll);
  fork.position.set(t.shift, t.h, 0);
  inner.position.y = t.h * 0.29;
  if (t.load) {
    let v = fork.localToWorld(offset.clone());
    Object.assign(t.load, { x: v.x, y: v.y, z: v.z, a: t.a + t.d + relative });
    fork
      .getWorldQuaternion(t.load.g.quaternion)
      .multiply(yaw.setFromAxisAngle(up, -relative));
    t.load.g.position.copy(v);
  }
}
const yaw = new Quaternion(),
  up = new Vector3(0, 1, 0);
let offset = new Vector3(),
  relative = 0;
function local(p: { x: number; z: number }) {
  let x = p.x - t.x,
    z = p.z - t.z,
    a = t.a + t.d;
  return {
    side: x * cos(a) + z * sin(a) - t.shift,
    depth: x * sin(a) - z * cos(a) + sin(t.tilt) * t.h,
  };
}
function aligned(p: Load) {
  if (
    items.some(
      (q) =>
        q !== p &&
        hypot(q.x - p.x, q.z - p.z) < 0.19 &&
        abs(q.y - p.y - p.h) < 0.04,
    )
  )
    return false;
  if (falling.has(p) || fallen.has(rackOf(p)!)) return false;
  let { side, depth } = local(p);
  return (
    abs(side) < (t.real ? 0.09 : 0.18) &&
    abs(sin(t.a + t.d - p.a)) < (t.real ? 0.09 : 0.23) &&
    depth > 0.99 &&
    depth < (t.real ? 1.37 : 1.51) &&
    abs(t.h - p.y - 0.1) < 0.064 &&
    abs(t.tilt) < 0.055
  );
}
export function at(s: { x: number; y: number; z: number }) {
  return items.find(
    (p) =>
      p !== t.load &&
      hypot(p.x - s.x, p.z - s.z) < 0.47 &&
      abs(p.y - s.y) < 0.06,
  );
}
function support(p: Load) {
  let floor = 0;
  for (let s of slots)
    if (
      !fallen.has(s.rack) &&
      abs(s.x - p.x) < 0.45 &&
      abs(s.z - p.z) < (2.49 - p.w) / 2 &&
      s.y <= p.y + 0.035 &&
      abs(cos(p.a)) < 0.25
    )
      floor = Math.max(floor, s.y);
  for (let q of items)
    if (
      q !== p &&
      (q.i === 13 || (q.i === 17 && p.i === 17)) &&
      hypot(p.x - q.x, p.z - q.z) < 0.19 &&
      q.y + q.h <= p.y + 0.035
    )
      floor = Math.max(floor, q.y + q.h);
  return floor;
}
export const falling = new Map<Load, { speed: number; floor: number }>();
function gravity(dt: number) {
  for (const [p, f] of falling) {
    f.speed += 9.81 * dt;
    p.y = Math.max(f.floor, p.y - f.speed * dt);
    p.g.position.y = p.y;
    if (p.y === f.floor) {
      if (f.speed > 2.42) {
        burst(p, f.speed);
        if (sandbox.chaos)
          sandbox.points += Math.round((0.5 * p.kg * f.speed * f.speed) / 1000);
      }
      falling.delete(p);
      draw(p);
      t.placed++;
    }
  }
}
export function drop() {
  let p = t.load;
  if (!p) return;
  let y = support(p);
  if (p.y - y > 0.3) {
    p.broken = true;
    t.damage++;
  }
  t.load = null;
  if (p.y - y > 0.08) {
    falling.set(p, { speed: 0, floor: y });
    return;
  }
  p.y = y;
  draw(p);
  t.placed++;
}
// Project both oriented pallet footprints onto the four separating axes.
function overlap(p: Load, q: Load) {
  for (const axis of [p.a, p.a + Math.PI / 2, q.a, q.a + Math.PI / 2]) {
    const extent = (b: Load) =>
      (abs(cos(axis - b.a)) * b.w) / 2 + abs(sin(axis - b.a)) * 0.49;
    if (
      abs((p.x - q.x) * cos(axis) + (p.z - q.z) * sin(axis)) >=
      extent(p) + extent(q) - 0.025
    )
      return false;
  }
  return true;
}
function rackOf(q: Load) {
  return racks.find((r) => abs(r.x - q.x) < 0.7 && abs(r.z - q.z) < r.half);
}
export const sandbox = { chaos: false, points: 0 };
export function clearWrecks() {
  for (const p of [...items]) {
    if (!p.broken || p === t.load || falling.has(p)) continue;
    items.splice(items.indexOf(p), 1);
    scene.remove(p.g);
    for (const m of p.g.children) if ("dispose" in m) (m as any).dispose();
  }
  fallen.clear();
}
export function supply(i: number) {
  if (floorState.walking || t.load || abs(t.v) > 0.08)
    return "Zatrzymaj wózek i zwolnij widły";
  if (abs(t.tilt) > 0.03) return "Wyrównaj maszt";
  const a = t.a + t.d;
  const p = spawn(
    i,
    t.x + sin(a) * 1.29 + cos(a) * t.shift,
    t.z - cos(a) * 1.29 + sin(a) * t.shift,
    Math.max(0, t.h - 0.09),
    a,
  );
  t.load = p;
  if (
    blocked() ||
    humanAt(p.x, p.z, p.w / 2) ||
    racks.some(
      (r) =>
        abs(p.x - r.x) <
          r.depth / 2 + (abs(cos(a)) * p.w) / 2 + abs(sin(a)) * 0.49 &&
        abs(p.z - r.z) < r.half + p.w / 2,
    )
  ) {
    items.pop();
    for (const m of p.g.children) if ("dispose" in m) (m as any).dispose();
    scene.remove(p.g);
    t.load = null;
    return "Brak miejsca • wyjedź na otwartą przestrzeń";
  }
  offset = fork.worldToLocal(new Vector3(p.x, p.y, p.z));
  relative = 0;
  return goods[i][0] + " • " + p.kg + " kg";
}
function blocked() {
  let a = t.a + t.d,
    p = t.load;
  for (const person of staff) {
    const pos = person.root.position;
    if (p && hypot(p.x - pos.x, p.z - pos.z) < 0.55 + p.w * 0.5) return true;
    if (t.h < 1.9)
      for (const d of [0.8, 1.28, 1.75])
        if (hypot(t.x + sin(a) * d - pos.x, t.z - cos(a) * d - pos.z) < 0.58)
          return true;
  }
  for (let side of [-0.32, 0.32]) {
    const x = t.x + sin(a) * 1.76 + cos(a) * (side + t.shift),
      z = t.z - cos(a) * 1.76 + sin(a) * (side + t.shift);
    if (boundary(x, z, 0.1, t.h + 0.05)) return true;
  }
  if (p) {
    const dx = (abs(cos(p.a)) * p.w) / 2 + abs(sin(p.a)) * 0.49,
      dz = (abs(sin(p.a)) * p.w) / 2 + abs(cos(p.a)) * 0.49;
    if (boundary(p.x, p.z, Math.max(dx, dz), p.y + p.h)) return true;
  }
  for (let i of [-1.46, -0.74, 0, 0.32, 0.54]) {
    let u = i < 0 ? t.a : a,
      x = t.x + sin(u) * i,
      z = t.z - cos(u) * i,
      r = i === 0.54 ? 0.1 : i === 0.32 ? 0.28 : 0.54;
    if (cart.visible && hypot(x + 1, z) < r + 0.47) return true;
    if (boundary(x, z, r, Math.max(2.65, t.h + 1)) || humanAt(x, z, r))
      return true;
    for (const person of staff) {
      const pos = person.root.position;
      if (hypot(pos.x - x, pos.z - z) < r + 0.37) return true;
    }
    for (let b of racks) {
      if (fallen.has(b)) {
        if (abs(b.z - z) < b.half + r && x > b.left - r && x < b.right + r)
          return true;
        continue;
      }
      if (
        abs(b.x - x) < b.depth / 2 + r &&
        abs(b.z - (b.dir * b.cap) / 2 - z) < b.half + b.cap / 2 + 0.06 + r
      )
        return b;
    }
    for (let q of items)
      if (
        q !== p &&
        q.y < 2.2 &&
        abs(q.x - x) < 0.47 + r &&
        abs(q.z - z) < 0.49 + r
      )
        return rackOf(q) ?? true;
  }
  for (let q of items) {
    if (q === p) continue;
    let { depth, side } = local(q);
    if (
      depth > 0.22 &&
      depth < 2.22 &&
      abs(side) < q.w / 2 + 0.29 &&
      t.h > q.y + 0.166 &&
      t.h < q.y + q.h + 0.035
    )
      return rackOf(q) ?? true;
    if (
      p &&
      p.y < q.y + q.h - 0.015 &&
      p.y + p.h > q.y + 0.015 &&
      overlap(p, q)
    )
      return rackOf(q) ?? true;
  }
  for (let b of racks) {
    if (fallen.has(b)) continue;
    // Sales shelves and door samples occupy the whole bay below the first storage beam.
    const top = b.id <= 49 ? 4.7 : 1.48;
    if (
      p &&
      p.y < top &&
      abs(p.x - b.x) <
        b.depth / 2 + (abs(cos(p.a)) * p.w) / 2 + abs(sin(p.a)) * 0.49 &&
      abs(p.z - b.z) < b.half + (abs(sin(p.a)) * p.w) / 2 + abs(cos(p.a)) * 0.49
    )
      return b;
    if (t.h < top)
      for (const d of [0.8, 1.3, 1.78])
        for (const side of [-0.32, 0.32]) {
          const x = t.x + sin(a) * d + cos(a) * (t.shift + side),
            z = t.z - cos(a) * d + sin(a) * (t.shift + side);
          if (
            abs(x - b.x) < b.depth / 2 + 0.015 &&
            abs(z - b.z) < b.half + 0.015
          )
            return b;
        }
    const capZ = b.z - b.dir * (b.half + b.cap / 2);
    if (
      p &&
      p.y < 2.3 &&
      abs(p.x - b.x) < b.depth / 2 + 0.47 &&
      abs(p.z - capZ) < (b.cap + p.w) / 2
    )
      return b;
    if (t.h < 2.3)
      for (const d of [0.8, 1.25, 1.75])
        if (
          abs(t.x + sin(a) * d - b.x) < b.depth / 2 + 0.18 &&
          abs(t.z - cos(a) * d - capZ) < b.cap / 2 + 0.18
        )
          return b;

    for (let l = 1; l < b.levels; l++) {
      let x = t.x + sin(a) * 1.7,
        z = t.z - cos(a) * 1.7;
      if (
        abs(b.x - x) < b.depth / 2 &&
        abs(b.z - z) < b.half + 0.02 &&
        t.h > l * 1.65 - 0.15 &&
        t.h < l * 1.65 + 0.045
      )
        return b;
    }
    if (
      p &&
      abs(p.x - b.x) < b.depth / 2 + 0.46 &&
      abs(p.z - b.z) < b.half + 0.05 + p.w / 2
    ) {
      for (let l = 1; l < b.levels; l++)
        if (p.y < 1.65 * l - 0.02 && p.y + p.h > 1.65 * l - 0.17) return b;
    }
    for (let i = 0; i <= b.bays; i++) {
      let { side, depth } = local({ x: b.x, z: b.z + b.posts[i] });
      if (depth > 0 && depth < 2.4 && abs(side) < 0.36) return b;
      if (
        p &&
        abs(p.x - b.x) < 1.1 &&
        abs(p.z - b.z - b.posts[i]) < p.w / 2 + 0.04
      )
        return b;
    }
  }
  return false;
}
const input = (k: string) => Number(keys.has(k));
export function step(dt: number) {
  if (dt <= 0) return;
  if (race.active) {
    const steer = input("KeyD") - input("KeyA"),
      wheel = clamp(controls.turn, -dt * 6, dt * 6);
    controls.turn -= wheel;
    if (input("KeyX")) t.d = 0;
    else if (steer || wheel || controls.held)
      t.d = clamp(t.d + steer * 2.35 * dt + wheel, -0.68, 0.68);
    else t.d -= clamp(t.d, -dt * 1.9, dt * 1.9);
    const turn = driftYard(
      t,
      dt,
      (input("KeyW") - input("KeyS")) * controls.pedal,
      !!input("Space"),
      !!input("ShiftLeft"),
    );
    t.distance += abs(t.v) * dt;
    wheels.forEach((w, i) => {
      w.rotation.x -=
        ((t.v * cos(race.angle) + (i % 2 ? t.slip : 0)) * dt -
          w.position.x * turn) /
        0.23;
    });
    sync();
    return;
  }
  fragments(dt);
  gravity(dt);
  advanceFalls(dt);
  onFloor(t, dt, keys, items);
  const aisle = aisleAt(t.x, t.z);
  const closed = aisle && secured(aisle.id);
  if (!t.warning) patrol(dt, t.x, t.z);
  if (floorState.walking) return;

  t.crash = Math.max(0, t.crash - dt);
  const guard = bhp.root.position;
  const distance = hypot(t.x - guard.x, t.z - guard.z);
  const high = !!t.load && t.h > 1.5 && abs(t.v) > 0.08;
  const working = aisle && !closed && t.h > 2 && keys.has("ArrowUp");
  const unsafe = high || working || abs(t.v) > 3.5;
  floorState.watch =
    !sandbox.chaos && unsafe && distance < 7 && !closed ? 1 : 0;
  if (floorState.watch || t.warning) {
    bhp.root.rotation.y = Math.atan2(t.x - guard.x, t.z - guard.z);
    bhp.arms[0].rotation.x = -1.52;
  }
  if (
    !sandbox.chaos &&
    !closed &&
    unsafe &&
    distance < 5.5 &&
    !t.warning &&
    !floorState.cooldown
  ) {
    floorState.violation = high
      ? "Opuść paletę poniżej 1,3 m"
      : working
        ? "Opuść widły i zamknij alejkę"
        : "Zwolnij przy pieszych";
    floorState.cooldown = 6;

    t.inspections++;
    t.warning = 1;
  }
  if (
    t.warning &&
    (closed || distance > 7 || (t.h < 1.3 && floorState.cooldown < 4))
  )
    t.warning = 0;
  const old = { ...t },
    mass = (t.load?.kg || 0) / 1200,
    gas = input("KeyW") - input("KeyS"),
    lift = input("ArrowUp") - input("ArrowDown");
  const slow = !!input("ShiftLeft");
  const grip = spill.visible && hypot(t.x - 6, t.z - 1) < 1.5 ? 0.36 : 1;
  t.v = drive(
    t,
    dt,
    t.battery ? gas * controls.pedal : 0,
    !!input("Space"),
    slow,
    mass,
    grip,
  );
  if (t.warning) t.v = 0;
  if (
    !t.real &&
    !slow &&
    !input("Space") &&
    abs(t.sideSpeed) < 0.3 &&
    abs(t.d) > 0.22 &&
    abs(t.v) > 1.65
  )
    t.v = Math.sign(t.v) * Math.max(1.65, abs(t.v) - dt * 4.5);

  const steer = input("KeyD") - input("KeyA");
  const wheel = clamp(controls.turn, -dt * 6, dt * 6);
  controls.turn -= wheel;
  t.d = input("KeyX")
    ? t.d - clamp(t.d, -2 * dt, 2 * dt)
    : clamp(
        t.d + wheel + steer * dt * (slow ? 0.48 : 1.55),
        -Math.PI / 2,
        Math.PI / 2,
      );
  slide(t, dt, !!input("Space"), slow, mass, grip);
  // Two rolling axles with lateral scrub near standstill while steering against the brake.
  const travel = t.v * dt,
    L = 1.57,
    B = 0.22;
  const assist =
    !t.real && slow && !steer && !wheel && !input("KeyX") && abs(t.d) > 0.65;
  if (assist)
    t.d = clamp(old.d - (travel * sin(old.d)) / L, -Math.PI / 2, Math.PI / 2);
  const mid = (old.d + t.d) / 2,
    bend = (t.d - old.d) * Math.min(1, abs(t.v) / 0.12);
  const lateral = t.sideSpeed * dt;
  const turn =
    (travel * sin(mid) - lateral - B * bend * cos(mid)) / (L + B * cos(mid));
  const rearTravel = travel * cos(mid) + B * (turn + bend) * sin(mid);
  const heading = t.a + turn * 0.5;
  t.x +=
    lateral * cos(heading) +
    rearTravel * sin(heading) +
    L * (sin(t.a + turn) - sin(t.a));
  t.z +=
    lateral * sin(heading) -
    rearTravel * cos(heading) -
    L * (cos(t.a + turn) - cos(t.a));
  t.a += turn;

  flex(
    t,
    dt,
    mass,
    (t.v - old.v) / dt,
    (t.a + t.d - old.a - old.d) / dt,
    t.distance,
  );
  t.shift = clamp(
    t.shift + dt * 0.3 * (input("ArrowRight") - input("ArrowLeft")),
    -0.22,
    0.22,
  );
  t.tilt = clamp(
    t.tilt + dt * 0.13 * (input("KeyQ") - input("KeyE")),
    -0.105,
    0.105,
  );
  const q = t.load ? undefined : items.find(aligned);
  const prior = q ? { x: q.x, y: q.y, z: q.z, a: q.a } : null;
  t.ready = !!q;
  if (!t.load && lift > 0 && q && t.h >= q.y + 0.11) {
    offset = fork.worldToLocal(new Vector3(q.x, q.y, q.z));
    relative = q.a - t.a - t.d;
    t.load = q;
  }
  t.h = clamp(
    t.h +
      ((lift * dt) / (1 + (t.load && t.load.i >= 17 ? mass * 0.28 : 0))) *
        (input("ShiftLeft") ? 0.17 : 1.05),
    0.065,
    5.55,
  );
  sync();
  const collision = blocked();
  if (collision) {
    const energy = 0.5 * (1 + mass * 0.45) * t.v * t.v;
    const down =
      (t.real || sandbox.chaos) &&
      typeof collision === "object" &&
      energy > (sandbox.chaos ? 1 : 8) &&
      topple(collision, energy);
    if (t.load && !old.load) {
      Object.assign(t.load, prior);
      draw(t.load);
    }
    Object.assign(t, old, {
      v: t.real && energy > 1 ? -t.v * 0.19 : 0,
      sideSpeed: 0,
      hit: old.hit + 1,
    });
    t.thrust = 0;
    t.pitchRate -= old.v * mass * 0.08 * t.h;
    if (down) {
      t.damage++;
      t.crash = 2.2;
    }

    sync();
    return;
  }
  if (
    t.load &&
    lift < 0 &&
    t.load.y - 0.49 * abs(sin(t.tilt)) <= support(t.load) + 0.012
  )
    drop();
  t.distance += abs(travel);
  const burning = input("Space") && gas && t.battery > 0 && abs(t.v) < 0.35;
  const spin = burning ? (gas * 6) / (1 + mass) : 0;
  t.slip += (spin - t.slip) * (1 - Math.exp(-dt * (burning ? 5 : 9)));
  wheels.forEach((wheel, i) => {
    const front = i % 2 === 1;
    const yaw = turn + (front ? t.d - old.d : 0);
    const distance = front ? travel + t.slip * dt : rearTravel;
    wheel.rotation.x -= (distance - wheel.position.x * yaw) / 0.23;
  });
  t.battery = clamp(
    t.battery -
      dt * (abs(t.slip) * 0.08 + abs(t.v) * 0.018 + abs(lift) * 0.025) +
      (hypot(t.x - 4, t.z - 27) < 1.7 ? dt * 9 : 0),
    0,
    100,
  );
}
