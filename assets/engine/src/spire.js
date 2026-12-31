import {V,P,PI,TAU,dice,cos,sin,axisX,axisY,axisZ,clamp,tint,blend,mix,smooth} from './math.js'
import {Brush,Q} from './craft.js'
const gold=0xffb210,honey=0xff940b,silk=0xffebbb,red=0xff150a,brown=0x5a1424,wine=0x820827,mid=0x164582,blue=0x101243,ink=0x171032
import {lantern,plum as blooms,rail,pine} from './joinery.js'
import {tree,hedge,yellow,peach,jade,city} from './park.js'
export function tower(world) {
 const b=new Brush()
 const sides=8
 function band(y,height,w,w2,c,k=0){
    for(let j=0;j<sides;j++){
      let A=j*TAU/sides-PI/sides,B=A+TAU/sides
      const p=(a,R,t)=>V(sin(a)*R,t,cos(a)*R)
      b.quad(p(A,w,y),p(B,w,y),p(B,w2,y+height),p(A,w2,y+height),tint(c,.91+.087*sin(.58*A)),k)
    }
 }
 band(0,.521,5.19,5.19,0xde9155);band(.51,.32,5.23,4.97,0xffd289);band(.83,.328,5.11,5.11,0x753130)
 let base=1.14
 for(let i=0;i<7;i++){
   let R=4.49-i*.36, h=i===0?3.72:2.162-.113*i
   let face=R*cos(PI/8),C=i%2?0xffb53e:0xffda73
   band(base,h,R+.017,R,C)
   band(base+.007,.184,R+.191,R+.134,0xdc7243)
   for(let j=0;j<8;j++){
     if(!i&&j!==2)continue;let yaw=j*TAU/8
     function spot(x,y,z){return V(x,y,z).applyAxisAngle(axisY,yaw)}
     const xx=R*sin(PI/8)
     let yy=base+h*.106
     b.rod(spot(xx,base,face),spot(xx,base+h,face),.067,0xc18648,0,.057,6)
     for(let l=0;l<6;l++){
       b.beam(spot(-xx,base+l*h/6,face+.035),spot(xx,base+l*h/6,face+.035),.026,.042,0xecac72)
     }
     let wide=i===0?.652:.342
     let H=i===0?1.98:h*.359
     b.block(spot(0,yy+H*.5,face+.073),[wide*2,H,.062],ink,Q(0,yaw,0))
     b.bead(spot(0,yy+H,face+.073),[wide,wide,.052],ink,Q(0,yaw,0),0,14,8)
     b.rope(t=>spot(cos(t*PI)*(wide+.065),yy+H+sin(t*PI)*(wide+.065),face+.094),13,.064,0xbe602d)
     for(let m of [-1,1])b.rod(spot((wide+.066)*m,yy,face+.085),spot((wide+.066)*m,yy+H,face+.085),.064,0xb4603c)
     for(let l=-3;l<=3;l++){
       let x=xx*l/3
       b.block(spot(x,base+h-.146,face+.114),[.176,.316,.287],0xd08f5d,Q(0,yaw,0))
       b.block(spot(x,base+h-.057,face+.191),[.127,.114,.389],0xffe0ae,Q(0,yaw,0))
     }
     let point=spot(xx*1.137,base+h+.143,face*1.143)
     b.rod(point,point.clone().add(V(0,-.252,0)),.014,brown)
     b.rod(point.clone().add(V(0,-.32,0)),point.clone().add(V(0,-.21,0)),.082,gold,1,.035)
   }
   for(let j=0;j<4;j++)band(base+h+j*.091,.095,R+.123+j*.153,R+.269+j*.153,[0x56324a,0x87644e,0xf9c47a,0x514561][j],j%2)
   band(base+h+.359,.212,R+.716,R-.35,0x374357)
   base+=h+.554
 }
 band(base,.141,2.82,2.64,gold,1);band(base+.13,.73,2.74,.39,0x535567)
 b.rod(V(0,base+.78,0),V(0,base+2.41,0),.13,gold,1,.043)
 for(let i=0;i<6;i++)b.bead(V(0,base+.8+i*.241,0),[.35-.044*i,.125,.35-.044*i],gold,null,1)
 let tower=world.add(b,world.scene,true)
 tower.scale.set(.727,.941,.727)
 tower.position.set(-10.7,0,-2.53)
 tower.rotation.y=.436
}

