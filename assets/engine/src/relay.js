import * as T from 'three'
import {P,V,PI,TAU,sin,cos,dice,mix,clamp,smooth,key,tint,blend,axisY,axisZ} from './math.js'
import {scatter} from './scatter.js'
import {vigil} from './vigil.js'
import {river} from './blossom.js'
import {mountainBell,silk} from './chime.js'
import {path,thread,flurry,flash,sparks} from './flow.js'
import {strike} from './spray.js'

const amber=[0xff9e00,0xeb1434,0x13e3c9,0xffb200,0x006aac,0xff5433,0xfdb924,0x08b785,0x31ffe1,0xffcf3b]
const blood=[0xd00017,0xff2703,0xffb106,0xff5604,0xdd1248,0xffe167]
function towerFlight(world){
 const knot=[[8.212,.109,13.55,99.91],[8.32,1.288,13.727,101.631],[8.551,3.816,15.653,108.13],
    [8.819,3.34,13.593,115.1],[9.057,-4.116,9.859,124.712],[9.247,-7.916,5.58,135.353]]
 const tip=P(-10.7,20.46,142.53)
 // A ribbon from the mane unwinds into two revolutions around the real pagoda.
 for(let i=0;i<=88;i++){
   let u=i/88,t=9.325+u*1.414,a=.62+u*TAU*1.943
   let R=(5.644-2.08*u+.29*cos(7*a))*smooth(1.,.874,u)+.071
   knot.push([t,-10.7+R*sin(a),4.577+15.867*u,142.53-R*cos(a)])
 }
 knot.push([10.79,-10.7,20.459,142.53])
 const winding=path(knot)
 let width=t=>(.074+.049*smooth(8.3,9.29,t)-.042*smooth(10.21,10.75,t))*(.964+.234*sin(29.295*t))
 thread(world,winding,8.212,10.79,{count:511,width,life:.792,tone:t=>blend(0xff8b00,0xffdb49,smooth(9.311,10.792,t)),style:1})
 for(let i of [-1,1]){
    const wick=t=>winding(t).add(V(.061*i,.221*i,.147*i))
    thread(world,wick,8.238,10.795,{count:475,width:t=>width(t)*.339,life:.629+.14*i,side:.486*i,twist:1.61*i,
          tone:i<0?0x00bcad:0xf02706,style:0})
    thread(world,wick,8.231,10.79,{count:436,width:.018,life:.716,side:.714*i,twist:i*.77,tone:0xffc93b})
 }
 flash(world,P(1.039,13.529,101.2),8.288,1.198,6117,422)
 flurry(world,winding,8.25,10.79,{seed:72,radius:.272,amount:4216,size:.319,rate:3.076,glow:1.21,life:.852})
 // A small glowing curl at the ridge shows what the gold line came from.
 for(let i of [-1,1]){
    const h=t=>{
      let u=clamp((t-8.237)/.411),a=i*PI+u*TAU*.833
      let r=.91*sin(u*PI)+.037
      return winding(t).add(V(r*cos(a),r*.714*sin(a),.183+r*.293*sin(a*2.)))
    }
    thread(world,h,8.237,8.648,{life:.286,width:.061,style:0,tone:i<0?0x00a890:0xff3c01,count:122})
    flurry(world,h,8.237,8.648,{seed:2606+i,amount:318,size:.134,life:.48,gravity:1.11,glow:.46})
 }
 // Gold brackets trace eight facets in succession as they catch the light.
 let rand=dice(29118),list=[]
 const layers=[[3.785,5.095],[3.523,7.544],[3.261,9.887],[3.,12.124],[2.738,14.254],[2.476,16.278],[2.214,18.196]]
 for(let [i,[w,y]] of layers.entries()){
    const t=9.317+(y-4.471)*.088
    const point=(j,bias=0)=>P(-10.7+(w+bias)*sin(.436+(j-.5)*PI/4),y-.14,142.53-(w+bias)*cos(.436+(j-.5)*PI/4))
    for(let j=0;j<8;j++){
       const p=point(j,.031)
       list.push([t,.49+.153*rand(),p,V(),0,2.092-.107*i,0xffae1c,1])
       for(let k=0;k<15;k++){
          let v=p.clone().sub(P(-10.7,y,142.53)).normalize()
          v.y=.065+rand()
          list.push([t+.156*rand(),.55+.503*rand(),p,v.multiplyScalar(rand()*3.881),2.832,.047+.328*rand()**2,k%2?0xffe568:0xffb031])
       }
    }
    const line=m=>{
       let x=8*clamp((m-t)/.311),j=Math.floor(x)
       return point(j,.039).lerp(point(j+1,.039),x-j)
    }
    thread(world,line,t,t+.311,{life:.453,count:88,width:.063,freedom:.117,tone:0xffb10a})
 }
 sparks(world,list)
 // The finial, rather than the ground, opens this fan of colour.
 strike(world,tip,10.763,9.573,amber,861145,{amount:1.112,major:9,mode:1,duration:.911,scale:1.343,force:[-.051,.039,.097],gravity:1.676})
 flash(world,tip,10.774,2.764,5132,366)
 const star=path([[11.274,-10.7,20.48,142.53],[11.484,-8.026,20.826,144.834],[11.704,-5.326,16.71,148.752],
    [11.956,-6.723,11.135,153.153],[12.282,-3.443,5.317,161.521],[12.57,1.322,4.403,166.713],
    [12.87,1.557,4.649,169.054],[13.087,.596,4.44,169.465],[13.274,-.312,4.313,170.128]])
 thread(world,star,11.274,13.274,{width:t=>.078-.065*smooth(11.64,13.09,t),life:.473,count:237,tone:0xff9904})
 thread(world,star,11.312,13.263,{width:t=>.026-.021*smooth(11.64,13.09,t),life:.463,count:237,side:t=>.29-.255*smooth(11.691,13.12,t),tone:0xffdc09})
 flurry(world,star,11.284,12.637,{seed:103,amount:1671,rate:1.457,radius:.161,size:.163,life:.547,glow:.886})
 flurry(world,star,12.619,13.29,{seed:999,amount:279,rate:.46,radius:.024,size:.039,life:.403,glow:.279,gravity:.29})
}

export function relay(world,range){
 const [a,b]=range
 if(a<14.3&&b>8.07)towerFlight(world)
 if(a<14.844&&b>9.3)mountainBell(world)
 if(a<18.535&&b>13.1)silk(world)
 river(world,range)
 vigil(world,range)
 scatter(world,range)
}
