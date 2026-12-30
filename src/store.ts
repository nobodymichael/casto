import * as T from "three";
import { scene, group, box, sign, batch, shadow } from "./art";
import { aisles, wallX, crossHalf } from "./map";
const blue = 0x065db4,
  yellow = 0xffc521,
  metal = 0x596573,
  white = 0xf6f6ef;
const solid: number[][] = [];
function obstacle(x: number, z: number, w: number, d: number) {
  solid.push([x, z, w / 2, d / 2]);
}
const center = (id: number) => {
  const a = aisles.find((a) => a.id === id)!;
  return (a.left + a.right) / 2;
};
export const entrances = [center(55), center(58)];
export const storeParts: {
  g: ReturnType<typeof group>;
  x: number;
  z: number;
  r: number;
}[] = [];
function section(x: number, z: number, r: number) {
  const g = group(scene);
  storeParts.push({ g, x, z, r });
  return g;
}
export const gates = entrances.map((x, i) => {
  const s = i ? 1 : -1,
    z = s * 30;
  const frame = group(scene);
  for (const edge of [x - 3, x + 3]) {
    box(frame, metal, edge, 2.7, z, 0.24, 5.4, 0.48);
    for (let j = 0; j < 7; j++)
      box(
        frame,
        j % 2 ? 0x292d34 : yellow,
        edge,
        0.15 + j * 0.3,
        z,
        0.29,
        0.29,
        0.5,
      );
  }
  box(frame, blue, x, 5.63, z, 6.6, 1.1, 0.46);
  for (const d of [1, -1]) {
    sign(
      frame,
      i ? "58   BRAMA BUDOWLANA" : "55   BRAMA • MAGAZYN",
      x,
      5.6,
      z + 0.24 * d,
      6.4,
      0.93,
      d === 1 ? 0 : Math.PI,
    );
    sign(
      frame,
      i ? "P   PARKING  ↑" : "MAGAZYN  ↑",
      x,
      0.015,
      z - 2.1 * d,
      3.8,
      0.72,
      0,
      "#0858a2",
    ).rotation.set(-Math.PI / 2, 0, d === 1 ? Math.PI : 0);
  }
  batch(frame);
  const shutter = group(scene, x, 0, z);
  for (let n = 0; n < 15; n++)
    box(
      shutter,
      n === 0 ? yellow : 0x9caab5,
      0,
      0.17 + n * 0.34,
      0,
      5.8,
      0.33,
      0.15,
    );
  batch(shutter);
  return { frame, shutter, x, z };
});
export function updateGates(dt: number, x: number, z: number) {
  for (const gate of gates) {
    const open = Math.abs(x - gate.x) < 6 && Math.abs(z - gate.z) < 8;
    gate.shutter.position.y = Math.min(
      5.15,
      Math.max(0, gate.shutter.position.y + (open ? 1 : -1) * dt * 4),
    );
    gate.shutter.visible = gate.shutter.position.y < 5.1;
  }
}
export const barriers = aisles.flatMap((a) =>
  [0, 1].map((end) => {
    const z = a.dir * (crossHalf + (end ? a.bays * a.pitch + a.cap : 0)),
      x = (a.left + a.right) / 2;
    const g = group(scene, x, 0, z);
    const rail = group(g, -a.gap / 2 + 0.1, 0, 0);
    for (const s of [-1, 1]) {
      box(g, 0xe85223, s * (a.gap / 2 - 0.1), 0.54, 0, 0.12, 1.08, 0.12);
      box(g, white, s * (a.gap / 2 - 0.1), 0.91, 0, 0.13, 0.11, 0.13);
    }
    const w = a.gap - 0.2;
    for (let j = 0; j < 16; j++)
      for (const y of [0.48, 0.91])
        box(
          rail,
          j % 2 ? white : 0xe32a28,
          (w * (j + 0.5)) / 16,
          y,
          0,
          w / 16,
          0.15,
          0.07,
        );
    for (const s of [1, -1])
      sign(
        rail,
        "STOP • " + a.id,
        w / 2,
        0.72,
        0.05 * s,
        1.2,
        0.39,
        s < 0 ? Math.PI : 0,
        "#c82028",
      );
    batch(g);
    batch(rail);
    rail.visible = false;
    return { x, z, id: a.id, w, rail };
  }),
);
export const secured = (id: number) =>
  barriers.every((b) => b.id !== id || b.rail.visible);
