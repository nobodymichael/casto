import { animatePerson, walker, bhp, szymon, staff } from "./people";
import { aisles, racks } from "./map";
import { scene, group, box, batch, shadow } from "./art";
import { barriers, boundary, secured, updateGates } from "./store";
import { driver } from "./truck";
import { fallen } from "./impact";
export const floorState = {
  walking: false,
  night: false,
  phase: 0,
  violation: "",
  cooldown: 0,
  watch: 0,
};
export const person = walker.root.position;
type Truck = {
  x: number;
  z: number;
  a: number;
  d: number;
  v: number;
  h: number;
  load: unknown;
};
export const aisleAt = (x: number, z: number) =>
  aisles.find(
    (a) =>
      x > a.left &&
      x < a.right &&
      a.dir * z > 1.8 &&
      a.dir * z < 1.8 + a.cap + a.bays * a.pitch,
  );
function visitor(x: number, z: number, color: number) {
  const root = group(scene, x, 0, z),
    torso = group(root),
    legs = [],
    arms = [];
  shadow(root, 0, 0, 1.1, 0.88);
  box(torso, color, 0, 1.13, 0, 0.49, 0.63, 0.33);
  box(torso, 0xd49468, 0, 1.61, 0, 0.32, 0.34, 0.31);
  box(torso, 0x382820, 0, 1.78, -0.03, 0.36, 0.15, 0.36);
  box(torso, 0x382820, 0, 1.62, -0.13, 0.37, 0.31, 0.12);
  for (const s of [-1, 1]) {
    const leg = group(root, s * 0.135, 0.88, 0),
      arm = group(root, s * 0.305, 1.37, 0);
    box(leg, 0x233349, 0, -0.39, 0, 0.21, 0.78, 0.26);
    box(leg, 0xe7e2db, 0, -0.81, 0.06, 0.22, 0.13, 0.35);
    box(arm, color, 0, -0.245, 0, 0.14, 0.56, 0.18);
    box(arm, 0xe3aa7b, 0, -0.59, 0, 0.12, 0.17, 0.13);
    box(torso, 0x322423, 0.075 * s, 1.63, 0.163, 0.028, 0.03, 0.021);
    legs.push(leg);
    arms.push(arm);
  }
  box(arms[0], 0x1052a7, 0, -0.83, 0, 0.21, 0.36, 0.46);
  box(arms[0], 0xffca17, 0, -0.68, 0, 0.22, 0.05, 0.47);
  batch(torso);
  legs.forEach(batch);
  arms.forEach(batch);
  return { root, torso, arms, legs, phase: 0 };
}
export const customers = [
  ...aisles.map((a) => ({ x: (a.left + a.right) / 2, dir: a.dir, id: a.id })),
  ...[-34, -38, -42, -47].map((x) => ({ x, dir: -1, id: 0 })),
].map(({ x, dir, id }, i) => ({
  model: visitor(
    x,
    0,
    [0xa63239, 0x308a77, 0x8946a3, 0xf5c34b, 0x2a679a][i % 5],
  ),
  x,
  dir,
  id,
  limit: id ? 16 : 21,
  travel: 1,
  progress: 0,
}));
export function resetFloor() {
  Object.assign(floorState, {
    walking: false,
    phase: 0,
    violation: "",
    cooldown: 0,
    watch: 0,
    night: false,
  });
  walker.root.visible = false;
  driver.visible = true;
  barriers.forEach((b) => (b.rail.visible = false));
  customers.forEach((c, i) => {
    c.progress = c.id === 58 ? 0 : (i * 5) % 14;
    c.travel = 1;
    c.model.root.position.set(c.x, 0, c.dir * c.progress);
  });
}
export function humanAt(x: number, z: number, r: number) {
  return customers.some(
    (c) =>
      !floorState.night &&
      Math.hypot(x - c.model.root.position.x, z - c.model.root.position.z) <
        r + 0.28,
  );
}
function walkable(
  x: number,
  z: number,
  t: Truck,
  items: { x: number; z: number; y: number }[],
) {
  if (boundary(x, z, 0.23, 1.9, true) || humanAt(x, z, 0.15)) return false;
  for (const b of racks) {
    if (
      Math.abs(x - b.x) < b.depth / 2 + 0.24 &&
      Math.abs(z - b.z + (b.dir * b.cap) / 2) < b.half + b.cap / 2 + 0.24
    )
      return false;
    if (
      fallen.has(b) &&
      Math.abs(b.z - z) < b.half &&
      x > b.left &&
      x < b.right
    )
      return false;
  }
  for (const i of [-1.52, -0.72, 0, 0.65, 1.38]) {
    const a = i > 0 ? t.a + t.d : t.a;
    if (
      Math.hypot(x - t.x - Math.sin(a) * i, z - t.z + Math.cos(a) * i) <
      (i > 0 ? 0.56 : 0.78)
    )
      return false;
  }
  for (const p of staff)
    if (Math.hypot(x - p.root.position.x, z - p.root.position.z) < 0.56)
      return false;
  return !items.some((p) => p.y < 1.8 && Math.hypot(x - p.x, z - p.z) < 0.74);
}
export function board(t: Truck, items: { x: number; z: number; y: number }[]) {
  if (floorState.walking) {
    if (Math.hypot(person.x - t.x, person.z - t.z) > 2.6)
      return "Podejdź bliżej kabiny";
  } else {
    if (Math.abs(t.v) > 0.08) return "Najpierw zatrzymaj wózek";
    if (t.h > 0.42) return "Opuść widły poniżej 42 cm";
    let ok = false;
    for (const s of [-1, 1]) {
      const x = t.x + Math.cos(t.a) * 1.12 * s - Math.sin(t.a) * 0.82,
        z = t.z + Math.sin(t.a) * 1.12 * s + Math.cos(t.a) * 0.82;
      if (walkable(x, z, t, items)) {
        person.set(x, 0, z);
        ok = true;
        break;
      }
    }
    if (!ok) return "Brak miejsca przy kabinie";
    t.v = 0;
  }
  floorState.walking = !floorState.walking;
  walker.root.visible = floorState.walking;
  driver.visible = !floorState.walking;
  return floorState.walking
    ? "WASD • podejdź do końca alejki i użyj G"
    : "Za kierownicą";
}
export function nearestBarrier() {
  return barriers.find(
    (b) =>
      Math.abs(person.x - b.x) < b.w / 2 + 0.53 &&
      Math.abs(person.z - b.z) < 1.9,
  );
}
export function toggleBarrier(t: Truck) {
  if (!floorState.walking) return "Wysiądź, aby obsłużyć barierkę";
  const b = nearestBarrier();
  if (!b) return "Podejdź do wejścia do alejki";
  if (
    !b.rail.visible &&
    Math.abs(t.z - b.z) < 2 &&
    Math.abs(t.x - b.x) < b.w / 2 + 0.5
  )
    return "Przestaw wózek z przejazdu";
  if (
    !b.rail.visible &&
    !floorState.night &&
    barriers.some((other) => other.id === b.id && other.rail.visible) &&
    customers.some(
      (c) =>
        c.id === b.id &&
        aisleAt(c.model.root.position.x, c.model.root.position.z),
    )
  )
    return "Poczekaj, aż klient wyjdzie z alejki";
  if (!b.rail.visible && humanAt(b.x, b.z, 0.95))
    return "Poczekaj, aż klient odejdzie";
  b.rail.visible = !b.rail.visible;
  return secured(b.id)
    ? "Alejka " + b.id + " zabezpieczona"
    : b.rail.visible
      ? "Zamknij drugi koniec alejki " + b.id
      : "Przejście otwarte";
}
export function onFloor(
  t: Truck,
  dt: number,
  keys: Set<string>,
  items: { x: number; z: number; y: number }[],
) {
  const s = floorState;
  s.cooldown = Math.max(0, s.cooldown - dt);
  if (s.walking) {
    const dx = Number(keys.has("KeyD")) - Number(keys.has("KeyA")),
      dz = Number(keys.has("KeyS")) - Number(keys.has("KeyW"));
    const length = Math.hypot(dx, dz),
      step = (dt * (keys.has("ShiftLeft") ? 5 : 3.1)) / Math.max(1, length);
    if (walkable(person.x + dx * step, person.z, t, items))
      person.x += dx * step;
    if (walkable(person.x, person.z + dz * step, t, items))
      person.z += dz * step;
    s.phase += step * 6;
    animatePerson(
      walker,
      length ? Math.atan2(dx, dz) : walker.root.rotation.y,
      length ? s.phase : 0,
    );
  }
  const player = s.walking ? person : t;
  updateGates(dt, player.x, player.z);
  for (const c of customers) {
    const root = c.model.root,
      pos = root.position;
    root.visible =
      !s.night && Math.hypot(player.x - pos.x, player.z - pos.z) < 15;
    if (s.night) continue;
    const [front, rear] = barriers.filter((b) => b.id === c.id);
    const blocked = front?.rail.visible || rear?.rail.visible;
    const end = rear ? Math.abs(rear.z) : c.limit;
    if (blocked) {
      c.travel =
        c.progress < 1.8
          ? -1
          : c.progress > end
            ? 1
            : front.rail.visible
              ? 1
              : -1;
    } else if (c.progress <= 0) c.travel = 1;
    else if (c.progress >= c.limit) c.travel = -1;
    const near = Math.abs(t.x - c.x) < 2.25 && Math.abs(t.z - pos.z) < 6;
    if (!blocked && near && (t.z - pos.z) * c.travel * c.dir > 0)
      c.travel *= -1;
    if (
      c.id &&
      Math.abs(t.x - c.x) < 2.25 &&
      t.z * c.dir > 1.8 &&
      c.progress < 1.8
    )
      c.travel = -1;
    const side = t.x >= c.x ? -1 : 1;
    const target = c.x + (near && front ? side * (front.w / 2 - 0.38) : 0);
    pos.x += Math.max(-dt * 1.6, Math.min(dt * 1.6, target - pos.x));
    const next = Math.max(
      0,
      Math.min(
        blocked ? end + 1.6 : Math.max(c.limit, c.progress),
        c.progress + c.travel * dt * 0.94,
      ),
    );
    if (
      s.walking &&
      Math.hypot(person.x - pos.x, person.z - next * c.dir) < 0.67
    )
      continue;
    if (next !== c.progress) c.model.phase += dt * 5.7;
    c.progress = next;
    pos.z = c.dir * c.progress;
    if (root.visible)
      animatePerson(
        c.model,
        c.dir * c.travel > 0 ? 0 : Math.PI,
        c.progress ? c.model.phase : 0,
      );
  }
}
