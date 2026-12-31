import { race } from "./circuit";
import { pixels, sunset } from "./pixel";
import { staff } from "./people";
import { customers, floorState, person } from "./floor";
import { gates, storeParts } from "./store";
import { driver } from "./truck";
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
    antialias: false,
  }),
  camera = new T.PerspectiveCamera(44, 1, 0.04, 90),
  view = {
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

const target = new T.Vector3(),
  eye = new T.Vector3();
// Keep the full row. Cut a feathered window through foreground stock only.
const focus = { value: new T.Vector3() },
  facing = { value: new T.Vector3() },
  radius = { value: 0 };
const cutaway = new T.MeshPhongMaterial({
  shininess: 16,
  specular: 0x161b23,
  flatShading: true,
});
cutaway.onBeforeCompile = (shader) => {
  Object.assign(shader.uniforms, { focus, facing, radius });
  shader.vertexShader =
    "varying vec3 worldPos;\n" +
    shader.vertexShader.replace(
      "#include <project_vertex>",
      `worldPos=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
 #include <project_vertex>`,
    );
  shader.fragmentShader =
    "varying vec3 worldPos; uniform vec3 focus;uniform vec3 facing; uniform float radius;\n" +
    shader.fragmentShader.replace(
      "#include <clipping_planes_fragment>",
      `#include <clipping_planes_fragment>
 vec3 gap=worldPos-focus;
 float along=dot(gap,facing);
 float dist=length(gap-facing*along);
 if(radius>0. && along>0.35 && dist<radius && worldPos.y>.12){
 float a=smoothstep(radius*.72,radius,dist);
 if(a<fract(dot(floor(gl_FragCoord.xy),vec2(.75487766,.56984029)))+.001)discard;
 }`,
    );
};
function markRow(g: T.Group) {
  for (const child of g.children)
    if (child instanceof T.InstancedMesh) child.material = cutaway;
}
shelves.forEach(markRow);
import { batch } from "./art";
for (const w of [...walls, eastWall]) {
  batch(w);
  markRow(w);
}
export function render(menu: boolean, night: boolean, dt: number) {
  const { orbit, zoom } = view,
    a = t.a + orbit;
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
  const pixel = view.quality === "PIXEL";
  if (pixel) res = Math.min(1, Math.max(190 / innerHeight, 356 / innerWidth));
  renderer.domElement.style.imageRendering = pixel ? "pixelated" : "auto";
  renderer.domElement.style.filter = pixel
    ? "contrast(1.09) saturate(1.28)"
    : "none";
  let key = [innerWidth, innerHeight, res].join();
  if (key !== last) {
    last = key;
    renderer.setPixelRatio(res);
    renderer.setSize(innerWidth, innerHeight);
  }
  camera.aspect = ratio;
  camera.fov = menu ? 39 : race.active ? 69 : 52;
  camera.setViewOffset(
    innerWidth,
    innerHeight,
    menu ? -innerWidth * 0.175 : 0,
    0,
    innerWidth,
    innerHeight,
  );
  if (floorState.walking && !menu) {
    target.set(person.x, 1, person.z);
    eye
      .set(-Math.sin(orbit) * 6 * zoom, 6 * zoom, Math.cos(orbit) * 6 * zoom)
      .add(target);
  } else if (menu) {
    target.set(0, 1.07, 0.27);
    eye.set(4.75, 2.65, 3.48);
    if (ratio < 1.3) eye.multiplyScalar(1.45);
  } else {
    let d = (race.active ? 7.2 : 6.2 + t.h * 0.64) * zoom,
      azimuth = a - (race.active ? race.angle * 0.69 : 0),
      h = clamp(view.pitch - (race.active ? 0.2 : 0.08), 0.15, 1.15);
    target.set(t.x, 1.14 + t.h * 0.42, t.z);
    eye
      .set(
        -Math.sin(azimuth) * Math.cos(h),
        Math.sin(h),
        Math.cos(azimuth) * Math.cos(h),
      )
      .multiplyScalar(d)
      .add(target);
  }
  const current = menu ? -1 : floorState.walking ? 0 : 1;
  const snap = current !== lastMode || menu || aim.distanceTo(target) > 5;
  lastMode = current;
  // Smooth the tracking point only. Interpolating camera positions cuts through the cab.
  aim.lerp(target, snap ? 1 : 1 - Math.exp(-dt * 12));
  cam.copy(eye).sub(target).add(aim);
  roof.visible = true;
  camera.position.copy(cam);
  camera.lookAt(aim);
  sky.intensity = night ? 0.33 : 1.95;
  sun.intensity = night ? 0.22 : 2.04;
  lamp.visible = view.light;
  beacon.visible = !view.flash || performance.now() % 800 < 560;
  inner.scale.y = 1 + t.h * 0.1;

  eastWall.visible = true;
  focus.value.copy(aim);
  facing.value.subVectors(cam, aim).normalize();
  radius.value = menu
    ? 0
    : floorState.walking
      ? 1.52
      : 1.68 + Math.min(1.58, t.h * 0.32);
  for (const { g, x, z, r } of storeParts)
    g.visible = Math.hypot(x - aim.x, z - aim.z) < r + 48;
  for (const gate of gates)
    gate.frame.visible =
      Math.abs(aim.z - gate.z) > 2.8 || Math.abs(aim.x - gate.x) > 3;
  const outdoors = aim.z > 30;
  sky.intensity = night ? 0.46 : outdoors ? 2.36 : 1.85;
  sun.intensity = night ? 0.33 : outdoors ? 2.48 : 2.18;
  (scene.fog as T.FogExp2).density = outdoors ? 0.013 : 0.024;
  if (race.active) {
    scene.background = sunset;
    (scene.fog as T.FogExp2).color.set(0xca699b);
    (scene.fog as T.FogExp2).density = 0.014;
    sky.intensity = 2.3;
    sun.intensity = 2.15;
  } else {
    if (!(scene.background instanceof T.Color))
      scene.background = new T.Color();
    scene.background.set(night ? 0x192842 : 0xbad6ec);
    (scene.fog as T.FogExp2).color.set(0xd1dce4);
  }
  racks.forEach((r, i) => {
    const sign = shelves[i].getObjectByName("overhead");
    if (sign) sign.visible = true;
    const distance = Math.hypot(
      r.x - aim.x,
      Math.max(0, Math.abs(r.z - aim.z) - r.half - r.cap),
    );
    shelves[i].visible = true;
    footprints[i].visible = !menu && distance < 14;
  });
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
    stock.forEach(markRow);
    scene.add(...stock);
  }
  stock.forEach((g, i) => {
    poseStock(i, g);
    g.visible = shelves[i].visible;
  });
  for (const p of staff) p.root.visible = !menu;
  if (menu) for (const c of customers) c.model.root.visible = false;
  driver.visible = !floorState.walking;
  if (pixel) pixels(renderer, scene, camera);
  else renderer.render(scene, camera);
}
