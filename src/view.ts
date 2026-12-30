import * as T from 'three'
import {scene,shelves,sky,sun} from './art'
import {racks} from './map'
import {t,items,clamp} from './sim'
import {beacon,lamp,fork,inner,body} from './truck'
export const renderer=new T.WebGLRenderer({antialias:true}),camera=new T.PerspectiveCamera(44,1,.04,90),view={mode:0,orbit:0,pitch:.6,zoom:1,light:false,flash:true,quality:'AUTO',fps:60}
document.body.prepend(renderer.domElement)
let scale=1,last='',aim=new T.Vector3(),cam=new T.Vector3()
const target=new T.Vector3(),eye=new T.Vector3()
export function render(menu:boolean,night:boolean,dt:number){
 const {mode,orbit,zoom}=view,a=t.a+orbit,f=t.a+t.d+orbit
 let ratio=innerWidth/innerHeight
 if(view.quality==='AUTO')scale=clamp(scale+(view.fps<29?-.22:view.fps>55?.07:0)*dt,.6,1.25)
 let res=view.quality==='AUTO'?Math.round(scale*10)/10:({LOW:.65,MEDIUM:1,HIGH:1.6} as Record<string,number>)[view.quality]
 let key=[innerWidth,innerHeight,res].join()
 if(key!==last){last=key;renderer.setPixelRatio(res);renderer.setSize(innerWidth,innerHeight)}
 camera.aspect=ratio;camera.fov=menu?39:mode<2?48:78*zoom;camera.setViewOffset(innerWidth,innerHeight,menu?-innerWidth*.175:0,0,innerWidth,innerHeight)
 if(menu){target.set(0,1.07,.27);eye.set(4.75,2.65,3.48);if(ratio<1.3)eye.multiplyScalar(1.45)}
 else if(mode<2){
 let d=(mode?5:7)*zoom,h=mode?.31:view.pitch
 target.set(t.x,1+t.h*.6,t.z);eye.set(-Math.sin(a+(mode?0:.73))*Math.cos(h),Math.sin(h),Math.cos(a+(mode?0:.73))*Math.cos(h)).multiplyScalar(d).add(target)
 }else{
 if(mode===2)eye.set(t.x-.65*Math.sin(t.a),1.74,t.z+.65*Math.cos(t.a))
 else fork.localToWorld(eye.set(0,.15,-.17))
 target.set(Math.sin(f),view.pitch-.65,-Math.cos(f)).add(eye)
 }
 let k=menu||mode>1||cam.distanceTo(eye)>10?1:1-Math.exp(-dt*12)
 cam.lerp(eye,k);aim.lerp(target,k);camera.position.copy(cam);camera.lookAt(aim)
 sky.intensity=night?.33:1.95;sun.intensity=night?.22:2.04;lamp.visible=view.light;beacon.visible=!view.flash||performance.now()%800<560
 inner.scale.y=1+t.h*.10
 const hidden=new Set<number>()
 racks.forEach((r,i)=>{
 let hide=false
 for(let j=0;j<20;j++){
 let x=cam.x+(aim.x-cam.x)*j/20,z=cam.z+(aim.z-cam.z)*j/20
 if(Math.abs(x-r.x)<.95&&Math.abs(z-r.z)<6.6){hide=true;break}}
 shelves[i].visible=!hide;if(hide)hidden.add(r.x+100*Math.sign(r.z))
 })
 for(let p of items)p.g.visible=p===t.load||!hidden.has(Math.round((p.x-4)/6)*6+4+100*Math.sign(p.z))||Math.abs(p.x-(Math.round((p.x-4)/6)*6+4))>.8||Math.abs(p.z)>15.4
 body.children.forEach(m=>{if(m instanceof T.Mesh&&m.position.z>.8&&m.position.y>1.55)m.visible=menu||mode!==2})
 renderer.render(scene,camera)
}
