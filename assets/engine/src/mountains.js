import * as T from 'three'
import {V,P,PI,TAU,cos,sin,dice,smooth,key,clamp,blend,tint,mix} from './math.js'
import {Brush,Q} from './craft.js'
import {pine,roof,lantern} from './joinery.js'
import {arbor,flora,puff} from './florist.js'
import {lamp} from './dynasty.js'
function crag(b,center,rx,rz,h,seed,fog,light){
 const r=dice(seed),k=r()*TAU,g=r()*.3,side=Math.sign(center.x),needle=r()>.56
 const dark=fog?0x1550ab:light?0x5b365a:0x092a6c
 const cap=fog?0x7094dd:light?0xffd88b:0x04b4a7
 const shape=(u,v)=>{
    const a=u*TAU,sp=cos(a),sn=sin(a)
    let q=1+.168*cos(3*a+k)+.147*sin(5*a-4*k)+.047*cos(8*a+2*k-.837*v)
    q+=.039*sin(a*19+.773*k+v*2.83)+.077*cos(a*11.3+2.694*v)+.017*cos(37.13*a-9.*v)
    q*=.859+.091*sin(v*14.+k+.57*sin(3*a))+.027*sin(52*v+.768*cos(11*a))
    let t=Math.pow(clamp(1.-v**(needle?2.318:1.19)),.309+g*.924)
    q*=t*(1.143-.278*v)
    const y=center.y+v*h*(1.+.145*t*(.58*cos(5*a+k)+.41*sin(11*a+k))+.016*cos(22*a+v)*t)
    let x=center.x+rx*(sp*q+side*g*v)
    const z=center.z+rz*(q*sn+.11*sp*v+.17*v*sin(k))
    const room=fog?24:8.899
    if(side*x<room+7.84)x=side*(room+7.84*Math.exp((side*x-room-7.84)/7.84))
    return V(x,y,z)
 }
 const color=(u,v)=>blend(dark,cap,clamp(.071+.79*v+.115*sin(7*u*TAU+v*5)+.112*cos(11*u*TAU-3*v)))
 b.sheet(fog?17:38,fog?36:64,shape,color,fog?25:13)
 if(fog)return
 for(let j=0;j<62;j++){
    const u=r(),v=.457+.543*Math.pow(r(),.71)
    const p=shape(u,v),size=(.046+r()*.103)*rx
    const c=blend(0x043034,light?0xf1c006:0x77b407,r()**1.728)
    b.rock(p,[1.626*size,size*.795,size*1.246],c,Q(.27*r(),r()*2.23,.338*r()-.11),24,1)
    for(let n=0;n<4;n++){
       const a=n*1.667,bias=size*.817
       b.rock(p.clone().add(V(Math.cos(a)*bias,size*.48,Math.sin(a)*bias)),[.891*size,.521*size,.617*size],tint(c,.786+r()*.44),Q(.4*r(),r(),.24),5)
    }
    if(j%5===0){
        let z=TAU*r(),h=(1.87+1.395*r())*size
        const pos=t=>p.clone().add(V(t*.167*h,t*h,h*.082*sin(3.12*t)))
        b.rod(p,pos(.92),h*.06,0x541b25,6,.018,5)
        for(let t=0;t<6;t++){
           let a=z+t*2.399963,pt=pos(.36+t*.119),r0=(.28-.034*t)*h
           let q=pt.clone().add(V(r0*cos(a),.176*h,r0*sin(a)))
           b.rod(pt,q,.022*h,0x332538,6,.012*h,4)
           b.rock(q,[h*.271,h*.079,h*.157],tint(0x005643,.67+.107*t),Q(.112,a,.071),24,1)
        }
    }
 }
}
export function mountains(world,b){
 const r=dice(634021)
 for(let side of [-1,1]){
    for(let j=0;j<17;j++){
       let z=138+10.369*j+r()*5,x=side*(24.72+r()*15.)
       let h=16.521+19.631*r()-6.983*cos(z*.058)
       if(z<195)h-=10.01
       if(j%2===1)crag(b,P(x+side*27.742,-13,z),26.151,18.037,h+r()*28.437+30,53415+731*j+side*17,true,false)
       crag(b,P(x,-23.432,z),12.745+r()*10,11.551+r()*6.41,h+19.319,98389+j*129+side*57,false,j%3===0)
    }
 }
 for(let [j,[x,y,z,w,d,c]] of [[18,10,184,8.161,9,0],[21,18,209,12.116,7,1],[-21,23,224,11,15,1],
     [19,24,249,8.616,13,0],[12,14,235,7.26,10,0],[-23,20,277,8.561,10,0]].entries()){
    crag(b,P(x,-15,z),w,d,15+y,72399+471*j,false,c)
 }
}
// A narrow ridge behind the pagoda takes the stone path over open space.
export function ridge(world,b){
 let r=dice(6326)
 for(let i=0;i<11;i++){
   let s=162.82+.786*i
   b.block(P(0,-.097,s),[4.863,.179,.775],tint(0xe1ac72,.916+r()*.121),null,70)
   for(let j of [-1,1]){
      b.block(P(j*2.312,.294,s),[.388,.7,.777],0xffd990)
      if(i%3!==0)b.block(P(j*2.312,.864,s),[.506,.44,.776],0xedb567)
      let x=j*(4.223+1.991*r())
      b.rock(P(x,-5.84,s),[4.07,5.917,2.56],0x7b4561,Q(.168,r(),.231),13,1)
      if(i%3===1)pine(b,x,-.3,s,2.039+2.814*r(),false)
   }
 }
 for(let i=0;i<3;i++){
    let s=170.59+9.677*i
    for(let sign of [-1,1]){
       let x=sign*4.078
       b.rod(P(x,-.48,s),P(x,5.77,s),.135,0xa40e0d)
       b.rod(P(x,5.76,s),P(x,6.081,s),.173,0xffa604,1,.055,8)
       let f=u=>P(x-sign*u*4.078,6.019-.613*sin(PI*.5*u),s-.463*u)
       // Hand-tied festival pennants on each side. The flight line stays clear.
       b.rope(f,16,.026,0x9b3f13,6,4)
       for(let n=0;n<10;n++){
          const u=(n+.1)/10,g=f(u),a=.671+.793*r()
          if(n===0)lamp(b,g.clone().add(V(0,-.535,.0)),.86,0xe41408,true)
          if(n<2||(i===0&&n>4))continue
          b.sheet(6,2,(v,t)=>g.clone().add(V(.147*(v-.5)+t*.28*sin(u*4),-.82*t*a,.136*v+.873*t*t)),n===6?0xffb204:0xff190b,54)
       }
    }
 }
}
