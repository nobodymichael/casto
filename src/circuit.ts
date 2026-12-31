import * as T from "three";
import { group, scene, box, batch, sign } from "./art";
import { body, nose, wheels } from "./truck";
const curve = new T.CatmullRomCurve3(
  [
    [0, 0],
    [0, -24],
    [9, -40],
    [32, -42],
    [46, -30],
    [35, -15],
    [29, -3],
    [44, 6],
    [66, -5],
    [80, 6],
    [74, 29],
    [51, 40],
    [29, 28],
    [9, 39],
    [0, 24],
  ].map(([x, z]) => new T.Vector3(x + 240, 0, z)),
  true,
);
curve.arcLengthDivisions = 1200;
export const route = curve.getSpacedPoints(480);
const track = group(scene),
  rear = group(body),
  front = group(nose);
const ink = 0x17142e,
  pink = 0xfa286d,
  mint = 0x33fbe0;
const start = { x: 240, z: 0, a: 0 };
export const race = {
  active: false,
  spawn: start,
  next: 1,
  lap: 0,
  time: 0,
  best: 0,
  last: 0,
  points: 0,
  chain: 0,
  grace: 0,
  off: false,
};
const gates = 12;
const directions = Array.from({ length: 13 }, (_, i) =>
  curve.getTangentAt(i / gates),
);
let lastX = start.x,
  lastZ = start.z;
