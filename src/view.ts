import { fallen, poseStock } from "./impact";
import * as T from "three";
import {
  walls,
  footprints,
  roof,
  eastWall,
  scene,
  shelves,
  sky,
  sun,
  mergeStock,
} from "./art";
import { racks } from "./map";
import { t, items, clamp, falling } from "./sim";
import { beacon, lamp, fork, inner, body } from "./truck";
export const renderer = new T.WebGLRenderer({
    antialias: !matchMedia("(pointer:coarse)").matches,
  }),
  camera = new T.PerspectiveCamera(44, 1, 0.04, 90),
  view = {
    mode: 0,
    orbit: 0,
    pitch: 0.6,
    zoom: 1,
    light: false,
    flash: true,
    quality: "AUTO",
    fps: 60,
  };
document.body.prepend(renderer.domElement);
let lastMode = -2;
let scale = 1,
  last = "",
  aim = new T.Vector3(),
  cam = new T.Vector3();
let oldLoad = t.load,
  first = items[0],
  count = -1,
  stock: T.Group[] = [],
  placed = -1;
const iso = new T.OrthographicCamera(-1, 1, 1, -1, 0.05, 60);
const target = new T.Vector3(),
  eye = new T.Vector3();
export function render(menu: boolean, night: boolean, dt: number) {
  const { mode, orbit, zoom } = view,
    a = t.a + orbit,
    f = t.a + t.d + orbit;
  let ratio = innerWidth / innerHeight;
  if (view.quality === "AUTO")
    scale = clamp(
      scale + (view.fps < 29 ? -0.22 : view.fps > 55 ? 0.07 : 0) * dt,
      0.6,
      1.25,
    );
  let res =
    view.quality === "AUTO"
      ? Math.round(scale * 10) / 10
      : ({ LOW: 0.65, MEDIUM: 1, HIGH: 1.6 } as Record<string, number>)[
          view.quality
        ];
  let key = [innerWidth, innerHeight, res].join();
  if (key !== last) {
    last = key;
    renderer.setPixelRatio(res);
    renderer.setSize(innerWidth, innerHeight);
  }
  camera.aspect = ratio;
  camera.fov = menu ? 39 : mode < 2 ? 48 : 78 * zoom;
  camera.setViewOffset(
    innerWidth,
    innerHeight,
    menu ? -innerWidth * 0.175 : 0,
    0,
    innerWidth,
    innerHeight,
  );
  if (menu) {
    target.set(0, 1.07, 0.27);
    eye.set(4.75, 2.65, 3.48);
    if (ratio < 1.3) eye.multiplyScalar(1.45);
  } else if (mode < 2) {
    let d = mode ? 5 * zoom : 8,
      azimuth = mode ? a : a + 0.79,
      h = mode ? clamp(view.pitch - 0.29, 0.1, 1.15) : view.pitch;
    target.set(t.x, 0.98 + t.h * 0.58, t.z);
    eye
      .set(
        -Math.sin(azimuth) * Math.cos(h),
        Math.sin(h),
        Math.cos(azimuth) * Math.cos(h),
      )
      .multiplyScalar(d)
      .add(target);
  } else {
    if (mode === 2)
      eye.set(t.x - 0.65 * Math.sin(t.a), 1.74, t.z + 0.65 * Math.cos(t.a));
    else fork.localToWorld(eye.set(0, 0.15, -0.17));
    target.set(Math.sin(f), view.pitch - 0.65, -Math.cos(f)).add(eye);
  }
  const current = menu ? -1 : mode;
  const snap =
    current !== lastMode || menu || mode > 1 || aim.distanceTo(target) > 5;
  lastMode = current;
  // Smooth the tracking point only. Interpolating camera positions cuts through the cab.
  aim.lerp(target, snap ? 1 : 1 - Math.exp(-dt * 12));
  cam.copy(eye).sub(target).add(aim);
  walls.forEach(
    (wall, i) =>
      (wall.visible = mode > 1 || menu || (cam.z - aim.z) * (i ? 1 : -1) < 0),
  );
  roof.visible = menu || mode >= 2;

  camera.position.copy(cam);
  camera.lookAt(aim);
  sky.intensity = night ? 0.33 : 1.95;
  sun.intensity = night ? 0.22 : 2.04;
  lamp.visible = view.light;
  beacon.visible = !view.flash || performance.now() % 800 < 560;
  inner.scale.y = 1 + t.h * 0.1;
  const overheadView = !menu && mode === 0;
  eastWall.visible = menu || mode >= 2 || cam.x < aim.x;
  racks.forEach((r, i) => {
    const sign = shelves[i].getObjectByName("overhead");
    if (sign) sign.visible = menu || mode !== 0;
    let hide =
      overheadView &&
      Math.abs(cam.x - aim.x) > 1 &&
      (cam.x - aim.x) * (r.x - aim.x) > 0 &&
      Math.abs(r.z - aim.z) < r.half + r.cap;
    for (let j = 0; mode < 2 && j < 20; j++) {
      let x = cam.x + ((aim.x - cam.x) * j) / 20,
        z = cam.z + ((aim.z - cam.z) * j) / 20;
      if (
        Math.abs(x - r.x) < 0.95 &&
        Math.abs(z - r.z + (r.dir * r.cap) / 2) < r.half + r.cap / 2 + 0.25
      ) {
        hide = true;
        break;
      }
    }
    shelves[i].visible =
      fallen.has(r) ||
      (!hide &&
        (view.quality === "HIGH" ||
          Math.hypot(r.x - aim.x, r.z - aim.z) <
            (overheadView
              ? Math.hypot(r.half, 7 * zoom)
              : res < 0.85
                ? 14
                : 22)));
  });
  footprints.forEach((m, i) => (m.visible = !menu && !shelves[i].visible));
  if (
    t.load !== oldLoad ||
    items.length !== count ||
    items[0] !== first ||
    placed !== t.placed
  ) {
    for (let g of stock) {
      scene.remove(g);
      g.children.forEach((m) => (m as T.InstancedMesh).dispose());
    }
    oldLoad = t.load;
    first = items[0];
    count = items.length;
    placed = t.placed;
    const groups = racks.map(() => [] as T.Group[]);
    for (let p of items) {
      let i = racks.findIndex(
        (r) => Math.abs(p.x - r.x) < 0.8 && Math.abs(p.z - r.z) < r.half,
      );
      p.g.visible = i < 0 || p === t.load || falling.has(p);
      if (!p.g.visible) groups[i].push(p.g);
    }
    stock = groups.map(mergeStock);
    scene.add(...stock);
  }
  stock.forEach((g, i) => {
    poseStock(i, g);
    g.visible = shelves[i].visible;
  });
  body.children.forEach((m) => {
    if (m instanceof T.Mesh && m.position.z > 0.8 && m.position.y > 1.55)
      m.visible = menu || mode !== 2;
  });
  if (!menu && mode === 0) {
    // Keep the apparent scale independent of distance along the aisle.
    const half = Math.max(3.55, 2.8 / ratio) * zoom + t.h * 0.18;
    iso.left = -half * ratio;
    iso.right = half * ratio;
    iso.top = half;
    iso.bottom = -half;
    iso.position.copy(cam);
    iso.lookAt(aim);
    iso.updateProjectionMatrix();
    renderer.render(scene, iso);
  } else renderer.render(scene, camera);
}
