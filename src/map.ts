export const rows = [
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
export const racks = rows.map(([id, name, types], i) => ({
  id,
  name,
  types,
  x: ((i % 5) - 3) * 6 + 4,
  z: i < 5 ? 9 : -9,
}));
export const slots = racks.flatMap((r) =>
  Array.from({ length: 20 }, (_, i) => {
    const b = Math.floor(i / 4),
      l = i % 4;
    return {
      x: r.x,
      z: r.z + (b - 2) * 2.5,
      y: l * 1.65,
      addr: r.id + "-0" + (b + 1) + "-" + l,
      type: r.id === 58 && b === 3 ? 0 : r.types[(b + l) % r.types.length],
      filled: l === 3 || ((b + l + r.id) % 4 !== 0 && !(b === 3 && l === 0)),
      rack: r,
    };
  }),
);
