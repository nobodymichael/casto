import assert from "node:assert/strict";
import { aisles, racks, slots, startPose, wallX } from "./src/map.ts";
assert.deepEqual(
  aisles.map((a) => a.id),
  [45, 47, 49, 51, 53, 55, 57, 52, 54, 56, 58, 60],
);
assert.deepEqual(
  aisles.map((a) => Math.round((a.right - a.left) * 100)),
  [365, 365, 365, 365, 385, 476, 386, 375, 365, 365, 445, 365],
);
assert.equal(new Set(slots.map((s) => s.addr)).size, slots.length);
for (const a of aisles) {
  const [right, left] = racks.filter((r) => r.id === a.id);
  assert.ok(Math.abs(right.x - right.depth / 2 - a.right) < 1e-6);
  assert.ok(Math.abs(left.x + left.depth / 2 - a.left) < 1e-6);
  if ([57, 60].includes(a.id)) assert.ok(Math.abs(a.right - wallX) < 1e-6);
  for (const s of slots.filter((s) => s.rack.id === a.id))
    assert.ok(Math.sign(s.z) === a.dir);
}
assert.equal(startPose.z, slots.find((s) => s.addr === "58-04-3").z);
console.log(aisles.length, "alejek,", slots.length, "adresów");

assert(slots.every((s) => s.y > 0 && s.rack.id > 49));
assert(racks.filter((r) => r.id <= 49).every((r) => r.levels === 2));
