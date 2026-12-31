import * as T from "three";
import { group, scene, box, batch, sign } from "./art";
import { body, nose, wheels } from "./truck";
const track = group(scene),
  rear = group(body),
  front = group(nose);
const ink = 0x17142e,
  pink = 0xfa286d,
  mint = 0x33fbe0;
const start = { x: 280, z: 10, a: 0 };
const neutral = {
  angle: 0,
  yaw: 0,
  points: 0,
  chain: 0,
  grace: 0,
  combo: 0,
  impact: 0,
};
export const race = { active: false, spawn: start, best: 0, ...neutral };
type Car = {
  x: number;
  z: number;
  a: number;
  d: number;
  v: number;
  sideSpeed: number;
  slip: number;
};
const clamp = (v: number, n: number) => Math.max(-n, Math.min(n, v));
// Speed follows the velocity vector. Chassis yaw and velocity heading evolve separately.
export function driftYard(
  t: Car,
  dt: number,
  gas: number,
  hand: boolean,
  slow: boolean,
) {
  const speed = Math.abs(t.v),
    lock = t.d / 0.68,
    power = Math.abs(gas);
  const reverse = gas * t.v < 0;
  const drag = hand && !power ? 9 : reverse ? 11 : power ? 0 : 1.75;
  const top = slow ? 4 : hand ? 7.5 : 16.5;
  if (drag) t.v -= clamp(t.v, drag * dt);
  else t.v += clamp(gas * top - t.v, dt * (speed > top ? 9 : 8.6));
  const moving = Math.min(1, Math.abs(t.v) / 3);
  const response = (hand ? 3.5 : 1.95) * lock * Math.sign(t.v) * moving;
  race.yaw += (response - race.yaw) * (1 - Math.exp(-dt * (hand ? 7 : 4.7)));
  const grip = slow ? 10 : hand ? 1.05 : power ? 1.48 : 3.3;
  const previous = race.angle;
  race.angle = clamp(
    (race.angle + race.yaw * dt) * Math.exp(-grip * dt),
    hand ? 1.49 : 1.35,
  );
  if (!moving) race.angle = race.yaw = 0;
  const turn = race.yaw * dt;
  const direction = t.a + turn * 0.5 - (previous + race.angle) * 0.5;
  t.a += turn;
  t.x += t.v * dt * Math.sin(direction);
  t.z -= t.v * dt * Math.cos(direction);
  t.sideSpeed = -Math.sin(race.angle) * t.v;
  t.slip +=
    (gas * (hand ? 7 : 2) * Math.abs(lock) - t.slip) * (1 - Math.exp(-dt * 9));
  race.impact = Math.max(0, race.impact - dt);
  if (Math.abs(t.x - 280) > 58 || Math.abs(t.z) > 58) {
    t.x = 280 + clamp(t.x - 280, 57.8);
    t.z = clamp(t.z, 57.8);
    t.v *= -0.28;
    t.sideSpeed = 0;
    race.angle = race.yaw = race.combo = race.chain = race.grace = 0;
    race.impact = 0.65;
  }
  if (Math.abs(race.angle) > 0.29 && Math.abs(t.v) > 3) {
    race.chain += dt;
    race.grace = 1.6;
    const bonus =
      dt * 18 * Math.abs(t.sideSpeed) * Math.min(8, 1 + race.chain * 0.72);
    race.points += bonus;
    race.combo += bonus;
    race.best = Math.max(race.best, Math.floor(race.combo));
  } else if ((race.grace -= dt) <= 0) {
    race.chain = 0;
    race.combo = 0;
  }
  return turn;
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
  let seed = 58;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  ctx.fillStyle = "#39374e";
  ctx.fillRect(0, 0, 1536, 1536);
  ctx.translate(768, 768);
  ctx.scale(12, 12);
  for (let i = -60; i <= 60; i += 10) {
    ctx.fillStyle = "#302f46";
    ctx.fillRect(i, -60, 0.08, 120);
    ctx.fillRect(-60, i, 120, 0.08);
  }
  for (let i = 0; i < 65000; i++) {
    ctx.fillStyle = i % 2 ? "#ffffff0d" : "#12112430";
    ctx.fillRect(rand() * 120 - 60, rand() * 120 - 60, 0.15, 0.09);
  }
  for (const [x, z, r] of [
    [0, 0, 12],
    [-29, -26, 9],
    [29, -26, 9],
    [-29, 26, 9],
    [29, 26, 9],
  ]) {
    ctx.lineWidth = 0.21;
    ctx.strokeStyle = "#c7ac85";
    ctx.setLineDash([1.2, 0.65]);
    ctx.beginPath();
    ctx.arc(x, z, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    for (let j = 0; j < 21; j++) {
      ctx.strokeStyle = "#11112745";
      ctx.lineWidth = 0.16;
      ctx.beginPath();
      ctx.arc(
        x + rand() * 3 - 1.5,
        z + rand() * 3 - 1.5,
        r * (0.5 + 0.55 * rand()),
        rand() * 4,
        rand() * 4 + 3,
      );
      ctx.stroke();
    }
    ctx.fillStyle = "#c7ac85";
    ctx.fillRect(x - 1, z - 0.1, 2, 0.2);
    ctx.fillRect(x - 0.1, z - 1, 0.2, 2);
  }
  ctx.font = "bold 4px monospace";
  ctx.fillStyle = "#907888";
  ctx.textAlign = "center";
  ctx.fillText("FREE SLIDE   //   58", 0, -18);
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
  for (let j = 0; j < 4; j++) {
    const edge = group(track, 280, 0, 0);
    edge.rotation.y = (j * Math.PI) / 2;
    for (let x = -59; x < 60; x += 2) {
      box(edge, ink, x, 0.65, -60, 2, 1.3, 1);
      box(edge, x % 4 === 1 ? mint : pink, x, 1.28, -60, 2, 0.12, 1.05);
      if ((x + 59) % 12 === 0) {
        box(edge, ink, x, 4, -60, 0.3, 8, 0.35);
        box(edge, 0xffebb2, x, 8, -60, 3, 0.43, 0.65);
      }
    }
    for (const x of [-30, 0, 30])
      sign(
        edge,
        x ? "PANDEM   ///   58" : "GLIWICE   •   FREE SLIDE",
        x,
        3,
        -60,
        17,
        2.4,
        0,
        "#17142e",
        x ? "#ff4183" : "#53ffe5",
      );
    batch(edge);
  }
  for (let i = 0; i < 140; i++) {
    const a = (i / 140) * Math.PI * 2,
      x = 280 + 88 * Math.cos(a),
      z = 88 * Math.sin(a),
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
  Object.assign(race, neutral, { active });
}
setRace(false);
export function radar(c: HTMLCanvasElement, t: Car) {
  const g = c.getContext("2d")!;
  g.clearRect(0, 0, 120, 120);
  g.save();
  g.translate(60, 60);
  g.strokeStyle = "#97869e";
  g.lineWidth = 2;
  for (const [x, z, r] of [
    [0, 0, 12],
    [-29, -26, 9],
    [29, -26, 9],
    [-29, 26, 9],
    [29, 26, 9],
  ]) {
    g.beginPath();
    g.arc(x, z, r, 0, Math.PI * 2);
    g.stroke();
  }
  g.translate(t.x - 280, t.z);
  g.rotate(t.a - race.angle);
  g.fillStyle = "#4effef";
  g.fillRect(-1, -18, 2, 18);
  g.rotate(race.angle);
  g.fillStyle = "#ff345f";
  g.beginPath();
  g.moveTo(0, -7);
  g.lineTo(5, 5);
  g.lineTo(-5, 5);
  g.closePath();
  g.fill();
  g.restore();
}