export function boundary(
  x: number,
  z: number,
  r: number,
  height = 2.4,
  walking = false,
) {
  if (x - r < -48 || x + r > wallX + 1.1 || z - r < -46 || z + r > 62)
    return true;
  for (const gate of gates)
    if (
      Math.abs(z - gate.z) < 0.15 + r &&
      (Math.abs(x - gate.x) + r > 2.86 || gate.shutter.position.y < height)
    )
      return true;
  if (!walking)
    for (const b of barriers)
      if (
        b.rail.visible &&
        Math.abs(b.x - x) < b.w / 2 + r &&
        Math.abs(b.z - z) < r + 0.06
      )
        return true;
  return solid.some(
    ([u, v, w, d]) => Math.abs(x - u) < w + r && Math.abs(z - v) < d + r,
  );
}
const desk = section(-3.6, 28, 5);
function counter(g: typeof desk, x: number, z: number, label: string) {
  obstacle(x, z, 2.65, 1.05);
  box(g, blue, x, 0.55, z, 2.65, 1.1, 1.05);
  box(g, white, x, 1.14, z, 2.8, 0.08, 1.15);
  box(g, metal, x + 0.56, 1.35, z, 0.12, 0.43, 0.12);
  box(g, 0x263649, x + 0.56, 1.59, z, 0.68, 0.44, 0.08);
  for (let s of [-1, 1])
    sign(
      g,
      label,
      x,
      0.63,
      z + s * 0.53,
      2.51,
      0.59,
      s < 0 ? Math.PI : 0,
      "#065db4",
    );
  box(g, metal, x - 1, 1.85, z, 0.06, 3.7, 0.06);
  for (const s of [-1, 1])
    sign(
      g,
      label,
      x,
      3.5,
      z + 0.02 * s,
      3.25,
      0.78,
      s < 0 ? Math.PI : 0,
      "#ffcb13",
      "#172132",
    );
}
counter(desk, -3.6, 28.9, "KASA BUDOWLANA");
batch(desk);
const saw = section(7, -27, 10);
counter(saw, 5.55, -28.95, "STOLARNIA");
obstacle(8.65, -28.8, 3, 1.3);
box(saw, blue, 8.65, 1.65, -28.8, 3, 3.3, 0.32);
for (let j = 0; j < 7; j++)
  box(saw, 0xd89953, 7.36 + j * 0.43, 1.4, -28.55, 0.406, 2.64, 0.18);
for (const x of [7.23, 8.4, 8.7, 10])
  box(saw, metal, x, 1.65, -28.35, 0.08, 3.35, 0.17);
box(saw, yellow, 8.55, 1.41, -28.21, 0.64, 0.65, 0.25);
sign(saw, "CIĘCIE DREWNA", 8.6, 3.85, -28.5, 3.6, 0.68, 0, "#005cad");
obstacle(-4, -29, 3.15, 1.4);
for (const x of [-5.5, -2.5]) box(saw, metal, x, 1.62, -29, 0.11, 3.24, 1.4);
for (let j = 0; j < 9; j++)
  box(
    saw,
    [0xf4eee3, 0x966546, 0xc79462][j % 3],
    -4,
    1.09,
    -29.54 + j * 0.132,
    2.8,
    2.07,
    0.116,
  );