function nearest(x: number, z: number) {
  let dist = Infinity,
    index = 0;
  for (let i = 0; i < 480; i++) {
    const p = route[i],
      d = (p.x - x) ** 2 + (p.z - z) ** 2;
    if (d < dist) {
      dist = d;
      index = i;
    }
  }
  return { dist: Math.sqrt(dist), index };
}
type Car = { x: number; z: number; a: number; v: number; sideSpeed: number };
export function tickRace(t: Car, dt: number) {
  const { dist, index } = nearest(t.x, t.z);
  race.time += dt;
  race.off = dist > 5.9;
  if (dist > 8.3) {
    const p = route[index],
      dir = curve.getTangentAt(index / 480);
    Object.assign(t, {
      x: p.x,
      z: p.z,
      a: Math.atan2(dir.x, -dir.z),
      v: 0,
      sideSpeed: 0,
      d: 0,
      thrust: 0,
    });
    race.time += 3;
  }
  const gate = route[race.next * 40],
    forward = directions[race.next];
  const before = (lastX - gate.x) * forward.x + (lastZ - gate.z) * forward.z;
  const after = (t.x - gate.x) * forward.x + (t.z - gate.z) * forward.z;
  lastX = t.x;
  lastZ = t.z;
  if (
    !race.off &&
    before < 0 &&
    after >= 0 &&
    Math.hypot(gate.x - t.x, gate.z - t.z) < 6.2 &&
    t.v > 0
  ) {
    if (race.next === gates) {
      race.last = race.time;
      race.lap++;
      if (!race.best || race.time < race.best) race.best = race.time;
      race.time = 0;
      race.next = 1;
    } else race.next++;
  }
  if (race.off) {
    race.chain = 0;
    race.grace = 0;
  } else if (Math.abs(t.sideSpeed) > 0.7 && t.v > 2.8) {
    race.chain += dt;
    race.grace = 0.75;
    race.points +=
      dt * 12 * Math.abs(t.sideSpeed) * Math.min(5, 1 + race.chain * 0.55);
  } else if ((race.grace -= dt) <= 0) race.chain = 0;
}
function kit() {
  for (const s of [-1, 1]) {
    for (const [g, z] of [
      [rear, 1.57],
      [front, -0.22],
    ] as const) {
      for (let j = -3; j <= 3; j++) {
        const h = 0.55 - 0.026 * j * j;
        box(g, pink, s * 0.624, h, z + j * 0.117, 0.32, 0.115, 0.144);
        box(g, ink, s * 0.786, h, z + j * 0.117, 0.015, 0.045, 0.045);
      }
    }
    box(rear, ink, s * 0.632, 0.194, 0.91, 0.205, 0.135, 1.23);
    box(rear, mint, s * 0.74, 0.172, 0.91, 0.025, 0.04, 1.24);
    box(rear, pink, s * 0.605, 0.762, 1.21, 0.08, 0.28, 1.42);
    box(rear, ink, s * 0.44, 1.32, 1.84, 0.045, 0.51, 0.099);
    box(rear, pink, s * 0.84, 1.565, 1.88, 0.054, 0.21, 0.38);
    box(rear, 0xff2354, s * 0.5, 0.73, 1.997, 0.26, 0.094, 0.04);
  }
  box(rear, ink, 0, 1.55, 1.87, 1.7, 0.07, 0.29);
  box(rear, mint, 0, 1.552, 2.025, 1.63, 0.042, 0.024);
  box(rear, pink, 0, 0.785, 1.952, 1.27, 0.53, 0.06);
  box(rear, ink, 0, 0.397, 1.99, 1.38, 0.22, 0.11);
  for (let i = -3; i <= 3; i++)
    box(rear, ink, i * 0.157, 0.25, 1.95, 0.05, 0.19, 0.32);
  sign(rear, "PANDEM", 0, 0.89, 1.994, 0.91, 0.188, 0, "#17142e", "#fdffff");
  sign(rear, "GL • 058", 0, 0.57, 2.001, 0.44, 0.121, 0, "#ffdf55", "#1c1334");
  batch(rear);
  batch(front);
}
kit();
function build() {
  const c = document.createElement("canvas");
  c.width = c.height = 1536;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#31294a";
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.translate(288, 768);
  ctx.scale(12, 12);
  ctx.beginPath();
  route.forEach((p) => ctx.lineTo(p.x - 240, p.z));
  ctx.closePath();
  for (const [color, width, dash] of [
    ["#151429", 16, 0],
    ["#f2ded5", 13, 0],
    ["#ed315f", 13, 2],
    ["#fff3cf", 11.8, 0],
    ["#403f55", 11.48, 0],
    ["#d2abb2", 0.1, 3],
  ] as const) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.setLineDash(dash ? [dash, dash] : []);
    ctx.stroke();
  }
  let seed = 58;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let j = 0; j < 43000; j++) {
    ctx.fillStyle = j % 2 ? "#ffffff10" : "#0504212a";
    ctx.fillRect(rand() * 128 - 24, rand() * 128 - 64, 0.17, 0.1);
  }
  for (let i = -10; i < 10; i++)
    for (let j = 0; j < 3; j++) {
      ctx.fillStyle = (i + j) % 2 ? "#151525" : "#ffffff";
      ctx.fillRect(i * 0.56, j * 0.56 - 0.84, 0.565, 0.565);
    }
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  tex.magFilter = T.NearestFilter;
  const plane = new T.Mesh(
    new T.PlaneGeometry(128, 128),
    new T.MeshBasicMaterial({ map: tex }),
  );
  plane.rotation.x = -Math.PI / 2;
  plane.position.set(280, 0, 0);
  track.add(plane);
  for (let i = 0; i < 480; i++) {
    const p = route[i],
      dir = curve.getTangentAt(i / 480),
      angle = Math.atan2(dir.x, -dir.z);
    for (const s of [-1, 1]) {
      const x = p.x - dir.z * s * 8.95,
        z = p.z + dir.x * s * 8.95;
      if (nearest(x, z).dist < 8.5) continue;
      box(
        track,
        i % 12 < 2 ? mint : i % 12 < 4 ? pink : ink,
        x,
        0.3,
        z,
        0.43,
        0.6,
        0.87,
      ).rotation.y = -angle;
      if (i % 20 === 0) {
        box(track, ink, x, 1.43, z, 0.15, 2.9, 0.15);
        box(track, s < 0 ? pink : mint, x, 2.25, z, 0.2, 1.71, 0.2);
      }
    }
    if (i % 40 === 0) {
      const g = group(track, p.x, 0, p.z);
      g.rotation.y = -angle;
      for (const s of [-1, 1]) {
        box(g, ink, s * 6.8, 2.65, 0, 0.36, 5.3, 0.48);
        box(g, mint, s * 6.58, 2.75, 0, 0.08, 4.7, 0.4);
      }
      box(g, ink, 0, 5.29, 0, 14, 0.91, 0.48);
      box(g, pink, 0, 4.81, 0, 14, 0.075, 0.49);
      sign(
        g,
        i
          ? "▲   SEKTOR   " + String(i / 40).padStart(2, "0") + "   ▲"
          : "GLIWICE   //   DRIFT  58",
        0,
        5.3,
        0.25,
        9,
        0.85,
        0,
        "#16132e",
        "#67ffe4",
      );
      batch(g);
    }
  }
  for (let i = 0; i < 140; i++) {
    const a = (i / 140) * Math.PI * 2,
      x = 280 + 66 * Math.cos(a),
      z = 66 * Math.sin(a),
      h = z < 0 && x < 273 ? 2 + rand() * 4 : 5 + rand() * 17;
    box(track, 0x292041, x, h / 2, z, 5, h, 6);
    for (let j = 0; j < 12; j++)
      box(
        track,
        j % 3 ? 0xff778b : 0x5af4ed,
        x + (rand() - 0.5) * 4,
        2 + rand() * (h - 2),
        z + (z < 0 ? 3.02 : -3.02),
        0.51,
        0.28,
        0.05,
      );
  }
  batch(track);
}
export function setRace(active: boolean) {
  if (active && !track.children.length) build();
  track.visible = rear.visible = front.visible = active;
  wheels.forEach((w) => {
    w.position.x = Math.sign(w.position.x) * (active ? 0.637 : 0.48);
    w.scale.x = active ? 1.38 : 1;
  });
  lastX = start.x;
  lastZ = start.z;
  Object.assign(race, {
    active,
    next: 1,
    lap: 0,
    time: 0,
    last: 0,
    points: 0,
    chain: 0,
    grace: 0,
    off: false,
  });
}
setRace(false);
export function radar(c: HTMLCanvasElement, t: Car) {
  const g = c.getContext("2d")!;
  g.clearRect(0, 0, 120, 120);
  g.save();
  g.translate(20, 60);
  g.beginPath();
  for (const p of route) g.lineTo(p.x - 240, p.z);
  g.strokeStyle = "#bfaccd";
  g.lineWidth = 5;
  g.stroke();
  const next = route[race.next * 40];
  g.fillStyle = "#41ffdb";
  g.fillRect(next.x - 244, next.z - 4, 8, 8);
  g.translate(t.x - 240, t.z);
  g.rotate(t.a);
  g.fillStyle = "#ff345f";
  g.beginPath();
  g.moveTo(0, -7);
  g.lineTo(5, 5);
  g.lineTo(-5, 5);
  g.closePath();
  g.fill();
  g.restore();
}
