import {V,P,PI,TAU,dice,cos,sin,axisX,axisY,axisZ,clamp,tint,blend,mix,smooth} from './math.js'
import {Brush,Q} from './craft.js'
import {roof,pine,lantern} from './joinery.js'
import {tree,hedge,yellow,peach,jade} from './park.js'
const gold=0xffbb1d,red=0xfa1012,dusk=0x56132d,brass=0xcf6414,slate=0x524770,ivory=0xffe9cc
function belfry(b,x,y,z,s=1,solid=false){
 let R=2.137*s,h=4.021*s
 for(let m of [-1,1])for(let l of [-1,1]){
   const x0=x+m*R,z0=z+l*R
   b.rod(V(x0,y,z0),V(x0,y+h,z0),s*.212,0xcf1b0a,0,s*.166)
   b.rod(V(x0,y,z0),V(x0,y+s*.68,z0),.34*s,0xeeb875)
   b.rod(V(x0,y+h-.876*s,z0),V(x0,y+h,z0),.284*s,0x00b49a)
   b.block([x0,y+h-.54*s,z],[.299*s,.46*s,2.19*R],0x0568a8)
   b.block([x,y+h-.61*s,z0],[R*2.17,s*.47,s*.302],0x034286)
   b.rod([x0,y+h-.27*s,z0],[x0,y+h-.15*s,z0],.366*s,gold,1)
 }
 b.block([x,y-.12,z],[R*2.83,.63*s,2.81*R],0x96735d)
 if(solid){
    b.block([x,y+h*.5,z],[R*1.92,h,R*1.94],0xad2207)
    b.block([x,y-.931*s,z],[R*2.68,1.733*s,R*2.66],0x7c4850)
    for(let side of [-1,1]){
      for(let j=-2;j<3;j++){
        let d=j*R*.333
        for(let dir of [0,1]){
          b.block([x+(dir?d:side*.978*R),y+h*.469,z+(dir?side*.978*R:d)],dir?[.56*s,h*.698,.13*s]:[.13*s,h*.698,.56*s],0x192044)
          for(let k of [-1,1])b.block([x+(dir?d+k*.183*s:side*.99*R),y+h*.469,z+(dir?side*.99*R:d+k*.183*s)],dir?[.04*s,h*.698,.172*s]:[.172*s,h*.698,.04*s],0xfc8413)
        }
      }
      b.block([x,y+1.069*s,z+side*R],[1.97*R,.111*s,.132*s],gold)
      b.block([x+side*R,y+1.069*s,z],[.132*s,.111*s,1.97*R],gold)
    }
 }
 roof(b,x,y+h,-z,1.57*R,1.485*R,2.029*s,0xff7101)
}
function cliffs(b,r,x,y,z,R,col){
 const sc=R*.84
 // Lobes of pale layered rock, with ledges breaking away into the gorge.
 for(let i=0;i<23;i++){
   let t=TAU*i/23,a=R*(.69+.216*r())
   let X=x+a*cos(t),Z=z+a*sin(t),Y=y-(.146+.414*r())*R,base=-61,H=Y-base
   let d=R*(.152+.204*r()),surf=tint(col,.64+.461*r())
   const ph=r()*5.316
   b.sheet(18,15,(u,v)=>{
     const A=u*TAU
     const D=d*(.851+.107*cos(5*A+ph)+.072*sin(A*3+v*16+ph)+.118*cos(2*A+v*3)+.322*v+.43*v*v)
     return V(X+cos(A)*D,Y-H*v+.091*d*cos(A*6+ph+7*v),Z+sin(A)*D)
   },(u,v)=>tint(surf,.886+.113*sin(9*u+ph)+.064*sin(66*v+ph)+.031*r()),13)
   b.rock([X,Y-.43*d,Z],[d*1.136,d*.88,d*1.029],tint(surf,1.063),Q(r(),r(),r()),0,1)
   if(r()<.604)pine(b,X,Y+.044*d,-Z,d*(.854+r()))
   for(let j=0;j<12;j++){
      let w=.63+1.308*r(),p=V(X+.684*d*cos(t),Y-.037*d-r()*34,Z+.654*d*sin(t))
      b.rock(p,[w*1.186,.748*w,w],blend(0xad544b,0xffcf73,r()),Q(.27,r(),.218*r()))
      if(r()>.42)hedge(b,r,p.x,p.y+w*.24,p.z,w*.932,r()>.851?yellow:jade)
   }
 }
 b.bead([x,y-R*2.85,z],[sc*1.061,R*2.773,sc*1.145],col,Q(.038,.633,.02),0,25,13)
 b.bead([x,y-.766*R,z],[R*.899,R*.894,R*.985],0x057854,null,0,17,9)
 for(let i=0;i<21;i++){
   let t=r()*TAU,a=r()*.718
   pine(b,x+a*sc*cos(t),y+.09*R-a*a*sc*.5,-z+a*sc*sin(t),1.74+3.3*r())
 }
}
function pass(b,r){
 function pt(u,side){
   const k=smooth(.0,.291,u)
   const p=V(-11.66-15.316*u+k*(5.393*sin(5.49*u)-5.335*sin(9.324*u)),14.734*u*(u*.539+.461),-14.-u*36)
   p.x+=side*1.969;p.y-=.12
   return p
 }
 for(let i=0;i<74;i++){
   let u=i/74,v=(i+1.071)/74,A=pt(u,0),B=pt(v,0)
   let xz=Math.hypot(A.x-B.x,A.z-B.z)
   b.block(A.clone().add(V(0,-.088,0)),[4.28,.212,1.094*xz],tint(0xe79961,.78+.249*r()),null,70)
   b.block(A.clone().add(V(.0,-12.828,.0)),[4.268,25.394,1.312*xz],tint(0x995e48,.721+.224*r()))
   for(let s of [-1,1]){
     let c=pt(u,s)
     b.block(c.clone().add(V(0,.439,0)),[.493,.953,1.119*xz],tint(0xffdeb0,.777+.27*r()))
     if(i%3!==0)b.block(c.clone().add(V(0,1.017,0)),[.591,.479,1.111*xz],0xe1b487)
     if(i%4===0){
        pine(b,c.x+2.609*s,c.y-2.987,-c.z,3.781+r()*2.71)
        b.rock([c.x+2.16*s,c.y-8.83,c.z],[3.45,7.343,3.48],tint(0xcf9e69,.756+.266*r()),Q(.25,r(),.061),0,1)
        hedge(b,r,c.x+1.86*s,c.y-2.416,c.z,1.487,jade,2.399)
     }
   }
 }
}
function hang(world,r,x,y,z,S){
 const root=world.group(),b=new Brush()
 root.position.set(x,y,z);root.scale.setScalar(S)
 const tip=(u,v)=>V(.397*u*u+.062*v+ .118*sin(u*5.3),-.11-u*1.234,.401*(v-.5)+.59*u*u)
 b.hoop([0,-.083,0],.095,.021,gold,axisZ,1,11)
 b.sheet(7,18,(u,v)=>{
   let R=.079+.149*Math.sqrt(v)+.082*v**3
   return V(R*cos(u*TAU),-.139-.362*v+.042*sin(4*TAU*u)*v**4,R*sin(u*TAU))
 },(u,v)=>blend(0x60481a,gold,v),1)
 b.hoop([0,-.379,0],.217,.033,gold,axisY,1,12)
 b.rod([0,-.183,0],[0,-.571,0],.032,0x65152b)
 b.bead([0,-.598,0],.078,brass)
 for(let s of [-1,1]){
    b.sheet(12,1,(u,v)=>tip(v,s<0?u:1-u).add(V(.151*s*v,.064*sin(6*v),.531*v*s)),s<0?red:0xde0029,9)
    b.rope(u=>tip(u,0).add(V(.152*s*u,.064*sin(6*u),.531*u*s)),12,.011,gold,1,4)
 }
 world.add(b,root,true)
 let a=r()*TAU
 world.animate(t=>{
    root.rotation.set(.316*sin(3.27*t+a),.31*cos(t*2.426+a),.134+.133*cos(2.479*t+a))
 })
}

