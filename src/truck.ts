import * as T from 'three'
import {scene,group,box,sign,shadow} from './art'
export const body=group(scene),nose=group(body),mast=group(nose,0,0,-.52),fork=group(mast),inner=group(mast),wheels:T.Mesh[]=[],lamp=new T.SpotLight(0xfff3c7,65,13,.65,.6)
shadow(body,0,.91,2.5,3.7);shadow(nose,0,-.32,1.9,1.7)
const y=0xffbd00,k=0x202632,b=0x10141b,steel=0x8996a3
box(body,k,0,.37,.92,1.08,.44,1.95)
box(body,k,0,.74,1.6,1.11,.7,.66)
box(body,y,0,1.13,1.59,1.13,.18,.7)
box(body,y,0,.89,1.22,1.13,.58,.48)
sign(body,'AISLE MASTER',0,.86,1.938,.85,.18,0,'#1c2430','#ffc300')
for(let s of [-1,1]){
 sign(body,'AISLE MASTER',s*.57,.91,1.23,.43,.13,s*Math.PI/2,'#ffb900','#181923')
 box(body,0xe63c26,s*.41,.58,1.94,.18,.08,.04)
 for(let z of [.35,1.49])box(body,k,s*.48,1.38,z,.072,1.7,.08)
 box(body,y,s*.49,2.18,.92,.09,.13,1.39)
 box(body,0xfffee8,s*.42,2.12,.21,.17,.1,.07)
 for(let p of [body,nose]){
 let z=p===body?1.57:-.22
 let tire=box(p,b,s*.48,.23,z,.46,.194,.46,true);tire.rotation.z=Math.PI/2;wheels.push(tire)
 box(p,steel,s*.58,.23,z,.25,.02,.25,true).rotation.z=Math.PI/2
 box(p,k,s*.595,.23,z,.13,.02,.13,true).rotation.z=Math.PI/2
 }
 box(mast,k,s*.42,1.34,0,.11,2.65,.14)
 box(inner,k,s*.33,1.32,0,.085,2.54,.12)
 box(inner,steel,s*.25,1.28,0,.05,2.52,.05,true)
 box(fork,k,s*.26,.33,-.105,.11,.73,.08)
 box(fork,0x414958,s*.26,-.026,-.68,.112,.052,1.12)
 box(body,0x184b85,s*.15,1.02,.81,.21,.19,.46)
 box(body,0x124b92,s*.15,.83,.62,.18,.38,.19)
 box(body,0x096ace,s*.26,1.42,.97,.16,.29,.2)
 box(body,0xce8961,s*.26,1.33,.75,.115,.12,.43).rotation.x=.28
}
box(body,k,0,2.19,.92,1.04,.09,1.32)
for(let z of [.4,.9,1.4])box(body,steel,0,2.25,z,.96,.027,.05)
export const beacon=box(body,0xff8100,.34,2.35,1.36,.15,.18,.15,true)
box(body,b,0,1.22,1.19,.56,.67,.15)
box(body,0x066bc4,0,1.33,1,.46,.54,.32)
box(body,0xffda19,0,1.3,1,.47,.08,.34)
box(body,0xe79f72,0,1.76,.97,.31,.34,.31)
box(body,0x362b2b,0,1.79,1.1,.33,.24,.1)
box(body,0x0865be,0,1.95,.93,.37,.13,.43)
box(body,k,0,.89,.41,.42,.68,.23)
box(body,b,0,1.28,.5,.38,.05,.38,true).rotation.x=-.5
box(nose,y,0,.49,-.19,.88,.36,.56)
box(nose,k,0,.59,0,.56,.31,.56,true)
box(mast,k,0,2.62,0,.92,.13,.15)
box(inner,k,0,2.54,0,.7,.12,.12)
box(fork,k,0,.32,-.06,1,.17,.11)
nose.add(lamp,lamp.target);lamp.position.set(0,1.7,-.72);lamp.target.position.set(0,0,-5)
