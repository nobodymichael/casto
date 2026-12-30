import * as T from "three";
import { racks, zones } from "./map";
import { goods, width } from "./products";
export const scene = new T.Scene(),
  sky = new T.HemisphereLight(0xfffaff, 0xb4abb0, 1.9),
  sun = new T.DirectionalLight(0xffefd6, 2);
sun.position.set(6, 10, 4);
scene.add(sky, sun);
scene.background = new T.Color(0xc3d3de);
scene.fog = new T.FogExp2(0xd1dce4, 0.025);
export function group(p: T.Object3D, x = 0, y = 0, z = 0) {
  let g = new T.Group();
  p.add(g);
  g.position.set(x, y, z);
  return g;
}
const stockMaterial = new T.MeshLambertMaterial();
const cube = new T.BoxGeometry(),
  round = new T.CylinderGeometry(0.5, 0.5, 1, 16),
  mats = new Map<number, T.Material>();
export function box(
  p: T.Object3D,
  c: number,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  cyl = false,
) {
  if (!mats.has(c)) mats.set(c, new T.MeshLambertMaterial({ color: c }));
  let m = new T.Mesh(cyl ? round : cube, mats.get(c));
  m.position.set(x, y, z);
  m.scale.set(w, h, d);
  p.add(m);
  return m;
}
export function batch(g: T.Group) {
  for (let geo of [cube, round]) {
    const parts = g.children.filter(
      (m): m is T.Mesh => m instanceof T.Mesh && m.geometry === geo,
    );
    if (!parts.length) continue;
    let inst = new T.InstancedMesh(geo, stockMaterial, parts.length);
    parts.forEach((m, i) => {
      m.updateMatrix();
      inst.setMatrixAt(i, m.matrix);
      inst.setColorAt(i, (m.material as T.MeshLambertMaterial).color);
      g.remove(m);
    });
    g.add(inst);
  }
}
export function sign(
  g: T.Group,
  t: string,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  angle = 0,
  bg = "#20232c",
  fg = "white",
) {
  const cv = document.createElement("canvas");
  cv.width = 512;
  cv.height = Math.max(48, (512 * h) / w);
  let a = cv.getContext("2d")!;
  a.fillStyle = bg;
  a.fillRect(0, 0, 512, cv.height);
  a.fillStyle = fg;
  a.textAlign = "center";
  a.textBaseline = "middle";
  let lines = t.split("|");
  lines.forEach((s, i) => {
    a.font =
      "900 " + (cv.height / (lines.length + 1)) * (i ? 0.55 : 1) + "px Arial";
    a.fillText(s, 256, ((i + 0.5) * cv.height) / lines.length, 468);
  });
  let m = new T.Mesh(
    new T.PlaneGeometry(w, h),
    new T.MeshBasicMaterial({ map: new T.CanvasTexture(cv) }),
  );
  g.add(m);
  m.position.set(x, y, z);
  m.rotation.y = angle;
  return m;
}
const hall = group(scene),
  yellow = 0xffbf09,
  dark = 0x323944;
