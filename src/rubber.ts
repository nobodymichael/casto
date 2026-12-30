import * as T from "three";
import { scene } from "./art";
import { wheels } from "./truck";
import { t } from "./sim";
const smoke = new T.IcosahedronGeometry(1, 0),
  mark = new T.PlaneGeometry(0.18, 0.38);
const pool = Array.from({ length: 28 }, () => {
  const cloud = new T.Mesh(
    smoke,
    new T.MeshBasicMaterial({
      transparent: true,
      depthWrite: false,
      color: 0xe6e8ed,
    }),
  );
  const track = new T.Mesh(
    mark,
    new T.MeshBasicMaterial({
      transparent: true,
      depthWrite: false,
      color: 0x17181c,
    }),
  );
  track.rotation.order = "YXZ";
  track.rotation.x = -Math.PI / 2;
  scene.add(cloud, track);
  cloud.visible = track.visible = false;
  return { cloud, track, life: 100 };
});
let timer = 0,
  index = 0;
export function rubber(dt: number, menu: boolean) {
  timer -= dt;
  const drift = Math.abs(t.sideSpeed) > 0.45;
  if (dt > 0 && !menu && (drift || Math.abs(t.slip) > 1) && timer <= 0) {
    timer = drift ? 0.045 : 0.075;
    for (const i of drift ? [0, 2] : [1, 3]) {
      const p = pool[index++ % pool.length];
      p.life = 0;
      wheels[i].getWorldPosition(p.cloud.position);
      p.track.position.copy(p.cloud.position);
      p.track.position.y = 0.014;
      p.track.rotation.y =
        -t.a - (drift ? Math.atan2(t.sideSpeed, t.v * Math.cos(t.d)) : t.d);
    }
  }
  for (const p of pool) {
    p.life = menu ? 100 : p.life + dt;
    const { life, cloud, track } = p;
    track.visible = life < 7;
    cloud.visible = life < 1.2;
    if (track.visible) track.material.opacity = 0.13 * (1 - life / 7);
    if (cloud.visible) {
      cloud.position.y += dt * 0.73;
      cloud.position.x += dt * (Math.random() - 0.45);
      cloud.scale.setScalar(0.055 + life * 0.35);
      cloud.material.opacity = 0.37 * (1 - life / 1.2);
    }
  }
}
