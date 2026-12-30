import {pallet,scene} from './art'
import {slots,racks} from './map'
import {width,goods} from './products'
import {body,nose,fork,mast,inner,wheels} from './truck'
import {Vector3} from 'three'
export const keys=new Set<string>(),rad=Math.PI/180,clamp=(x:number,a:number,b:number)=>Math.max(a,Math.min(x,b))
const {sin,cos,abs,hypot}=Math
export function spawn(i:number,x:number,z:number,y=0,a=0,n=i===13?0:5){
 let p={i,x,z,y,a,n,g:pallet(i,n),w:width(i),h:.17+n*.21,kg:Math.round(goods[i][1]*(n?n/5:1)),broken:false}
 items.push(p);draw(p);return p
}
type Load={i:number,x:number,y:number,z:number,a:number,n:number,g:ReturnType<typeof pallet>,w:number,h:number,kg:number,broken:boolean}
export const items:Load[]=[]
function draw(p:Load){p.g.position.set(p.x,p.y,p.z);p.g.rotation.y=-p.a}
export const t={x:1.55,z:-6.5,a:0,d:0,v:0,h:.09,shift:0,tilt:0,battery:100,real:false,load:null as Load|null,hit:0,placed:0,distance:0,damage:0,ready:false}
export function reset(){
 items.forEach(p=>{scene.remove(p.g);p.g.children.forEach(m=>{if('dispose' in m)(m as any).dispose()})});items.length=0
 Object.assign(t,{x:1.55,z:-6.5,a:0,d:0,v:0,h:.09,shift:0,tilt:0,battery:100,load:null,hit:0,placed:0,distance:0,damage:0})
 slots.forEach((s,i)=>{if(s.filled)spawn(s.type,s.x,s.z,s.y,Math.PI/2,s.type===7||s.type===16?5:3+i%3)})
 spawn(0,-8,16);spawn(4,-8,17.6);spawn(13,-4,16);spawn(13,-4,17.6)
 sync()
}
function sync(){
 body.position.set(t.x,0,t.z);body.rotation.y=-t.a;nose.rotation.y=-t.d;mast.rotation.x=t.tilt;fork.position.set(t.shift,t.h,0);inner.position.y=t.h*.29
 if(t.load){let v=fork.localToWorld(offset.clone());Object.assign(t.load,{x:v.x,y:v.y,z:v.z,a:t.a+t.d+relative});draw(t.load)}
}
let offset=new Vector3(),relative=0
function local(p:{x:number,z:number}){
 let x=p.x-t.x,z=p.z-t.z,a=t.a+t.d
 return {side:x*cos(a)+z*sin(a)-t.shift,depth:x*sin(a)-z*cos(a)+sin(t.tilt)*t.h}
}
function aligned(p:Load){
 let {side,depth}=local(p)
 return abs(side)<(t.real?.09:.18)&&abs(sin(t.a+t.d-p.a))<(t.real?.09:.23)&&depth>.99&&depth<(t.real?1.37:1.51)&&abs(t.h-p.y-.1)<.064
}
export function at(s:{x:number,y:number,z:number}){return items.find(p=>p!==t.load&&hypot(p.x-s.x,p.z-s.z)<.47&&abs(p.y-s.y)<.06)}
function support(p:Load){
 let floor=0
 for(let s of slots)if(abs(s.x-p.x)<.45&&abs(s.z-p.z)<(2.49-p.w)/2&&s.y<=p.y+.035&&abs(cos(p.a))<.25)floor=Math.max(floor,s.y)
 for(let q of items)if(q!==p&&q.i===13&&hypot(p.x-q.x,p.z-q.z)<.19&&q.y+q.h<=p.y+.035)floor=Math.max(floor,q.y+q.h)
 return floor
}
export function drop(){
 let p=t.load;if(!p)return
 let y=support(p);if(p.y-y>.3){p.broken=true;t.damage++;p.g.rotation.z=.085}
 p.y=y;draw(p);t.load=null;t.placed++
}
function blocked(){
 let a=t.a+t.d,p=t.load
 for(let i of [-1.46,-.74,0,.32,.54]){
 let u=i<0?t.a:a,x=t.x+sin(u)*i,z=t.z-cos(u)*i,r=i===.54?.10:i===.32?.28:.54
 if(x<-17.9+r||x>13.9-r||abs(z)>18.9-r)return true
 for(let b of racks)if(abs(b.x-x)<.65+r&&abs(b.z-z)<6.31+r)return true
 for(let q of items)if(q!==p&&q.y<2.2&&abs(q.x-x)<.47+r&&abs(q.z-z)<.49+r)return true
 }
 for(let q of items){
 if(q===p)continue
 let {depth,side}=local(q)
 if(depth>.22&&depth<2.22&&abs(side)<q.w/2+.29&&t.h>q.y+.166&&t.h<q.y+q.h+.035)return true
 if(p&&p.y<q.y+q.h-.015&&p.y+p.h>q.y+.015&&abs(q.x-p.x)<.94&&abs(q.z-p.z)<(p.w+q.w)/2-.04)return true
 }
 for(let b of racks){
 if(p&&abs(p.x-b.x)<1.07&&abs(p.z-b.z)<6.3+p.w/2){
 for(let l=1;l<4;l++)if(p.y<1.65*l-.02&&p.y+p.h>1.65*l-.17)return true
 }
 for(let i=0;i<6;i++){
 let {side,depth}=local({x:b.x,z:b.z-6.25+i*2.5})
 if(depth>0&&depth<2.4&&abs(side)<.36)return true
 if(p&&abs(p.x-b.x)<1.1&&abs(p.z-b.z+6.25-i*2.5)<p.w/2+.04)return true
 }}
 return false
}
const input=(k:string)=>Number(keys.has(k))
export function step(dt:number){
 const old={...t},mass=(t.load?.kg||0)/1200,gas=input('KeyW')-input('KeyS'),lift=input('ArrowUp')-input('ArrowDown')
 let speed=(t.h>1.6||abs(t.d)>1.1?.68:3.4)/(1+mass*.45)
 t.v+=clamp(gas*speed-t.v,-dt*2,dt*2)
 if(input('Space')||!t.battery)t.v=Math.sign(t.v)*Math.max(0,abs(old.v)-dt*6)
 let steer=input('KeyD')-input('KeyA')
 t.d=input('KeyX')?t.d-clamp(t.d,-2*dt,2*dt):clamp(t.d+steer*dt*1.35,-Math.PI/2,Math.PI/2)
 // Front axle drives the joint. Rear axle rolls along chassis heading.
 const travel=t.v*dt,heading=t.a+t.d,turn=travel*sin(t.d)/1.62
 t.x+=travel*sin(heading);t.z-=travel*cos(heading);t.a+=turn
 if(!t.real&&!steer&&!input('KeyX')&&abs(t.d)>.65)t.d=clamp(t.d-turn,-Math.PI/2,Math.PI/2)
 t.shift=clamp(t.shift+dt*.3*(input('ArrowRight')-input('ArrowLeft')),-.22,.22)
 t.tilt=clamp(t.tilt+dt*.08*(input('KeyQ')-input('KeyE')),-.055,.055)
 const q=items.find(aligned);t.ready=!!q
 if(!t.load&&lift>0&&q&&t.h>=q.y+.11){
 offset=fork.worldToLocal(new Vector3(q.x,q.y,q.z));relative=q.a-heading;t.load=q
 }
 t.h=clamp(t.h+lift*dt*(input('ShiftLeft')?.17:1.05),.065,5.55)
 sync()
 if(t.load&&lift<0&&t.load.y<=support(t.load)+.012)drop()
 if(blocked()){
 const placed=t.placed
 Object.assign(t,old,{v:0,hit:old.hit+1})
 if(placed!==old.placed)t.load=null
 sync();return
 }
 t.distance+=abs(travel);wheels.forEach((w,i)=>w.rotation.x+=travel*(i%2?1:cos(t.d))/.23)
 t.battery=clamp(t.battery-dt*(abs(t.v)*.018+abs(lift)*.025)+(hypot(t.x-4,t.z-16)<1.7?dt*9:0),0,100)
}
