import { barriers } from "./store";
import * as T from "three";
import { scene, group, box, batch, shadow } from "./art";
export function worker(name: string, x: number, z: number, inspector = false) {
  const root = group(scene, x, 0, z),
    torso = group(root),
    legs: T.Group[] = [],
    arms: T.Group[] = [];
  shadow(root, 0, 0.03, 1.14, 0.91);
  const navy = 0x143457,
    skin = 0xd99262,
    hi = inspector ? 0xff6916 : 0xd9fc23;
  box(torso, inspector ? hi : 0x1464bb, 0, 1.15, 0, 0.49, 0.59, 0.31);
  box(torso, skin, 0, 1.61, 0, 0.31, 0.34, 0.3);
  box(
    torso,
    name === "MARCIN" ? 0xcacdd2 : 0x563424,
    0,
    1.64,
    -0.13,
    0.32,
    0.28,
    0.09,
  );
  if (name === "MARCIN") {
    box(torso, 0xc4c7cf, 0, 1.784, 0, 0.36, 0.15, 0.36);
    for (const d of [-1, 1])
      box(torso, 0xe2e4e6, d * 0.156, 1.685, 0, 0.055, 0.18, 0.31);
  } else {
    box(
      torso,
      inspector ? 0xffffff : 0xffbe13,
      0,
      1.8,
      0,
      0.4,
      0.16,
      0.4,
      true,
    );
    box(
      torso,
      inspector ? 0xffffff : 0xffbe13,
      0,
      1.735,
      0.08,
      0.42,
      0.04,
      0.39,
    );
  }
  for (const s of [-1, 1]) {
    box(torso, navy, s * 0.07, 1.63, 0.153, 0.032, 0.035, 0.02);
    for (const side of [-1, 1]) {
      box(
        torso,
        hi,
        s * 0.139,
        1.18,
        side * 0.164,
        0.087,
        0.57,
        0.022,
      ).rotation.z = -s * 0.12;
      box(
        torso,
        0xf5ffff,
        s * 0.139,
        1.18,
        side * 0.18,
        0.041,
        0.57,
        0.018,
      ).rotation.z = -s * 0.12;
    }
    const leg = group(root, s * 0.13, 0.91, 0),
      arm = group(root, s * 0.31, 1.38, 0);
    box(leg, navy, 0, -0.39, 0, 0.205, 0.78, 0.23);
    box(leg, 0x20232b, 0, -0.82, 0.044, 0.225, 0.16, 0.34);
    box(leg, 0xc0ccd0, 0, -0.63, 0, 0.21, 0.057, 0.24);
    box(arm, navy, 0, -0.21, 0, 0.135, 0.44, 0.2);
    box(arm, skin, 0, -0.52, 0, 0.13, 0.23, 0.145);
    if (inspector && s === 1)
      box(arm, 0x333e47, 0, -0.54, 0.1, 0.24, 0.31, 0.045);
    legs.push(leg);
    arms.push(arm);
    batch(leg);
    batch(arm);
  }
  box(torso, hi, 0, 0.99, 0, 0.51, 0.11, 0.345);
  box(torso, 0xffffff, 0, 0.99, 0, 0.515, 0.05, 0.35);
  batch(torso);
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 64;
  const a = c.getContext("2d")!;
  a.fillStyle = "#101b2cee";
  a.fillRect(0, 0, 256, 64);
  a.fillStyle = inspector ? "#ffc04c" : "#eaff48";
  a.font = "bold 44px Arial";
  a.textAlign = "center";
  a.fillText(name, 128, 48);
  const tag = new T.Sprite(
    new T.SpriteMaterial({ map: new T.CanvasTexture(c) }),
  );
  tag.position.y = 2.19;
  tag.scale.set(1.48, 0.37, 1);
  root.add(tag);
  return { root, legs, arms, torso };
}
export const szymon = worker("SZYMON", -9.5, 26.4),
  bhp = worker("BHP", 1.8, 0, true);
szymon.root.rotation.y = 2.4;
const route = [
  [1.8, 0],
  [1.8, 9],
  [1.8, 0],
  [-12, 0],
  [6.8, 0],
  [1.8, 0],
  [1.8, -12],
  [1.8, 0],
];
let waypoint = 1,
  phase = 0;
export function resetPatrol() {
  waypoint = 1;
  phase = 0;
  bhp.root.position.set(1.8, 0, 0);
}
export function patrol(dt: number, x: number, z: number) {
  const pos = bhp.root.position,
    [u, v] = route[waypoint];
  const dx = u - pos.x,
    dz = v - pos.z,
    d = Math.hypot(dx, dz);
  if (d < 0.04) {
    waypoint = (waypoint + 1) % route.length;
    return;
  }
  if (
    Math.abs(pos.z) < 1.55 &&
    v !== 0 &&
    barriers.some(
      (b) =>
        b.rail.visible &&
        Math.abs(b.x - pos.x) < b.w / 2 &&
        Math.abs(b.z) < 3 &&
        b.z * v > 0,
    )
  ) {
    waypoint = (waypoint + 1) % route.length;
    return;
  }
  const ahead = (x - pos.x) * dx + (z - pos.z) * dz > 0;
  if (ahead && Math.hypot(x - pos.x, z - pos.z) < 2.7) {
    waypoint = (waypoint + route.length - 1) % route.length;
    return;
  }
  const speed = 1.13;
  const step = Math.min(d, speed * dt);
  pos.x += (dx * step) / d;
  pos.z += (dz * step) / d;
  phase += step * 6;
  bhp.root.rotation.y = Math.atan2(dx, dz);
  bhp.legs.forEach((leg, i) => {
    const a = (i ? 1 : -1) * Math.sin(phase) * 0.42 * (speed ? 1 : 0);
    leg.rotation.x = a;
    bhp.arms[i].rotation.x = -a * 0.76;
  });
  bhp.torso.position.y = Math.abs(Math.sin(phase)) * 0.035;
}
export const walker = worker("OPERATOR", 0, 0);
walker.root.visible = false;
export function animatePerson(
  person: typeof walker,
  direction: number,
  phase: number,
) {
  person.root.rotation.y = direction;
  person.legs.forEach((g, i) => {
    g.rotation.x = Math.sin(phase) * (i ? 1 : -1) * 0.52;
    person.arms[i].rotation.x = -g.rotation.x * 0.74;
  });
  person.torso.position.y = Math.abs(Math.sin(phase)) * 0.035;
}
export const kamil = worker("KAMIL", 6.35, 33.48),
  marcin = worker("MARCIN", 6.6, -27.54);
kamil.root.rotation.y = -0.7;
marcin.root.rotation.y = 0.5;
kamil.arms[1].rotation.x = -1.52;
export const staff = [szymon, bhp, kamil, marcin];
