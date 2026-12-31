import { race } from "./circuit";
import * as T from "three";
import { scene } from "./art";
import { wheels } from "./truck";
import { t } from "./sim";
const smoke = new T.IcosahedronGeometry(1, 0),
  mark = new T.PlaneGeometry(0.18, 0.38);
const pool = Array.from({ length: 84 }, () => {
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
// Connect actual tyre positions, even at low frame rates.
const streaks = new T.InstancedMesh(
  new T.PlaneGeometry(0.245, 1),
  new T.MeshBasicMaterial({ color: 0x1d192f }),
  1200,
);
streaks.frustumCulled = false;
streaks.count = 0;
scene.add(streaks);
const previous = [new T.Vector3(), new T.Vector3()],
  segment = new T.Object3D();
let drawing = false,
  cursor = 0;
function drawTracks() {
  for (let i = 0; i < 2; i++) {
    const p = previous[i],
      q = wheels[i * 2].getWorldPosition(new T.Vector3());
    const dx = q.x - p.x,
      dz = q.z - p.z,
      len = Math.hypot(dx, dz);
    if (drawing && len < 6) {
      if (len < 0.08) continue;
      segment.position.set((p.x + q.x) / 2, 0.022, (p.z + q.z) / 2);
      segment.rotation.set(-Math.PI / 2, Math.atan2(dx, dz), 0, "YXZ");
      segment.scale.y = len + 0.06;
      segment.updateMatrix();
      streaks.setMatrixAt(cursor++ % 1200, segment.matrix);
      streaks.count = Math.min(1200, cursor);
      streaks.instanceMatrix.needsUpdate = true;
    }
    p.copy(q);
  }
  drawing = true;
}
let timer = 0,
  index = 0;
export function rubber(dt: number, menu: boolean) {
  timer -= dt;
  const drift = Math.abs(t.sideSpeed) > 0.45;
  if (!race.active || menu) {
    cursor = streaks.count = 0;
    drawing = false;
  } else if (!drift) drawing = false;
  else if (dt > 0) drawTracks();
  if (dt > 0 && !menu && (drift || Math.abs(t.slip) > 1) && timer <= 0) {
    timer = drift ? 0.028 : 0.075;
    for (const i of drift ? [0, 2] : [1, 3]) {
      const p = pool[index++ % pool.length];
      p.life = 0;
      wheels[i].getWorldPosition(p.cloud.position);
      p.track.position.copy(p.cloud.position);
      p.track.position.y = 0.014;
      p.track.scale.y = race.active
        ? Math.max(1, (Math.abs(t.v) * Math.max(dt, 0.03)) / 0.34)
        : 1;
      p.track.rotation.y = race.active
        ? race.angle - t.a
        : -t.a - (drift ? Math.atan2(t.sideSpeed, t.v * Math.cos(t.d)) : t.d);
    }
  }
  for (const p of pool) {
    p.life = menu ? 100 : p.life + dt;
    const { life, cloud, track } = p;
    track.visible = !race.active && life < 7;
    cloud.visible = life < 1.55;
    if (track.visible)
      track.material.opacity = (race.active ? 0.64 : 0.13) * (1 - life / 7);
    if (cloud.visible) {
      cloud.position.y += dt * 0.73;
      cloud.position.x += dt * (Math.random() - 0.45);
      cloud.scale.setScalar(
        race.active ? 0.16 + life * 0.59 : 0.055 + life * 0.35,
      );
      cloud.material.opacity = (race.active ? 0.54 : 0.37) * (1 - life / 1.55);
    }
  }
}
