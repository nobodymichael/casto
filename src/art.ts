import { concrete } from "./surface";
import * as T from "three";
import { crossHalf, wallX, racks, zones } from "./map";
import { brands, goods, width } from "./products";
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
const stockMaterial = new T.MeshPhongMaterial({
  shininess: 16,
  specular: 0x161b23,
  flatShading: true,
});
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
  const mark = brands.findIndex((b) => t.startsWith(b[0]));
  if (mark >= 0) {
    const u = cv.height / 8;
    a.save();
    a.translate(13, 0);
    a.scale(u, u);
    const paths = [
      "M0 7V1L5 0V8ZM5.8 1H7V7H5.8Z",
      "M0 5L3 0H7L4 5ZM1 6H5L7 3V8H1Z",
      "M4 0Q11 8 4 8Q-3 8 4 0Z",
      "M0 2L4 0L8 2L4 4ZM0 4L4 6L8 4V6L4 8L0 6Z",
    ];
    a.fill(new Path2D(paths[mark]));
    a.fillStyle = bg;
    a.fillRect(2.6, 4, 0.9, 1.3);
    a.restore();
    a.translate(39, 0);
    a.scale(0.92, 1);
    t = t.slice(1).trim();
  }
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
const floor = box(hall, 0x969899, -18, -0.11, -8, 60, 0.2, 76);
scene.add(floor);
concrete(floor);
for (let i = -44; i <= 28; i += 4) {
  box(hall, 0x888684, -18, -0.009, i, 60, 0.002, 0.013);
  box(hall, 0x888684, i, -0.009, 0, 0.013, 0.002, 60);
}
export const walls = [group(scene), group(scene)];
for (let s of [-1, 1]) {
  const wall = walls[s > 0 ? 1 : 0];
  const opening = s > 0 ? 1.055 : 0.69;
  for (const [a, b] of [
    [-48, opening - 3],
    [opening + 3, 10.6],
  ]) {
    box(wall, 0xc3cbd2, (a + b) / 2, 4.7, s * 30, b - a, 9.4, 0.15);
    box(wall, 0x0052ab, (a + b) / 2, 4.7, s * 30, b - a, 1.22, 0.19);
  }
  box(wall, 0xb7c5d1, opening, 7.27, s * 30, 6, 4.56, 0.15);
  box(hall, yellow, -18, 0, s * (crossHalf - 0.08), 56, 0.01, 0.095);
  for (let x = -47; x < 10; x += 1.2)
    box(hall, 0xfffaf0, x, 0, s * (crossHalf - 0.23), 0.65, 0.01, 0.05);
}
export const roof = group(scene);
for (let z = -28; z < 30; z += 4) {
  box(roof, 0x717e89, -2, 8.5, z, 32, 0.32, 0.16);
  box(roof, 0xffffff, -2, 8.3, z, 30, 0.09, 0.13);
}
for (let [n, x] of zones) {
  for (let s of [-1, 1])
    box(hall, yellow, x + s * 1.62, 0, 27.5, 0.07, 0.01, 4);
  sign(hall, n.toUpperCase(), x, 0.01, 25.7, 3, 0.54, 0, "#0061b0").rotation.x =
    -Math.PI / 2;
}
export const eastWall = group(scene);
box(eastWall, 0xc3c8cd, wallX + 1.23, 4.7, 0, 0.2, 9.4, 60);
box(eastWall, 0x0758aa, wallX + 1.11, 4.7, 0, 0.04, 1.1, 60);
box(hall, 0x99a6b0, -48, 3, -8, 0.2, 6, 76);
box(hall, 0x99a6b0, -18, 3, -46, 60, 6, 0.2);
batch(hall);
export const shelves = racks.map((r) => {
  let g = group(scene, r.x, 0, r.z),
    s = r.dir;
  const height = r.id <= 49 ? 4.7 : r.levels === 3 ? 4.5 : 6;
  const edge = r.depth / 2 - 0.04;
  const capZ = -s * (r.half + r.cap / 2);
  box(g, 0xb87e43, 0, 0.86, capZ, r.depth - 0.015, 1.72, r.cap - 0.05);
  box(g, 0x165ca5, 0, 1.65, capZ, r.depth, 0.14, r.cap);
  for (let j = 0; j < 3; j++)
    box(
      g,
      0xe6dfcb,
      0,
      1.84 + j * 0.18,
      capZ,
      r.depth * 0.86,
      0.16,
      r.cap * 0.75,
    );

  for (let a of [-1, 1]) {
    for (let i = 0; i <= r.bays; i++) {
      let z = r.posts[i];
      box(g, 0x596573, a * edge, height / 2, z, 0.08, height, 0.1);
      box(g, yellow, a * edge, 0.26, z, 0.16, 0.52, 0.17);
    }
    for (let i = 1; i < r.levels; i++) {
      box(
        g,
        0xa2acb3,
        a * edge,
        i * (r.id <= 49 ? 2.36 : 1.65) - 0.09,
        0,
        0.08,
        0.18,
        r.half * 2,
      );
      for (let b = 0; b < r.bays; b++)
        box(
          g,
          yellow,
          a * (edge + 0.046),
          i * (r.id <= 49 ? 2.36 : 1.65) - 0.09,
          r.posts[b] + r.pitch / 2,
          0.02,
          0.13,
          0.32,
        );
    }
    box(
      g,
      0xcb8849,
      0,
      height / 2,
      a * (r.half + 0.03),
      r.depth - 0.01,
      height,
      0.08,
    );
    sign(
      g,
      r.id + "|" + r.name.toUpperCase(),
      0,
      3.45,
      a * (r.half + 0.078),
      1.2,
      1.45,
      a === 1 ? 0 : Math.PI,
    );
    sign(
      g,
      "39⁹⁸",
      0,
      2.1,
      a * (r.half + 0.08),
      0.9,
      0.95,
      a === 1 ? 0 : Math.PI,
      "#ffb900",
      "#181923",
    );
  }
  for (let i = 1; i < r.levels; i++)
    box(
      g,
      0x6a7280,
      0,
      i * (r.id <= 49 ? 2.36 : 1.65) - 0.07,
      0,
      r.depth - 0.08,
      0.12,
      r.half * 2,
    );
  const face = -r.side,
    front = face * edge;
  for (let b = 0; b < r.bays; b++) {
    const z = r.posts[b] + r.pitch / 2;
    if (r.id <= 49) {
      for (let floor = 0; floor < 2; floor++)
        for (let k = -1; k <= 1; k++) {
          const u = z + k * 0.877,
            y = 1.125 + floor * 2.36;
          const wood = [0xd5a262, 0x684530, 0xf6f0dd, 0x363741, 0x94582f][
            (b * 3 + k + floor + r.id) % 5
          ];
          box(g, 0x282e37, front * 0.62, y, u, 0.14, 2.2, 0.87);
          box(g, wood, front * 0.79, y, u, 0.083, 2.09, 0.79);
          for (const h of [-0.47, 0.47]) {
            box(
              g,
              r.id === 45 ? 0x93bed1 : 0x432d24,
              front * 0.9,
              y + h,
              u,
              0.021,
              0.81,
              0.61,
            );
            if (r.id !== 45)
              box(g, wood, front * 0.94, y + h, u, 0.02, 0.78, 0.58);
          }
          box(g, 0xefbc56, front, y - 0.1, u + 0.24, 0.11, 0.06, 0.17);
          box(g, yellow, front, y + 0.79, u - 0.19, 0.04, 0.16, 0.22);
        }
    } else {
      const color = goods[r.types[b % r.types.length]][2];
      for (let j = 0; j < 3; j++) {
        box(g, 0xc3cdd5, 0, 0.09 + 0.49 * j, z, r.depth, 0.065, r.pitch - 0.11);
        for (let k = -3; k <= 3; k++) {
          const u = z + k * 0.35,
            y = 0.321 + 0.49 * j;
          box(g, 0xefe9dc, front * 0.59, y, u, 0.33, 0.365, 0.303);
          box(g, color, front * 0.59, y, u, 0.342, 0.21, 0.309);
          box(g, yellow, front, y - 0.224, u, 0.046, 0.09, 0.157);
        }
      }
    }
  }
  const [logo, brand, product, color] =
    brands[r.id <= 49 ? 0 : [55, 58].includes(r.id) ? 1 : r.id === 56 ? 2 : 3];
  sign(
    g,
    logo + "  " + brand + "   /   " + product,
    front * 1.04,
    r.id <= 49 ? 2.26 : 1.56,
    0,
    2.56,
    0.23,
    (face * Math.PI) / 2,
    color,
  );
  if (r.side === 1)
    sign(
      g,
      r.id + "   " + r.name.toUpperCase(),
      -(r.depth + r.gap) / 2,
      4.6,
      -s * (r.half + r.cap / 2),
      r.gap * 0.94,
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
  if (i >= 17) {
    if (i === 17 || i === 18) {
      for (const s of [-1, 1]) {
        box(g, 0xb57740, s * w * 0.39, 0.08, 0, 0.13, 0.16, 0.96);
        box(
          g,
          0xe3ae71,
          (s * (w + 1.2)) / 4,
          0.15,
          0,
          (w - 1.2) / 2,
          0.04,
          0.97,
        );
      }
      const count = i === 17 ? 24 : 12;
      for (let j = 0; j < count; j++) {
        const y = 0.17 + (j + 0.5) / count;
        box(
          g,
          j % 2 ? c : i === 17 ? 0xecba75 : 0xba7741,
          0,
          y,
          0,
          w,
          0.96 / count,
          0.94,
        );
        if (i === 17)
          for (let k = 0; k < 6; k++)
            box(
              g,
              0xa46b31,
              (((k * 47 + j * 31) % 101) / 101 - 0.5) * 2.3,
              y,
              0.472,
              0.09,
              0.014,
              0.005,
            );
      }
      if (i === 18) {
        for (const x of [-0.49, 0.49]) {
          box(g, 0x603417, x, 1.176, 0, 0.84, 0.012, 0.71);
          box(g, 0xb67139, x, 1.184, 0, 0.77, 0.007, 0.64);
        }
        box(g, 0xf4ca62, 0.12, 1.19, 0.38, 0.2, 0.04, 0.05);
      } else
        for (let k = 0; k < 90; k++)
          box(
            g,
            k % 2 ? 0xb77532 : 0xf9cf91,
            (((k * 37) % 91) / 91 - 0.5) * 2.36,
            1.173,
            (((k * 29) % 97) / 97 - 0.5) * 0.88,
            0.11,
            0.006,
            0.029,
          ).rotation.y = k * 2;
      for (const s of [-1, 1])
        box(g, 0x114a78, s * w * 0.34, 0.69, 0, 0.052, 1.05, 0.975);
    } else if (i === 19) {
      for (let j = 0; j < 8; j++)
        for (let k = 0; k < 4; k++)
          for (const s of [-1, 1]) {
            const x = (k - 1.5) * 0.294,
              y = 0.234 + j * 0.13,
              z = s * 0.238;
            box(g, 0xf3e9cf, x, y, z, 0.287, 0.126, 0.47);
            box(g, c, x, y, z, 0.19, 0.076, 0.476);
            box(g, 0xffcb16, x - 0.056, y, z, 0.038, 0.076, 0.48);
          }
    } else
      for (let j = 0; j < 3; j++)
        for (let k = 0; k < 4; k++)
          for (let m = -1; m <= 1; m++) {
            const x = (k - 1.5) * 0.296,
              z = m * 0.315,
              y = 0.17 + j * 0.35,
              b = i === 20;
            box(g, 0xfff9df, x, y + 0.151, z, 0.274, 0.302, 0.277, b);
            box(g, c, x, y + 0.148, z, 0.279, 0.136, 0.281, b);
            box(
              g,
              0x183955,
              x,
              y + 0.314,
              z + (b ? 0 : 0.078),
              b ? 0.29 : 0.093,
              0.046,
              b ? 0.29 : 0.096,
              true,
            );
            if (!b)
              box(g, 0xffffff, x, y + 0.318, z - 0.047, 0.14, 0.044, 0.055);
            box(g, 0xfffce9, x, y + 0.15, z + 0.142, 0.102, 0.072, 0.008);
          }
    for (const s of [-1, 1])
      box(g, 0xffc326, s * w * 0.34, 0.697, 0, 0.036, 1.054, 0.98);
    batch(g);
    return g;
  }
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
shelves.forEach((g, i) => {
  for (let j = -racks[i].half; j <= racks[i].half; j += 2.5)
    shadow(g, 0, j, 3.8, 5.4);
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

// One floor decal per rack, including its end display. Keep the aisle edge visible.
export const footprints = racks.map((r) => {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 2048;
  const a = c.getContext("2d")!;
  a.fillStyle = "#434a52";
  a.fillRect(0, 0, 128, 2048);
  a.strokeStyle = "#ffca34";
  a.lineWidth = 7;
  a.strokeRect(4, 4, 120, 2040);
  const length = r.half * 2 + r.cap;
  const end = Math.round((2048 * r.cap) / length);
  a.save();
  if (r.dir < 0) {
    a.translate(128, 2048);
    a.rotate(Math.PI);
  }
  a.fillStyle = "#ffca34";
  for (let j = 12; j < end - 34; j += 42) {
    a.beginPath();
    a.moveTo(9, j);
    a.lineTo(119, j + 22);
    a.lineTo(119, j + 40);
    a.lineTo(9, j + 18);
    a.fill();
  }
  a.textAlign = "center";
  a.textBaseline = "middle";
  const pitch = (2048 - end) / r.bays;
  for (let b = 0; b < r.bays; b++) {
    const z = end + b * pitch;
    a.fillStyle = "#ffe080";
    a.fillRect(4, z, 120, 6);
    a.fillStyle = "#fff";
    a.font = "bold 66px Arial";
    a.fillText(String(r.id), 64, z + pitch * 0.45);
    a.font = "bold 35px Arial";
    a.fillStyle = "#ffce46";
    a.fillText(
      String(b + 1 + (r.side === 1 ? 0 : r.bays)).padStart(2, "0"),
      64,
      z + pitch * 0.69,
    );
  }
  a.restore();
  const mesh = new T.Mesh(
    new T.PlaneGeometry(r.depth, length),
    new T.MeshBasicMaterial({ map: new T.CanvasTexture(c) }),
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(r.x, 0.011, r.z - (r.dir * r.cap) / 2);
  scene.add(mesh);
  return mesh;
});
