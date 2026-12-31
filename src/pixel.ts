import * as T from "three";
// The UI stays at native resolution. Quantize the lit scene before nearest-neighbour scaling.
const target = new T.WebGLRenderTarget(1, 1, {
  minFilter: T.NearestFilter,
  magFilter: T.NearestFilter,
});
const screen = new T.Scene(),
  camera = new T.OrthographicCamera(-1, 1, 1, -1, 0, 2);
const size = new T.Vector2();
const shader = new T.ShaderMaterial({
  uniforms: { frame: { value: target.texture }, size: { value: size } },
  vertexShader:
    "varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}",
  fragmentShader: `
 uniform sampler2D frame;
 uniform vec2 size;
 varying vec2 v;
 void main(){
 vec2 d=1./size;
 vec3 c=texture2D(frame,v).rgb;
 float l=dot(c,vec3(.299,.587,.114));
 float edge=dot(max(texture2D(frame,v+vec2(d.x,0.)).rgb,texture2D(frame,v+vec2(0.,d.y)).rgb),vec3(.299,.587,.114))-l;
 c=mix(vec3(l),c,1.14);
 c=pow(max(c,vec3(0.)),vec3(.455));
 c+=vec3(.044,.018,.086)*max(0.,1.-l*4.);
 if(edge>.33)c*=vec3(.54,.51,.73);
 float checker=mod(gl_FragCoord.x+gl_FragCoord.y,2.);
 vec3 levels=vec3(19.,19.,23.);
 gl_FragColor=vec4(floor(c*levels+.32+.36*checker)/levels,1.);
 }`,
});
screen.add(new T.Mesh(new T.PlaneGeometry(2, 2), shader));
export function pixels(
  renderer: T.WebGLRenderer,
  world: T.Scene,
  eye: T.Camera,
) {
  renderer.getDrawingBufferSize(size);
  target.setSize(size.x, size.y);
  renderer.setRenderTarget(target);
  renderer.render(world, eye);
  renderer.setRenderTarget(null);
  renderer.render(screen, camera);
}
const c = document.createElement("canvas");
c.width = 384;
c.height = 216;
const g = c.getContext("2d")!;
const grad = g.createLinearGradient(0, 0, 0, 86);
grad.addColorStop(0, "#582e98");
grad.addColorStop(0.51, "#fc5683");
grad.addColorStop(1, "#ffaf62");
g.fillStyle = grad;
g.fillRect(0, 0, 384, 216);
g.fillStyle = "#fff49c";
g.beginPath();
g.arc(232, 49, 32, 0, 7);
g.fill();
g.fillStyle = "#ff745d";
for (let i = 0; i < 6; i++) g.fillRect(199, 49 + i * 5, 66, 1 + i * 0.36);
for (let x = 0; x < 384; x += 2) {
  g.fillStyle = "#ba5083";
  g.fillRect(
    x,
    Math.floor(69 + Math.sin(x * 0.06) * 7 + Math.sin(x * 0.16) * 4),
    2,
    152,
  );
  g.fillStyle = "#713978";
  g.fillRect(
    x,
    Math.floor(78 + Math.sin(x * 0.084) * 7 + Math.sin(x * 0.18) * 3),
    2,
    154,
  );
}
export const sunset = new T.CanvasTexture(c);
sunset.colorSpace = T.SRGBColorSpace;
sunset.magFilter = T.NearestFilter;