sign(
  saw,
  "PŁYTY MEBLOWE • 2800 × 2070 mm",
  -4,
  2.62,
  -28.29,
  3,
  0.48,
  0,
  "#005cad",
);
batch(saw);
export const departments = [
  "FARBY",
  "OGRÓD",
  "NARZĘDZIA",
  "OŚWIETLENIE",
  "ŁAZIENKI",
  "ELEKTRYKA",
];
for (let j = 0; j < 6; j++) {
  const x = j < 3 ? -36 - 4.5 * j : -27 - 7 * (j % 3),
    z = j < 3 ? -12 : 12;
  const g = section(x, z, 13);
  obstacle(x, z, 1.9, 17);
  for (let l = 0; l < 4; l++) {
    box(g, metal, x, 0.15 + l * 0.7, z, 1.9, 0.09, 17);
    for (let n = -12; n <= 12; n++) {
      const c = [0x147fc1, 0xf2bc1d, 0xc3573b, 0xf2ede2, 0x63a05f][
        (n + 15 + l) % 5
      ];
      for (let side of [-1, 1]) {
        const u = x + side * 0.48,
          v = z + n * 0.66;
        if (j === 1) {
          box(g, 0xb45639, u, 0.31 + l * 0.7, v, 0.4, 0.24, 0.4, true);
          box(
            g,
            c === white ? 0x76a43c : 0x397851,
            u,
            0.57 + l * 0.7,
            v,
            0.55,
            0.34,
            0.55,
            true,
          );
        } else if (j === 3) {
          box(g, 0xffe6a8, u, 0.57 + l * 0.7, v, 0.5, 0.26, 0.5, true);
          box(g, metal, u, 0.32 + l * 0.7, v, 0.065, 0.35, 0.065);
        } else {
          box(g, c, u, 0.45 + l * 0.7, v, 0.57, 0.53, 0.58, j === 0);
          box(g, white, u, 0.48 + l * 0.7, v, 0.59, 0.13, 0.595, j === 0);
        }
      }
    }
  }
  for (const s of [1, -1]) {
    box(g, blue, x, 1.65, z + 8.5 * s, 1.94, 3.3, 0.12);
    sign(
      g,
      departments[j],
      x,
      2.4,
      z + 8.58 * s,
      1.87,
      0.6,
      s < 0 ? Math.PI : 0,
      "#005db0",
    );
  }
  batch(g);
}
for (let i = 0; i < 3; i++) {
  const check = section(-28 - i * 6, 25, 5);
  counter(check, -28 - i * 6, 25, "KASA 0" + (i + 1));
  batch(check);
}
for (const x of [-22, -15, -8, 6]) {
  const g = section(x, -38, 10);
  obstacle(x, -38, 2.3, 9);
  for (let n = 0; n < 3; n++)
    for (let l = 0; l < 3; l++) {
      const z = -41 + 3 * n;
      box(g, 0x926036, x, 0.12 + 1.26 * l, z, 2.25, 0.17, 2.8);
      box(
        g,
        n % 2 ? 0xcb9b61 : 0xc2b295,
        x,
        0.74 + l * 1.26,
        z,
        2.14,
        1.06,
        2.68,
      );
      for (const s of [-1, 1])
        box(g, 0x374555, x, 0.74 + l * 1.26, z + s * 0.78, 2.17, 1.1, 0.065);
    }
  batch(g);
}
const lot = section(-16, 46, 46);
box(lot, 0x626c77, -18, -0.07, 46, 60, 0.13, 32);
for (let x = -46; x < 10; x += 3.4) {
  for (const z of [35, 46, 57]) {
    box(lot, white, x, 0.008, z, 0.075, 0.018, 5);
    if (
      (z === 35 && (x > 2 || Math.abs(x + 12) < 5)) ||
      Math.abs(x + 1.7) < 5 ||
      Math.cos(x + z) < -0.1
    )
      continue;
    const u = x + 1.7,
      c = [0x1762a1, 0xb34632, 0xc5cacf, 0x293449][
        Math.floor(Math.abs(x + z)) % 4
      ];
    obstacle(u, z, 1.95, 4.35);
    box(lot, c, u, 0.72, z, 1.95, 0.79, 4.35);
    box(lot, 0x283d50, u, 1.33, z, 1.82, 0.59, 2.65);
    box(lot, c, u, 1.65, z, 1.82, 0.1, 2.54);
    for (const s of [-1, 1]) {
      box(lot, c, u + s * 0.92, 1.3, z, 0.06, 0.65, 0.12);
      for (const k of [-1, 1]) {
        box(
          lot,
          0x171d24,
          u + s * 0.93,
          0.37,
          z + k * 1.35,
          0.74,
          0.24,
          0.74,
          true,
        ).rotation.z = Math.PI / 2;
        box(
          lot,
          k === 1 ? 0xf9eed7 : 0xd53333,
          u + s * 0.65,
          0.78,
          z + k * 2.18,
          0.49,
          0.21,
          0.03,
        );
      }
    }
  }
}
for (const x of [-44, -25, -7, 8]) {
  obstacle(x, 39, 0.32, 0.32);
  box(lot, metal, x, 2.7, 39, 0.15, 5.4, 0.15);
  for (const d of [-1, 1]) {
    box(lot, metal, x + d * 0.85, 5.7, 39, 1.83, 0.08, 0.105).rotation.z =
      d * 0.34;
    box(lot, white, x + d * 1.65, 5.97, 39, 0.48, 0.12, 0.32);
  }
  sign(lot, "P", x, 2.48, 39.12, 0.95, 0.95, 0, "#0254b0");
}
batch(lot);
const outside = section(-17, 45, 46);
for (let x = -44; x < 10; x += 3.8)
  for (const z of [40.7, 51.6])
    box(outside, white, x, 0.02, z, 1.7, 0.015, 0.11);
for (let z = 32; z < 60; z += 3.6)
  box(outside, white, 1, 0.022, z, 0.09, 0.015, 1.4);
for (const x of [-40, -23, -5, 6]) {
  const z = 51;
  obstacle(x, z, 1.7, 4.2);
  box(outside, 0x959b9e, x, 0.1, z, 1.7, 0.2, 4.2);
  box(outside, 0x644938, x, 0.2, z, 1.53, 0.1, 4);
  box(outside, 0x553826, x, 1.38, z, 0.14, 2.4, 0.15);
  for (const s of [-1, 1]) {
    box(outside, 0x553826, x + s * 0.38, 2.24, z, 0.095, 1.25, 0.1).rotation.z =
      -s * 0.69;
    box(outside, 0x553826, x + s * 0.57, 2.78, z, 0.06, 0.95, 0.07);
  }
}
box(outside, 0xc62625, -5, 0.68, 49.8, 0.29, 1, 0.29, true);
sign(outside, "H", -5, 1.73, 49.75, 0.56, 0.64, Math.PI, "#bc2727");
for (const x of [0, -19])
  for (let i = 0; i < 8; i++)
    box(outside, white, x + i * 0.59 - 2, 0.014, 32, 0.32, 0.01, 2.6);
