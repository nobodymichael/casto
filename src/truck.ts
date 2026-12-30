import * as T from "three";
import { scene, group, box, sign, shadow } from "./art";
export const body = group(scene),
  nose = group(body),
  mast = group(nose, 0, 0, -0.52),
  fork = group(mast),
  inner = group(mast),
  wheels: T.Mesh[] = [],
  lamp = new T.SpotLight(0xfff3c7, 65, 13, 0.65, 0.6);
shadow(body, 0, 0.91, 2.5, 3.7);
shadow(nose, 0, -0.32, 1.9, 1.7);
const y = 0xffbd00,
  k = 0x202632,
  b = 0x10141b,
  steel = 0x8996a3;
box(body, k, 0, 0.37, 0.92, 1.08, 0.44, 1.95);
box(body, k, 0, 0.74, 1.6, 1.11, 0.7, 0.66);
box(body, y, 0, 1.13, 1.59, 1.13, 0.18, 0.7);
box(body, y, 0, 0.89, 1.22, 1.13, 0.58, 0.48);
sign(body, "AISLE MASTER", 0, 0.86, 1.938, 0.85, 0.18, 0, "#1c2430", "#ffc300");
for (let s of [-1, 1]) {
  sign(
    body,
    "AISLE MASTER",
    s * 0.57,
    0.91,
    1.23,
    0.43,
    0.13,
    (s * Math.PI) / 2,
    "#ffb900",
    "#181923",
  );
  box(body, 0xe63c26, s * 0.41, 0.58, 1.94, 0.18, 0.08, 0.04);
  for (let z of [0.35, 1.49]) box(body, k, s * 0.48, 1.38, z, 0.072, 1.7, 0.08);
  box(body, y, s * 0.49, 2.18, 0.92, 0.09, 0.13, 1.39);
  box(body, 0xfffee8, s * 0.42, 2.12, 0.21, 0.17, 0.1, 0.07);
  for (let p of [body, nose]) {
    let z = p === body ? 1.57 : -0.22;
    let tire = box(p, b, s * 0.48, 0.23, z, 0.46, 0.194, 0.46, true);
    tire.rotation.z = Math.PI / 2;
    wheels.push(tire);
    box(p, steel, s * 0.58, 0.23, z, 0.25, 0.02, 0.25, true).rotation.z =
      Math.PI / 2;
    box(p, k, s * 0.595, 0.23, z, 0.13, 0.02, 0.13, true).rotation.z =
      Math.PI / 2;
  }
  box(mast, k, s * 0.42, 1.34, 0, 0.11, 2.65, 0.14);
  box(inner, k, s * 0.33, 1.32, 0, 0.085, 2.54, 0.12);
  box(inner, steel, s * 0.25, 1.28, 0, 0.05, 2.52, 0.05, true);
  box(fork, k, s * 0.26, 0.33, -0.105, 0.11, 0.73, 0.08);
  box(fork, 0x414958, s * 0.26, -0.026, -0.68, 0.112, 0.052, 1.12);
  box(body, 0x184b85, s * 0.15, 1.02, 0.81, 0.21, 0.19, 0.46);
  box(body, 0x124b92, s * 0.15, 0.83, 0.62, 0.18, 0.38, 0.19);
  box(body, 0x096ace, s * 0.26, 1.42, 0.97, 0.16, 0.29, 0.2);
  box(body, 0xce8961, s * 0.26, 1.33, 0.75, 0.115, 0.12, 0.43).rotation.x =
    0.28;
}
box(body, k, 0, 2.19, 0.92, 1.04, 0.09, 1.32);
for (let z of [0.4, 0.9, 1.4]) box(body, steel, 0, 2.25, z, 0.96, 0.027, 0.05);
export const beacon = box(
  body,
  0xff8100,
  0.34,
  2.35,
  1.36,
  0.15,
  0.18,
  0.15,
  true,
);
box(body, b, 0, 1.22, 1.19, 0.56, 0.67, 0.15);
box(body, 0x066bc4, 0, 1.33, 1, 0.46, 0.54, 0.32);
box(body, 0xffda19, 0, 1.3, 1, 0.47, 0.08, 0.34);
box(body, 0xe79f72, 0, 1.76, 0.97, 0.31, 0.34, 0.31);
box(body, 0x362b2b, 0, 1.79, 1.1, 0.33, 0.24, 0.1);
box(body, 0x0865be, 0, 1.95, 0.93, 0.37, 0.13, 0.43);
box(body, k, 0, 0.89, 0.41, 0.42, 0.68, 0.23);
box(body, b, 0, 1.28, 0.5, 0.38, 0.05, 0.38, true).rotation.x = -0.5;
box(nose, y, 0, 0.49, -0.19, 0.88, 0.36, 0.56);
box(nose, k, 0, 0.59, 0, 0.56, 0.31, 0.56, true);
box(mast, k, 0, 2.62, 0, 0.92, 0.13, 0.15);
box(inner, k, 0, 2.54, 0, 0.7, 0.12, 0.12);
box(fork, k, 0, 0.32, -0.06, 1, 0.17, 0.11);
nose.add(lamp, lamp.target);
lamp.position.set(0, 1.7, -0.72);
lamp.target.position.set(0, 0, -5);