box(hall, 0x969899, -2, -0.11, 0, 32, 0.2, 38);
for (let i = -16; i <= 16; i += 4) {
  box(hall, 0x888684, -2, -0.009, i, 32, 0.002, 0.013);
  box(hall, 0x888684, i, -0.009, 0, 0.013, 0.002, 38);
}
for (let s of [-1, 1]) {
  box(hall, 0xd0d5d8, -2, 4.7, s * 19, 32, 9.4, 0.15);
  box(hall, 0xc3c8cd, -2 + s * 16, 4.7, 0, 0.15, 9.4, 38);
  box(hall, 0x0064b7, -2, 5, s * 18.9, 32, 1.3, 0.1);
  box(hall, yellow, -2, 0, s * 2.15, 32, 0.01, 0.095);
  for (let x = -17; x < 14; x += 1.2)
    box(hall, 0xfffaf0, x, 0, s * 1.98, 0.65, 0.01, 0.05);
}
for (let z = -18; z < 19; z += 4) {
  box(hall, 0x717e89, -2, 8.5, z, 32, 0.32, 0.16);
  box(hall, 0xffffff, -2, 8.3, z, 30, 0.09, 0.13);
}
for (let [n, x] of zones) {
  for (let s of [-1, 1])
    box(hall, yellow, x + s * 1.62, 0, 16.5, 0.07, 0.01, 4);
  sign(hall, n.toUpperCase(), x, 0.01, 14.7, 3, 0.54, 0, "#0061b0").rotation.x =
    -Math.PI / 2;
}
batch(hall);
export const shelves = racks.map((r) => {
  let g = group(scene, r.x, 0, r.z),
    s = Math.sign(r.z);
  for (let a of [-1, 1]) {
    for (let i = 0; i < 6; i++) {
      let z = i * 2.5 - 6.25;
      box(g, 0x596573, a * 0.61, 3.35, z, 0.085, 6.7, 0.1);
      box(g, yellow, a * 0.61, 0.26, z, 0.16, 0.52, 0.17);
    }
    for (let i = 1; i <= 3; i++) {
      box(g, 0xa2acb3, a * 0.61, i * 1.65 - 0.09, 0, 0.08, 0.18, 12.5);
      for (let b = -2; b <= 2; b++)
        box(g, yellow, a * 0.656, i * 1.65 - 0.09, b * 2.5, 0.02, 0.13, 0.32);
    }
    box(g, 0xcb8849, 0, 3.35, a * 6.28, 1.27, 6.7, 0.08);
    sign(
      g,
      r.id + "|" + r.name.toUpperCase(),
      0,
      3.45,
      a * 6.33,
      1.2,
      1.45,
      a === 1 ? 0 : Math.PI,
    );
    sign(
      g,
      "39⁹⁸",
      0,
      2.1,
      a * 6.34,
      0.9,
      0.95,
      a === 1 ? 0 : Math.PI,
      "#ffb900",
      "#181923",
    );
  }
  for (let i = 1; i <= 3; i++)
    box(g, 0x6a7280, 0, i * 1.65 - 0.07, 0, 1.2, 0.12, 12.5);
  sign(
    g,
    r.id + "   " + r.name.toUpperCase(),
    -2.7,
    4.6,
    -s * 6,
    3.4,
    0.76,
    s < 0 ? 0 : Math.PI,
  ).name = "overhead";
  batch(g);
  return g;
});
export function pallet(i: number, n: number) {
  let g = group(scene),
    w = width(i),
    c = goods[i][2];
  for (let x of [-0.46, 0, 0.46])
    box(g, 0xa57043, x, 0.08, 0, 0.12, 0.16, 0.96);
  for (let k = -2; k <= 2; k++)
    box(g, 0xe3ae71, k * 0.24, 0.15, 0, 0.225, 0.04, 0.98);
  for (let j = 0; j < n; j++) {
    let y = 0.27 + j * 0.21;
    if (i === 7 || i === 16) {
      for (let k = -1; k <= 1; k++)
        box(g, c, 0.37 * k, 0.7, 0, 0.36, 1, 0.36, true);
      break;
    }
    if (i === 9 || i === 8) {
      for (let k = -2; k <= 2; k++)
        box(g, c, k * 0.235, y, 0, 0.223, 0.19, 0.94);
    } else {
      box(g, i < 4 || i === 10 ? 0xf5eee0 : c, 0, y, 0, w, 0.194, 0.94);
      box(g, i === 6 ? 0x2989bb : c, 0, y, 0, w * 0.82, 0.115, 0.95);
      if (i < 4 || i === 10) box(g, 0xffffff, 0, y, 0, 0.25, 0.07, 0.96);
    }
  }
  if (n > 0 && i !== 7 && i !== 16)
    for (let a of [-1, 1])
      box(
        g,
        0xf0af24,
        a * w * 0.34,
        0.17 + n * 0.105,
        0,
        0.035,
        n * 0.21 + 0.01,
        0.97,
      );
  batch(g);
  return g;
}
const canvas = document.createElement("canvas");
canvas.width = canvas.height = 128;
const ctx = canvas.getContext("2d")!,
  gradient = ctx.createRadialGradient(64, 64, 15, 64, 64, 64);
gradient.addColorStop(0, "#000a");
gradient.addColorStop(0.55, "#0006");
gradient.addColorStop(1, "#0000");
ctx.fillStyle = gradient;
ctx.fillRect(0, 0, 128, 128);
const shade = new T.MeshBasicMaterial({
  map: new T.CanvasTexture(canvas),
  transparent: true,
  depthWrite: false,
});
export function shadow(
  g: T.Object3D,
  x: number,
  z: number,
  w: number,
  d: number,
) {
  let m = new T.Mesh(new T.PlaneGeometry(w, d), shade);
  m.position.set(x, 0.019, z);
  m.rotation.x = -Math.PI / 2;
  g.add(m);
}
shelves.forEach((g) => {
  for (let j = -5; j <= 5; j += 2.5) shadow(g, 0, j, 3.8, 5.4);
});
// Merge stationary pallet instances per aisle. Loads still have independent transforms.
export function mergeStock(groups: T.Group[]) {
  let result = new T.Group(),
    matrix = new T.Matrix4(),
    color = new T.Color();
  for (let geo of [cube, round]) {
    const maps = groups.flatMap((g) =>
      g.children.filter(
        (m): m is T.InstancedMesh =>
          m instanceof T.InstancedMesh && m.geometry === geo,
      ),
    );
    if (!maps.length) continue;
    let batch = new T.InstancedMesh(
        geo,
        stockMaterial,
        maps.reduce((sum, m) => sum + m.count, 0),
      ),
      idx = 0;
    for (let m of maps) {
      m.parent!.updateMatrix();
      for (let i = 0; i < m.count; i++) {
        m.getMatrixAt(i, matrix);
        m.getColorAt(i, color);
        batch.setMatrixAt(idx, matrix.premultiply(m.parent!.matrix));
        batch.setColorAt(idx++, color);
      }
    }
    result.add(batch);
  }
  return result;
}
