import * as T from 'three'
import {V,PI,TAU,sin,cos,dice,mix,clamp,smooth,key,tint,blend,axisX,axisY,axisZ,pulse} from './math.js'
import {Q,Brush} from './craft.js'
import {skin,metal,fibre,silk,enamel,lining,horn,tear,velvet,scale,ember,
 black,indigo,abyss,reef,teal,moss,gem,mint,bronze,fire,gold,nectar,light,
 amber,vermilion,lacquer,rose,ivory,snow,fog,sable,newB,sortColor,spline,at,col,
 section,draw,stroke,blade,sliver,vessel,flare,mirror,cloud,facet} from './form.js'
import {stride,foot,rootPose,anchor} from './action.js'
import {dragon,lower} from './visage.js'
import {mane,train,silkStream} from './plume.js'
import {neck,torso,limb,shoe,talisman} from './armour.js'
const geometry=b=>b.geometry(true)
function joint(a,b,L1,L2,dir){
  let d=b.clone().sub(a)
  let D=Math.max(.001,d.length());d.multiplyScalar(1/D)
  // Distribute small amounts of scapula travel through the upper segments.
  let scale=Math.max(.735,Math.min(1.23,(D+.118)/(L1+L2)))
  L1*=scale;L2*=scale
  let t=clamp((D*D+L1*L1-L2*L2)/(2*D),-L1,L1)
  let rad=Math.sqrt(Math.max(.00002,L1*L1-t*t))
  if(D>L1+L2){t=D*L1/(L1+L2);rad=.031}
  return a.clone().addScaledVector(d,t).addScaledVector(V(-d.y,d.x,0).normalize(),dir*rad)
}
function pointDown(mesh,a,b){
  const v=b.clone().sub(a)
  mesh.position.copy(a)
  mesh.scale.set(1,v.length(),1)
  mesh.rotation.set(0,0,Math.atan2(v.x,-v.y))
}
function leg(world,root,front,side,G){
 let upper=world.add(front?G.fore:G.thigh,root)
 let lower=world.add(G.calf,root)
 let canon=world.add(G.mid,root)
 let ankle=world.add(G.ankle,root),footMesh=world.add(G.shoe,root)
 return st=>{
   let f=foot(st,front,side),pos=V(f.x,f.y,f.z)
   let top=anchor(st,front);top.z=f.z
   let fet=V(.021,.189,0).applyAxisAngle(axisZ,f.a).add(pos)
   let d=fet.clone().sub(top)
   let dir=Math.atan2(-d.x,-d.y)
   let bow=front?clamp((1.539-d.length())*1.524+.059,.037,1.17):-.621+.173*Math.min(1,d.length())
   if(front&&f.a<-.847)bow+=.597*smooth(-.831,-2.341,f.a)
   let radius=front?.518:.523
   let phi=clamp(dir+bow,front?-1.37:-1.42,front?1.71:1.019)
   let joint2=fet.clone().add(V(radius*sin(phi),radius*cos(phi),0))
   const elbow=joint(top,joint2,front?.613:.732,front?.57:.693,front?-1:1)
   pointDown(upper,top,elbow)
   pointDown(lower,elbow,joint2)
   pointDown(canon,joint2,fet)
   ankle.position.copy(fet)
   footMesh.position.copy(pos);footMesh.rotation.z=f.a
   return {top,elbow,joint2,fet,pos,side,front,a:f.a}
 }
}
export function spirit(world){
 let root=world.group(),spine=world.group(root),face=world.group(root)
 const head=world.add(dragon(),face,true)
 const beard=world.add(mane(),face,true)
 let jaw=world.add(lower(),face,true)
 let trunk=world.add(torso(),spine,true),scarf=world.add(silkStream(),root,true)
 let collar=world.add(neck(),root,true),drop=world.add(talisman(),root,true)
 let tail=world.add(train(),spine,true)
 let ankle=newB()
 ankle.bead([0,0,0],[.128,.104,.115],0x072032,null,skin,17,13)
 const G={fore:geometry(limb(0,false)),thigh:geometry(limb(0,true)),calf:geometry(limb(1,true)),mid:geometry(limb(2,false)),ankle:geometry(ankle),shoe:geometry(shoe())}
 const legs=[]
 for(let front of [true,false])for(let side of [-1,1])legs.push(leg(world,root,front,side,G))
 root.traverse(o=>o.layers.enable(2))
 function play(t){
   const st=stride(t),{height,lean,u,lift,beat}=st
   let {point,yaw,size}=rootPose(st); root.scale.setScalar(size); root.visible=t<8.452||t>23.886&&t<27.29
   root.position.copy(point);root.rotation.y=yaw
   spine.position.set(0,height,0)
   spine.rotation.set(.017*cos(beat),.033*sin(beat),lean)
   spine.scale.x=.979+.033*lift
   const shoulder=anchor(st,true)
   let high=smooth(.042,.591,u)*(1.-smooth(.591,.896,u))
   let pitch=-.133+.037*cos(beat-.357)+.096*lean+.053*smooth(.04,.285,u)*(1.-smooth(.26,.547,u))
   let chin=shoulder.clone().add(V(.483+.314*high-.094*lean,1.068-.245*high-.065*Math.cos(beat+.43),.0))
   face.position.copy(chin)
   face.scale.setScalar(.916)
   face.rotation.set(.033*sin(t*4.181),-.222*cos(yaw)+.116*sin(t*4.882),pitch,'YXZ')
   let maneWind=.067*cos(beat-1.349)+lean*.224
   beard.rotation.z=-pitch*.431+maneWind-.039
   beard.rotation.y=.038*cos(t*5.551)
   jaw.rotation.z=-.02-.014*sin(beat+.121)-.139*pulse(t,.418,.153)-.064*pulse(t,2.479,.153)
   let low=shoulder.clone().add(V(-.137,-.134,0)),hi=chin.clone().add(V(-.096,-.042,0)),v=hi.clone().sub(low)
   collar.position.copy(low);collar.rotation.z=Math.atan2(-v.x,v.y);collar.scale.set(1,v.length(),1)
   drop.position.copy(V(.588,.30*collar.scale.y,0).applyAxisAngle(axisZ,collar.rotation.z).add(low))
   drop.rotation.z=collar.rotation.z+.031-.173*sin(beat-.981)
   drop.rotation.x=.161*cos(beat-.219)
   tail.position.set(-1.136,.283,0)
   tail.rotation.z=-.141-.327*lean-.186*cos(beat-1.017)
   tail.rotation.y=.219*sin(t*3.424-.593)
   tail.scale.set(1.041,.937+.081*sin(beat),.931)
   scarf.position.copy(V(.0,.394*collar.scale.y,0).applyAxisAngle(axisZ,collar.rotation.z).add(low))
   scarf.rotation.z=-.006+.454*lean-.091*cos(beat-.978)
   scarf.rotation.y=.062*sin(3.587*t)
   let points=legs.map(l=>l(st))
   root.updateMatrixWorld(true)
   return {st,chin,shoulder,points}
 }
 return {play,root,face,spine,tail,beard}
}
