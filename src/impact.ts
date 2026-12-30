import { racks } from "./map";
import { shelves } from "./art";
import { Group } from "three";
export type Rack = (typeof racks)[number];
export const fallen = new Map<Rack, { angle: number; omega: number }>();
export function topple(r: Rack, energy: number) {
  if (fallen.has(r) || energy < 2.8) return false;
  fallen.set(r, { angle: 0, omega: Math.min(1.65, 0.42 + energy * 0.14) });
  return true;
}
export function advanceFalls(dt: number) {
  for (const f of fallen.values()) {
    if (f.angle >= Math.PI / 2) continue;
    f.omega += dt * 2.6 * Math.sin(f.angle);
    f.angle = Math.min(Math.PI / 2, f.angle + dt * f.omega);
  }
}
export function poseStock(i: number, stock: Group) {
  const r = racks[i],
    s = shelves[i],
    angle = fallen.get(r)?.angle || 0;
  // Pivot at the aisle-side foot. Buckling limits the debris to the aisle.
  const pivot = r.x - (r.side * r.depth) / 2;
  s.rotation.z = r.side * angle;
  s.position.x = pivot + Math.cos(angle) * (r.x - pivot);
  s.position.y = (Math.sin(angle) * r.depth) / 2;
  s.scale.y =
    1 -
    (1 - (r.gap * 0.83) / (r.levels === 3 ? 4.5 : 6)) * Math.sin(angle) ** 2;
  s.updateMatrix();
  stock.matrixAutoUpdate = false;
  stock.matrix.copy(s.matrix).multiply(origin.makeTranslation(-r.x, 0, -r.z));
  stock.matrixWorldNeedsUpdate = true;
}
import { Matrix4 } from "three";
const origin = new Matrix4();
