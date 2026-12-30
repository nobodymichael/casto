import {
  BoxGeometry,
  InstancedMesh,
  MeshLambertMaterial,
  Object3D,
  Color,
} from "three";
import { scene } from "./art";
import { goods } from "./products";
const pieces = new InstancedMesh(
  new BoxGeometry(),
  new MeshLambertMaterial(),
  64,
);
pieces.frustumCulled = false;
pieces.visible = false;
scene.add(pieces);
const tmp = new Object3D();
let age = 2,
  velocity = 0;
export function burst(
  p: { x: number; y: number; z: number; i: number },
  speed: number,
) {
  age = 0;
  velocity = Math.min(5, speed * 0.54);
  pieces.position.set(p.x, p.y + 0.02, p.z);
  for (let i = 0; i < 64; i++)
    pieces.setColorAt(i, new Color(i % 4 ? goods[p.i][2] : 0xffefcf));
  pieces.instanceColor!.needsUpdate = true;
}
export function fragments(dt: number) {
  age += dt;
  pieces.visible = age < 1.6;
  if (!pieces.visible) return;
  for (let i = 0; i < 64; i++) {
    const a = i * 2.4,
      v = velocity * (0.4 + (i % 9) / 14);
    const r = 0.33 + v * 0.45 * (1 - Math.exp(-age * 3));
    const flight = v / 4.905,
      u = age < flight ? age : age - flight;
    const y = Math.max(0, u * ((age < flight ? v : v * 0.32) - 4.905 * u));
    tmp.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
    tmp.rotation.set(y * 4, a, 0);
    tmp.scale
      .set(0.09, 0.048, 0.065)
      .multiplyScalar(Math.min(1, (1.6 - age) * 2));
    tmp.updateMatrix();
    pieces.setMatrixAt(i, tmp.matrix);
  }
  pieces.instanceMatrix.needsUpdate = true;
}
