export const rows = [
  [45, "Drzwi • Loft", [11]],
  [47, "Drzwi • Klasyczne", [11]],
  [49, "Drzwi", [11]],
  [51, "Schody • Drabiny", [14]],
  [53, "Okna • Parapety", [12]],
  [55, "Bloczki • Cegły", [8, 9]],
  [57, "Drewno • Izolacje", [7, 4]],
  [52, "Blachy • Dachy", [15]],
  [54, "Papy • Gonty", [16]],
  [56, "Chemia • Ocieplenia", [1, 6]],
  [58, "Zaprawy • Beton", [0, 1, 2, 3, 10]],
  [60, "Profile • Płyty GK", [5, 4]],
] as const;
export const zones = [
  ["Dostawa", -8],
  ["Europalety", -4],
  ["Parking", 0],
  ["Ładowanie", 4],
  ["Wydanie", 8],
] as const;
// Nominal metres. Each pair is the island to the left and the clear aisle.
const sections = [
  {
    dir: -1,
    offset: 0,
    bays: 7,
    pitch: 2.75,
    cap: 2.4,
    dimensions: [
      [2.24, 2.2],
      [2.24, 2.2],
      [2.24, 2.2],
      [2.24, 2.1],
      [2.24, 2.6],
      [2.14, 3.51],
      [2.44, 2.61],
    ],
  },
  {
    dir: 1,
    offset: 7,
    bays: 6,
    pitch: 2.7,
    cap: 1.8,
    dimensions: [
      [1.84, 2.5],
      [2.34, 2.3],
      [2.34, 2],
      [2.14, 3.2],
      [2.44, 2.29],
    ],
  },
];
export const wallX = 9.37,
  crossHalf = 1.8;
export const aisles = sections.flatMap(
  ({ dimensions, offset, dir, bays, pitch, cap }) => {
    let edge =
      wallX -
      dimensions.reduce(
        (x, [island, gap]) => x + island + Math.max(3.65, gap + 1.25),
        0,
      );
    return dimensions.map(([island, base], i) => {
      const gap = Math.max(3.65, base + 1.25);
      const [id, name, types] = rows[offset + i];
      const left = edge + island,
        right = left + gap;
      edge = right;
      return {
        id,
        name,
        types,
        dir,
        left,
        right,
        gap,
        bays,
        pitch,
        cap,
        depthL: i ? island / 2 : 1.1,
        depthR: dimensions[i + 1]?.[0] ? dimensions[i + 1][0] / 2 : 1.1,
      };
    });
  },
);
export const racks = aisles.flatMap((a) =>
  [1, -1].map((side) => {
    const depth = side === 1 ? a.depthR : a.depthL,
      half = (a.bays * a.pitch) / 2;
    const x = side === 1 ? a.right + depth / 2 : a.left - depth / 2;
    const z = a.dir * (crossHalf + a.cap + half);
    const levels = a.id <= 49 ? 2 : [51, 52].includes(a.id) ? 3 : 4;
    return {
      ...a,
      x,
      z,
      side,
      depth,
      half,
      levels,
      posts: Array.from({ length: a.bays + 1 }, (_, i) => i * a.pitch - half),
    };
  }),
);
export const slots = racks
  .filter((r) => r.id > 49)
  .flatMap((r) =>
    Array.from({ length: r.bays * (r.levels - 1) }, (_, i) => {
      const b = Math.floor(i / (r.levels - 1)),
        l = 1 + (i % (r.levels - 1));
      const no = b + 1 + (r.side === 1 ? 0 : r.bays);
      const type =
        r.id === 58 && no === 4 ? 0 : r.types[(b + l) % r.types.length];
      return {
        x: r.x,
        z: r.z + r.dir * ((b + 0.5) * r.pitch - r.half),
        y: l * 1.65,
        addr: r.id + "-" + String(no).padStart(2, "0") + "-" + l,
        type,
        filled:
          l === r.levels - 1 ||
          ((b + l + r.id) % 4 !== 0 && !(b === 3 && l === 1)),
        rack: r,
      };
    }),
  );
const first = slots.find((s) => s.addr === "58-04-3")!;
export const startPose = { x: first.x - 2.45, z: first.z };