export function hill(world,b){
 const r=dice(18694)
 // Several receding ridgelines and the long drop beneath the visitor path.
 b.block([0,-47,0],[367,.076,416],0x3653b1)
 for(let p of [[-20.3,15.813,-59.814,10.1,0xffcc95],[-19.924,9.248,-41.46,8.16,0xe99b74],[-16.369,4.753,-24.19,7.67,0xcc9665],[-22,8.08,-2,8.516,0xdc9066],[-14.9,9.12,19.371,8.811,0xffbf7c],[14,-7.5,-45,12,0xd8a967]])cliffs(b,r,...p)
 belfry(b,-19.13,17.055,-59.08,1.55,true)
 belfry(b,-21,14.67,-55.18,.985,true)
 belfry(b,-17.174,11.37,-41.19,.875)
 belfry(b,-7.91,.19,-14.352,1.219); belfry(b,-7.91,5.011,-14.352,.824,true)
 b.rock([-7.48,-11.72,-14.42],[6.6,14.831,6.7],0xbf825a,Q(.039,.24,-.057),0,1)
 for(let j=0;j<23;j++){
   let a=j/23*TAU
   const x=-7.57+4.47*cos(a),z=-14.352+4.673*sin(a)
   hedge(b,r,x,-.63,z,1.72,r()>.332?jade:yellow)
   if(j%3===0)pine(b,x,-1.26,-z,2+3.153*r())
 }
 pass(b,r)
 b.block([0,-8.27,4],[4.19,16.31,55],0xa97168)
 for(let i=0;i<74;i++){
   let z=28.04-.6996*i
   b.block([0,-.145,z],[4.11,.28,.685],blend(0xbe8477,0xffdab2,r()*.852),null,70)
   const h=.681+.061*r()
   b.block([-2.122,h*.5,z],[.493,h,.686],tint(0xf6bc9c,r()*.22+.82))
   b.block([2.096,-.054,z],[.35,.361,.69],tint(0xd06950,r()*.19+.91),null,70)
   if(i%3!==1)b.block([-2.122,h+.151,z],[.548,.309,.692],0xf5d7bf)
   if(i%4===2)b.block([2.096,.101,z],[.409,.254,.693],0xd8b979)
   if(i%5===1){
     pine(b,-3.587,-3.07,-z,3.396+r()*2.397)
     b.rock([-3.097,-5.136,z],[1.823,4.077,2.276],blend(0xd05248,0xfbc58a,r()),Q(.049,r(),.086),0)
   }
 }
 b.block([-5.6,-.102,-14.511],[6.864,.141,4.786],0xd8ab78)
 // Bronze bells, red silk and clappers. Different pendulum phases in the wind.
 for(let j=0;j<7;j++){
   let z=23-6.316*j,x=-3.714
   b.rod([x,-.857,z],[x,4.91,z],.131,dusk,0,.094,8)
   b.rod([x,4.62,z],[x,4.917,z],.142,gold,1,.073)
   b.bead([x,4.98,z],.148,gold,null,1)
   if(j===6)continue
   const pt=u=>V(x,4.73-.655*sin(PI*u),z-6.316*u)
   b.rope(pt,22,.037,dusk,0,5)
   for(let k=0;k<7;k++){
      let u=(k+.5)/7,p=pt(u)
      hang(world,r,p.x,p.y,p.z,k%3===0?1.174:.597+r()*.238)
   }
 }
 for(let i=0;i<18;i++){
    let x=2.33,z=i*2.61-24.8
    b.block([x,-1.928,z],[.291,3.934,.43],0xe3ab80)
    for(let j=0;j<9;j++){
       let color=blend(0xde9562,0xf2d396,.16+.735*r())
       let N=j%2?3:2
       for(let k=0;k<N;k++){
         const d=2.61/N
         b.block([2.094,-.342-j*.482,z+(k-(N-1)*.5)*d],[.232,.457,d-.024],tint(color,.781+.341*r()))
       }
    }
    b.block([2.188,-.211,z],[.416,.176,2.602],0xd7996b)
    let h=r()*.94
    b.rock([3.04,-4.618+h,z],[1.978,2.717,1.942],tint(0xdd9165,.784+.408*r()),Q(.21,r()*.82,.12),0,1)
    if(i%4!==0)pine(b,3.42,-2.693+h*.458,-z,r()*1.825+1.21)
    hedge(b,r,2.85,-1.83+h*.596,z,1.328,i%4===0?yellow:jade,1.46)
 }
}

