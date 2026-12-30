import { scene, box, group, batch } from "./art";
export const cart = group(scene, -1, 0, 0),
  spill = group(scene, 6, 0, 1);
for (let i = -1; i <= 1; i += 2) {
  for (let j = -1; j <= 1; j += 2) {
    box(
      cart,
      0x29354a,
      0.25 * i,
      0.08,
      0.36 * j,
      0.15,
      0.07,
      0.15,
      true,
    ).rotation.z = Math.PI / 2;
    box(cart, 0x9ca9bb, 0.25 * i, 0.48, 0.36 * j, 0.04, 0.86, 0.04);
  }
  for (let j = 0; j < 4; j++) {
    box(cart, 0xb6bdca, 0.25 * i, 0.43 + j * 0.14, 0, 0.03, 0.033, 0.78);
    box(cart, 0xb6bdca, 0, 0.43 + j * 0.14, 0.36 * i, 0.52, 0.033, 0.03);
  }
}
box(cart, 0x105cd2, 0, 0.92, 0.36, 0.65, 0.07, 0.07);
box(cart, 0x919fb3, 0, 0.4, 0, 0.54, 0.04, 0.8);
for (let j = 0; j < 14; j++)
  box(
    spill,
    0xcac6b9,
    Math.sin(j * 7) * 0.6,
    0.02,
    Math.cos(j * 2) * 0.5,
    0.5,
    0.036,
    0.43,
    true,
  );
batch(cart);
batch(spill);
cart.visible = spill.visible = false;