const facade = section(-18, 65, 56);
box(facade, 0x997660, -18, 4, 65, 66, 8, 2);
box(facade, 0xe6d6bc, -18, 3.8, 63.4, 66, 0.22, 1.8);
for (let j = 0; j < 52; j++) {
  const x = -49 + j * 1.22;
  box(facade, j % 4 ? 0x47647c : 0xffd790, x, 1.83, 63.86, 1.16, 3.45, 0.09);
  box(facade, 0xbe9a73, x, 5.98, 63.9, 0.05, 3.7, 0.18);
}
["SINSAY", "NEW YORKER", "martES", "EUROPA CENTRALNA", "Biedronka"].forEach(
  (label, i) =>
    sign(
      facade,
      label,
      7 - i * 12,
      5.59,
      63.72,
      9.3,
      1.69,
      Math.PI,
      ["#171823", "#272430", "#cc2634", "#365452", "#f8ca15"][i],
      i === 4 ? "#b51c19" : "white",
    ),
);
batch(facade);
// Arched blue trolley bay, translucent polycarbonate and nested carts.
const bay = section(-11, 35, 7);
obstacle(-11, 35, 6.6, 2.9);
for (let i = 0; i <= 6; i++) {
  const x = -14 + i;
  for (const d of [-1, 1]) box(bay, blue, x, 1, 35 + d * 1.4, 0.065, 2, 0.07);
  for (let j = 0; j < 10; j++) {
    const a = ((j + 0.5) * Math.PI) / 10;
    box(
      bay,
      blue,
      x,
      2 + 1.4 * Math.sin(a),
      35 + 1.4 * Math.cos(a),
      0.067,
      0.46,
      0.075,
    ).rotation.x = -a;
  }
}
const cover = new T.Mesh(
  new T.CylinderGeometry(1.4, 1.4, 6, 20, 1, true, -Math.PI / 2, Math.PI),
  new T.MeshPhongMaterial({
    color: 0x9bd6ff,
    transparent: true,
    opacity: 0.37,
    side: T.DoubleSide,
    depthWrite: false,
  }),
);
cover.rotation.order = "XYZ";
cover.rotation.x = -Math.PI / 2;
cover.rotation.z = Math.PI / 2;
cover.position.set(-11, 2, 35);
bay.add(cover);
for (let i = 0; i < 12; i++) {
  const x = -13.6 + i * 0.44;
  for (const side of [-1, 1]) {
    box(bay, metal, x, 0.5, 35 + side * 0.4, 0.66, 0.06, 0.6);
    box(bay, metal, x + 0.29, 0.66, 35 + side * 0.4, 0.04, 0.86, 0.54);
    for (let n = 0; n < 3; n++)
      box(
        bay,
        0xb7c4c9,
        x,
        0.61 + n * 0.13,
        35 + side * 0.69,
        0.69,
        0.038,
        0.045,
      );
    box(bay, 0xd53524, x + 0.32, 1.04, 35 + side * 0.4, 0.08, 0.08, 0.74);
    box(bay, 0x191f29, x, 0.14, 35 + side * 0.62, 0.18, 0.2, 0.17);
  }
}
batch(bay);
const shelter = section(6.7, 33, 5);
for (const d of [-1, 1]) {
  for (const k of [-1, 1]) {
    const x = 6.9 + 2 * d,
      z = 33 + 1.2 * k;
    box(shelter, metal, x, 1.4, z, 0.09, 2.8, 0.09);
    obstacle(x, z, 0.1, 0.1);
  }
  sign(
    shelter,
    "PALARNIA",
    6.9,
    2.62,
    33 + 1.28 * d,
    4,
    0.5,
    d < 0 ? Math.PI : 0,
    "#2d3747",
  );
}
box(shelter, 0x486684, 6.9, 2.91, 33, 4.36, 0.16, 2.86);
box(shelter, 0xbb884a, 7, 0.55, 32.2, 2.85, 0.14, 0.45);
obstacle(7, 32.2, 2.85, 0.45);
for (const x of [5.9, 8.1]) box(shelter, metal, x, 0.25, 32.2, 0.09, 0.5, 0.38);
box(shelter, metal, 5.45, 0.49, 33.6, 0.38, 0.98, 0.38, true);
batch(shelter);
batch(outside);
