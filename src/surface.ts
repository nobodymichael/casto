import * as T from "three";
// World-space concrete pores, slab variation and broad reflections of the hall lights.
export function concrete(mesh: T.Mesh) {
  const material = new T.MeshPhongMaterial({
    color: 0x9b9b9b,
    shininess: 27,
    specular: 0x454954,
  });
  mesh.material = material;
  material.onBeforeCompile = (shader) => {
    shader.vertexShader =
      "varying vec3 floorPoint;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
 floorPoint=(modelMatrix*vec4(position,1.)).xyz;`,
      );
    shader.fragmentShader =
      `varying vec3 floorPoint;
 float grain(vec2 p){
 vec3 v=fract(p.xyx*vec3(.1031,.103,.0973));
 v+=dot(v,v.yzx+33.33);
 return fract((v.x+v.y)*v.z);
 }
 ` +
      shader.fragmentShader
        .replace(
          "#include <color_fragment>",
          `#include <color_fragment>
 vec2 pos=floorPoint.xz;
 vec2 panel=fract(pos*.25);
 vec2 seam=min(panel,1.-panel);
 float line=smoothstep(.001,.005,min(seam.x,seam.y));
 float grit=grain(floor(pos*86.));
 float slab=grain(floor(pos*.25));
 diffuseColor.rgb*= (.91+.11*slab+.095*grit)*mix(.74,1.,line);
 `,
        )
        .replace(
          "#include <opaque_fragment>",
          `
 vec3 ray=reflect(-normalize(vViewPosition),normal);
 vec3 lightDir=inverseTransformDirection(ray,viewMatrix);
 vec2 ceiling=floorPoint.xz+lightDir.xz*8.3/max(.2,lightDir.y);
 float ribbon=abs(fract(ceiling.y*.25)-.5);
 float glow=1.-smoothstep(.0,.24,ribbon);
 outgoingLight+=diffuseColor.rgb*(glow*.19+.06)*min(1.,length(outgoingLight)*2.);
 #include <opaque_fragment>`,
        );
  };
}
