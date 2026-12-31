import * as T from 'three'
import {V,P,PI,TAU,sin,cos,clamp,smooth,blend,tint,mix,dice,axisY} from './math.js'
import {Brush,Q} from './craft.js'
import {lane,red,brick,pine,straw,silk,wood,gold,ink,jade} from './dynasty.js'
export const home=P(lane(15.05),2.88,15.05)
const wave=v=>(.49+.51*Math.pow(Math.max(0,sin(v*PI)),.616))
export function globe(body,height=1.232,rad=.844){
 const shape=(u,j,o=0)=>{
    let a=u*TAU,y=(j-.5)*height
    let rib=sin(u*PI*22)**2
    let r=rad*wave(j)*(.989+.015*pow(rib,.51))+o
    return V(r*sin(a),y,r*cos(a))
 }
 function pow(x,y){return Math.pow(x,y)}
 body.sheet(34,176,(x,y)=>shape(x,y),0xee1708,3)
 for(let k=0;k<22;k++)body.rope(j=>shape(k/22,j,.002),19,.0031,0x9d1120,4,3)
 const point=(a,y)=>shape(a,y,.012)
 for(let v of [0,1]){
   let s=v*2-1,y=s*.5*height
   body.rod([0,y,0],[0,y+.127*s,0],rad*.576,0x8d1828,1,rad*.534,48)
   for(let [th,h,r,c] of [[.026,.008,.592,gold],[.007,.048,.558,straw],[.018,.102,.553,gold],[.021,.133,.49,0x9b2511]]){
     body.hoop(V(0,y+s*h,0),rad*r,th,c,axisY,4,78)
   }
   for(let [j,th] of [[.031,.019],[.059,.006],[.116,.012]])body.rope(i=>point(i,v===0?j:1.-j),120,th,0xffc22f,4,5)
   for(let k=0;k<44;k++){
      let p=j=>point((k+j)/44,v===0?.095+.022*cos(TAU*j):.904-.022*cos(TAU*j))
      body.rope(p,5,.008,straw,4,4)
   }
 }
 // Meandering gold clouds, painted onto the round lamp in cylindrical coordinates.
 const swirl=(a,y,r,d)=>{
   let curve=t=>{
     const theta=t*TAU*1.36-1.19
     let w=.009+r*(1.-t)
     return point(a+cos(theta)*w*.261*d,y+sin(theta)*w)
   }
   body.rope(curve,29,t=>.003+.012*(1-t),0xffcc5a,16,5)
 }
 for(let i=0;i<6;i++){
    const at=i/6+.043
    swirl(at+.023,.318,.087,1);swirl(at-.003,.351,.134,-1)
    swirl(at+.054,.376,.073,-1)
    swirl(at-.061,.68,.097,1);swirl(at-.016,.648,.097,-1)
    body.rope(q=>point(at-.049+q*.127,.282+.024*sin(q*TAU)-.04*q),26,q=>.002+.008*sin(PI*q),0xffd974,4,4)
 }
 for(let i=0;i<6;i++){
    let x=i/6-.019
    for(let j=0;j<5;j++){
       const z=TAU*j/5+.42
       const petal=(a,b)=>{
         const rad=.019+a*.146
         let d=rad*cos(z)+.061*sin(PI*a)**.61*(2*b-1)*sin(z)
         let e=rad*sin(z)-.061*sin(PI*a)**.61*(2*b-1)*cos(z)
         return shape(x+d*.24,.503+e*.96,.018)
       }
       body.sheet(4,9,petal,(a,b)=>blend(0xff8520,0xffe98b,.14+.79*a),16)
    }
    body.bead(shape(x,.502,.027),.039,0xffd25e,null,4)
 }
 const f=V(0,-height/2,0)
 body.rod(f,f.clone().add(V(0,-.266,0)),.047,gold,4)
 body.bead(f.clone().add(V(0,-.241,0)),.084,0x008682,null,1,16,10)
 body.bead(f.clone().add(V(0,-.327,0)),.071,straw,null,1,16,10)
 const r=dice(719)
 for(let i=0;i<54;i++){
    let d=TAU*i/54,k=.42+r()*.13
    body.rope(t=>f.clone().add(V(.117*cos(d)*(.45+.74*t)+.127*t*t,-.34-t*k,.124*sin(d)*(.47+.61*t))),6,u=>.0118*(1-u*.69),[red,0xff5802,0xfcb404,brick][i%4],4,4)
 }
 body.rod([0,height/2,0],[0,height/2+.389,0],.016,0xd65d08,4)
 body.bead([0,height/2+.22,0],.073,0x008776,null,4)
}
export function heroLamp(world){
 let city=world.region(-44,30)
 const p=u=>home.clone().add(V(7.*u,1.002+2.57*u*u,.93*u))
 let wire=new Brush(4,11)
 wire.rope(t=>p(t*2-1),53,.021,ink,11)
 world.add(wire,city)
 const lamp=new Brush(-4)
 globe(lamp)
 const hinge=world.group(city)
 const silkLamp=world.add(lamp,hinge,true)
 hinge.position.copy(p(0));silkLamp.position.y=-1.002
 world.animate((t,s)=>{
   hinge.rotation.z=.061*sin(t*2.16+.28)-.219*smooth( .753,1.122,t)
   hinge.rotation.x=.04*cos(t*1.72+.76)
   hinge.rotation.y=.23*sin(t*1.68)-.028
   hinge.scale.setScalar(1+.069*smooth(.573,.805,t)-.043*smooth(.794,.89,t))
 })
 return hinge
}
