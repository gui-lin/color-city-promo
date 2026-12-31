import {spirit as qilin} from './dancer.js'
import {Brush} from './craft.js'
import {V,PI,TAU,sin,cos} from './math.js'
import {stride,rootPose} from './action.js'
import project from '../project.json'

// The guide is a separate rig, sharing the same curve and point of contact.
// A new model should expose root, face and tail transforms and play(t).
export function spirit(world){
 if(project.guide==='qilin')return qilin(world)
 if(project.guide!=='spark')throw Error('Select spark or qilin, or implement the local guide in src/guide.js.')
 const root=world.group(),face=world.group(root),tail=world.group(root)
 const core=new Brush(-1,11)
 core.bead([0,0,0],[.376,.353,.343],0xffd330,null,11,24,16)
 core.bead([.116,.083,.263],[.174,.191,.149],0xfff79b,null,11,14,8)
 for(let j=0;j<6;j++){
  let a=j*TAU/6
  core.rope(u=>V(.257*cos(PI*u),.41*sin(PI*u)*cos(a+.46*u),.41*sin(PI*u)*sin(a+.46*u)),15,.039,j%2?0xff8415:0x02e3ca,2,6)
 }
 const plume=new Brush(-1,3)
 for(let k=-2;k<=2;k++){
   plume.rope(u=>V(-.14-u*(1.884-.183*Math.abs(k)),.196*u*k+.36*u*sin(6.81*u+.54*k),.147*k*u),32,u=>.127*(1.-.98*u),[0x0096ed,0x00f5c0,0xffda17,0xff5411,0xefa003][k+2],3,7)
 }
 world.add(core,face,true);world.add(plume,tail,true)
 root.traverse(o=>o.layers.enable(2))
 return {root,face,tail,play(t){
   let st=stride(t),{point,yaw,size}=rootPose(st)
   root.visible=t<8.452||(t>23.886&&t<27.29)
   root.position.copy(point);root.rotation.set(0,yaw,0,'YXZ');root.scale.setScalar(size)
   face.position.set(0,Math.max(.39,st.height-1.123),0)
   face.rotation.set(t*3,0,.23*sin(t*7.2))
   tail.position.copy(face.position)
   tail.rotation.set(.33*cos(t*6.57),.189*sin(5.61*t),.263*sin(3.67*t))
   root.updateMatrixWorld(true)
   return {st}
 }}
}