// Layered Shanxi hills in receding atmosphere. Saddle is low in the centre.
export function escarpment(world,b){
 let r=dice(7339)
 for(let edge of [-1,1]){
    b.beam(V(edge*2.238,.031,29.106),V(edge*2.238,-.131,52.21),.488,.681,0xde7a39)
    for(let i=0;i<22;i++){
       let z=29.15+i*.992,x=edge*2.319
       b.block([x,.354,z],[.419,.691,1.011],i%3?0xfac572:0xe57a3c)
       if(i%2)b.block([x,.809,z],[.511,.391,1.01],0xfae9a1)
       if(i%3===0){
         let xx=x+edge*1.427
         pine(b,xx,-1.314,-z,1.11+4.87*r())
         b.rock([xx,-7.026,z],[3.432,6.328,3.422],0x854e51,Q(.1,.7,0),13,1)
       }
    }
 }
 b.block([0,-9.26,39.418],[4.497,18.44,22.247],0xbb8c5a)
 for(let i=0;i<34;i++)b.block([0,-.088,28.728+i*.651],[4.116,.163,.638],tint(0xffb46e,.876+.126*r()),null,70)
 // Draw the eye from the suspended bells to the cliff-top double pavilion.
 for(let i=0;i<4;i++){
    let x=-8.021-i*.861,y=i*.263-1.173,z=-16.1+i*1.716
    b.block([x,y-4.371,z],[7.341,8.711,2.317],0xc58152)
    for(let n=0;n<7;n++)b.block([x+3.591,y-.386-n*.8,z],[.189,.041,2.124],0xdeab76)
 }
 for(let k of [-1,1]){
   let x=-7.91+2.352*k
   b.rod([x,.332,-11.661],[x,4.844,-11.661],.176,red)
   lantern(world,x,3.787,11.237,.429,-2,.884,true)
 }
}