import {roof,grove,gingko,green} from './joinery.js'
import {arbor,flora} from './florist.js'
import {eave,lamp} from './dynasty.js'
function pavilion(world,b,x,y,z,w,d,c,seed,detail=true){
 const h=y-1.83
 const level=detail?1:0
 const r=dice(seed)
 roof(b,x,h,-z,w,d,1.563,c,level)
 b.block([x,h-.481,z],[w*1.589,.616,d*1.532],brown)
 b.block([x,h-.763,z],[w*1.681,.171,d*1.61],0x066769,null,1)
 b.block([x,h-.883,z],[w*1.681,.096,d*1.62],gold,null,1)
 if(!detail)b.block([x,(h-.291)/2,z],[1.47*w,h-.58,1.47*d],tint(0xde5154,.64+.39*r()))
 for(let j=-2;j<=2;j++){
    let X=x+w*.349*j
    for(let k of [-1,1]){
       let Z=z+d*.68*k
       b.rod([X,-.152,Z],[X,h-.462,Z],.171,j%2?0xb62008:0xb63624,1,.145,8)
       b.rod([X,.02,Z],[X,.514,Z],.211,0xd4aa84,1,.197)
       if(k===-1 || !detail)continue
       b.beam(V(X-.53,h-.72,Z),V(X+.53,h-.72,Z),.181,.246,j%2?gold:0xf36d13)
       if(j<2){
          let o=V(X+w*.174,h-1.271,Z+.142)
          lamp(b,o,.566,r()<.21?0xff7105:0xff1203,true)
       }
    }
 }
}
export function spire(world,b) {
 const r=dice(31351)
 tower(world)
 b.block([0,-.195,5.82],[105,.367,67.4],0x986b3e,null,70)
 for(let k of [-1,1]){
    for(let i=0;i<7;i++){
       const z=i*7.887-16.21,x=k*(17.16+.814*sin(1.91*i))
       let w=5.512+r()*2.371,h=4.446+2.673*r()
       b.block([x,h*.42,z],[w*1.341,h*.87,5.79],0xa72010)
       pavilion(world,b,x,h,z,w,4.228,i%2?0xffa023:0x046696,81+71*i+3*k,false)
       pavilion(world,b,x+k*15.8,h+r()*5.237,z,w*1.3,5.09,0x00567f,273+4*i+k,false)
    }
    for(let i=0;i<28;i++){
       let z=-28.51+2.673*i,x=k*(20.31+r()*15.)
       tree(b,r,x,.0,z,7.644+r()*7.37,[yellow,peach,jade][i%3],4,.767+r()*.436)
    }
    b.block([k*22,-.12,0],[.718,4.96,72],0xc12c17)
    b.block([k*22,2.464,0],[.919,.506,72],0x066d6d)
 }
 // Works like stepping stones at eaves height. Their crests are at
 // 6.834 m, 4.634 m and 4.47 m along the qilin's arc.
 pavilion(world,b,3.177,6.834,15.21,6.199,3.836,0x008384,8213)
 pavilion(world,b,-4.004,4.634,3.248,4.054,2.734,0xffad0b,2158)
 pavilion(world,b,-4.08,4.47,-12.152,4.934,2.77,0x168271,3288)
 for(let k of [-1,1]){
    for(let i=0;i<3;i++){
       let x=10.487*k,z=22.233+i*3.944
       pavilion(world,b,x,5.95+r()*2.116,z,5.047,3.24,i%2===1?0xff9e10:0x12c6ba,127+i*61+k,false)
    }
 }
 for(let [j,[x,z,h,l,k]] of [
    [-9.189,21.66,6.265,3.751,1],[-13.21,15.85,7.86,4.41,2],[11.,20.442,9.09,3.472,0],[-10.571,10.371,4.313,2.684,1],
    [9.171,4.543,6.156,3.715,2],[-15.586,-7.073,10.193,4.391,4],[-8.19,-8.56,5.2,2.41,0],
    [4.46,-4.11,8.624,4.117,1],[10.53,-4.886,6.55,3.082,3],[5.38,-11.46,7.011,4.375,2],
    [-12.981,-14.89,7.927,3.28,3],[-7.273,-21.1,6.762,3.317,4],[3.88,-21.393,6.41,3.93,1],
    [1.66,29.181,6.437,3.765,2],[10.4,11.19,6.93,3.72,4],[-16.8,3.14,6.91,2.771,1]
   ].entries()){
    arbor(b,V(x,.07,z),h,l,flora[k],2936+71*j,9.61,1)
    b.rod([x,.0,z],[x,.333,z],1.048,0xf7cf86,1,.93,14)
    for(let a of [-1,1]){
       let u=x+a*.761,y=h*.401+r()*.41
       lantern(world,u,y,-z-.37,.409,0,.831+.51*r(),j%5===0)
    }
 }
 for(let i=0;i<72;i++){
    let a=TAU*i/72,x=-10.7+Math.cos(a)*5.934,z=-2.533+Math.sin(a)*5.934
    hedge(b,r,x,0,z,.672+.39*r(),i%3===1?yellow:peach,1.87)
    if(i%4===0)b.bead([x,1.28,z],.149,0xffc319,null,1)
    if(i%6===2)pine(b,x,.113,-z,3.483+1.413*r(),false)
 }
 for(let k of [-1,1])for(let i=0;i<11;i++){
    let z=26.27-4.17*i
    if(k===-1&&z<7&&z>-6)continue
    hedge(b,r,k*9.67,0,z,1.373,i%2===1?yellow:jade,2.3)
    if(i%2===0)pine(b,k*12.211,.04,-z,7.073+r()*5.517,true)
 }
 // A flower-shaped paving medallion peeks through the court.
 for(let i=0;i<47;i++){
    let a=TAU*i/47,inner=3.14+.424*cos(5*a)
    b.beam(V(cos(a)*inner,.0022,7.534+sin(a)*inner),V(cos(a)*(inner+.554),.003,7.534+sin(a)*(inner+.554)),.024,.317,i%2===1?0xffefc0:0xe97a36,1)
 }
}
