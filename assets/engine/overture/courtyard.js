import * as T from 'three'
import {V,P,PI,TAU,sin,cos,dice,tint,blend,mix,smooth,clamp,axisY,axisZ,axisX} from '../src/math.js'
import {Brush,Q,World} from '../src/craft.js'
import {reset,plum,roof} from '../src/joinery.js'
import {arbor,flora} from '../src/florist.js'
import {lamp} from '../src/dynasty.js'
import {globe} from '../src/lantern.js'
import {glazedRoof} from './tiles.js'
import {rosette} from './relief.js'
import {wallS,wallX,wallY,drums} from './route.js'
const cinn=0xf32a08,red=0xce0511,wine=0x840b26,ink=0x201938,jade=0x007c6b,aqua=0x00ceae,yellow=0xffcf39,honey=0xf79710,pearl=0xffecaa,silk=0xfff097,
 lapis=0x0b479d,indigo=0x142953,slate=0x483d55,cream=0xffe7c2,gold=0xffb40a,coral=0xfd551c,stone=0xaa8883
const sides=[-1,1]
function mount(world,b,at,turn=0,fix=false){
 const o=world.add(b,world.scene,fix)
 if(at)o.position.copy(at)
 o.rotation.y=turn
 return o
}
function torusRose(b,c,R,petals,skin,color,y=.012){
 for(let [r,w,hue] of [[1,.021,skin],[.952,.013,color],[.61,.014,skin],[.202,.02,color],[.13,.014,skin]])b.hoop(c.clone().add(V(0,y,0)),r*R,w*R,hue,axisY,1,80)
 let p=(a,r,h=0)=>c.clone().add(V(R*r*cos(a),y+h,R*r*sin(a)))
 for(let j=0;j<petals;j++){
   let a=TAU*j/petals
   for(let d of sides)b.rope(u=>p(a+d*.175*sin(u*PI)**.69,.233+u*.664),15,.0137*R,j%2?color:skin,1,5)
   const h=R*.038
   b.bead(p(a,.762),[h,h*.5,h],honey,null,1,6,5)
 }
}
function guardianWall(world,r){
 const b=new Brush(p=>1.772+.039*Math.hypot(p.x,p.y-wallY)+.027*sin(p.x*2.11+p.y*.35))
 b.block([0,3.292,-.419],[16.98,6.584,.801],0x877d73)
 // Stretcher courses, a stepped plinth, and slanted grey-brick infill
 // use separate layers so the trim casts a shadow on the screen.
 for(let i=0;i<8;i++){
    let z=.002+.123*(1.-i/8)+.03*cos(i*2.682)
    b.block([0,.095+.148*i,z],[17.19+.43*cos(.56*i),.177,.296+.148*cos(i*2.18)],i===4?0x48415a:i%3===0?0x856052:0x483944)
 }
 for(let j=0;j<20;j++)for(let i=0;i<19;i++){
   let x=(i-9)*.924+(j%2)*.44,y=1.284+j*.269
   if(Math.abs(x)<6.56&&y<6.2||Math.abs(x)>8.212)continue
   b.block([x,y,-.018],[.913,.264,.119],tint(0xab7b61,.72+r()*.4))
 }
 b.block([0,3.708,-.019],[13.26,5.075,.096],0x978176)
 for(let i=-17;i<=17;i++)for(let j=-6;j<=6;j++){
   let x=.765*i+.3825*(j&1),y=3.722+.3825*j
   if(Math.abs(x)>6.67||Math.abs(y-3.72)>2.438)continue
   b.block([x,y,.021],[.529,.529,.074],tint(0xffdfb5,.843+r()*.169),Q(0,0,PI/4))
 }
 for(let d of sides){
    let x=6.663*d
    b.block([x,3.69,.093],[.46,5.408,.229],indigo)
    for(let k of [-1,1]){
       b.block([x+.192*k,3.69,.217],[.048,5.45,.064],k===d?yellow:aqua)
       let y=3.69+2.65*k
       b.block([0,y,.108],[13.63,.312,.199],indigo)
       b.block([0,y-.157*k,.216],[13.27,.051,.038],gold)
       b.block([0,y+.146*k,.174],[13.89,.046,.067],aqua)
    }
    for(let j=0;j<17;j++){
       let y=1.397+j*.287
       b.block([x,y,.216],[.19,.19,.041],j%2?gold:jade,Q(0,0,.785))
       b.block([x,y,.247],[.091,.091,.026],pearl,Q(0,0,.785))
    }
    for(let j=-22;j<=22;j++){
       b.block([.282*j,3.688+2.65*d,.216],[.146,.146,.062],j%2?gold:jade,Q(0,0,.785))
    }
    for(let v of sides){
       const corner=(x,y,z)=>V((6.437-x)*d,3.691+(2.485-y)*v,z)
       b.tri(corner(0,0,.166),corner(.955,0,.166),corner(0,.955,.166),jade)
       b.rod(corner(.941,0,.192),corner(0,.941,.192),.039,gold)
       for(let h=0;h<3;h++)b.rope(t=>{
          let a=TAU*t*1.27,rad=.148*(1.-t*.918)
          return corner(.21+(h===1?.367:0)+rad*sin(a),.207+(h===2?.367:0)+rad*cos(a),.194)
       },24,.022,yellow,1,6)
    }
 }
 for(let i=0;i<5;i++)b.block([0,6.536+.118*i,-.163],[17.22+.209*i,.126,1.07+.109*i], [ink,jade,indigo,gold,wine][i],null,1)
 for(let j=-8;j<=8;j++)b.block([.974*j,6.617,.409],[.31,.183,.107],aqua,Q(0,0,.183))
 glazedRoof(b,r,0,7.214,-.34,9.172,1.619,1.07,7.489,.612,gold)
 mount(world,b,P(wallX,0,wallS),PI/2,true)
 const wings=new Brush(p=>3.46+.037*Math.abs(p.x))
 wings.block([0,2.344,-2.091],[52,4.711,.69],0xb85b3e)
 roof(wings,0,4.878,2.077,24.81,1.019,.741,jade,0)
 for(let d of sides)for(let j=0;j<4;j++){
    let x=d*(10.23+j*3.29),colorTime=3.432+.041*j
    const tree=new Brush(colorTime,6)
    arbor(tree,P(x,0,3.471),7.718+1.083*sin(3.453*j),3.081,flora[j%2?5:2],681+j*379+100*d,colorTime,0,1.05)
    mount(world,tree,P(wallX,0,wallS),PI/2)
 }
 mount(world,wings,P(wallX,0,wallS),PI/2,true)
}
function drum(world,r,drumIndex){
 // Three-dimensional lion drum with a single vibrating calfskin, rivets,
 // two rotating brass handles, cloud scrolls, four intersecting red legs.
 const [accent,X,top,S,sc]=drums[drumIndex]
 const b=new Brush(p=>accent+.033*(1.854-p.y)+.007*sin(4.1*p.x-1.1*p.y),1)
 const center=P(X,top-1.872*sc,S)
 const rack=new Brush(accent+.074,1)
 if(center.y>.096){
    const h=center.y
    for(let d of sides)for(let v of sides){
       let x=d*1.149*sc,z=v*.861*sc
       rack.rod([x*1.18,-h,z*1.22],[x,.16,z],.113,0xba1611,1,.092,9)
       rack.rod([x*1.174,-h+.063,z*1.176],[x*1.163,-h+.189,z*1.161],.152,gold,1,.151,8)
       rack.block([x*1.084,-h*.53,z*1.108],[.196,.151,.22],0xeab644)
       rack.beam([x*1.17,-h+.205,z*1.177],[-x,.039,z],.095,.133,0xb91c17)
       rack.beam([x*1.17,-h+.205,z*1.177],[x,.039,-z],.084,.158,wine)
    }
    for(let d of sides){
       rack.block([0,-.002,d*.858*sc],[2.643*sc,.208,.263],0x911722)
       rack.block([0,-.124,d*.858*sc],[2.641*sc,.056,.229],gold)
    }
    mount(world,rack,center)
 }
 for(let d of sides)for(let m of sides){
   b.beam([d*1.134,.114,m*.887],[-d*1.112,1.05,m*.794],.19,.25,wine)
   b.block([d*1.116,.134,m*.849],[.426,.24,.416],red)
   b.block([d*1.116,.24,m*.849],[.44,.064,.432],gold)
   b.bead([d*.972,.496,m*.898],.109,gold)
 }
 b.block([0,.634,0],[2.419,.28,1.901],wine)
 for(let d of sides)b.block([0,.764,d*.949],[2.491,.046,.086],gold)
 let point=(j,v,inc=0)=>{
    const r=1.308+.169*sin(v*PI)+inc
    return V(r*cos(TAU*j),.645+v*1.21,r*sin(TAU*j))
 }
 b.sheet(21,96,point,(u,v)=>blend(0xac0015,0xff2713,.295+.577*sin(v*PI)+.067*sin(116.*u)),1)
 for(let v of [0,1]){
    for(let [dy,r,c] of [[.018,.061,0xf9b849],[.092,.03,red],[.191,.017,gold],[.227,.011,pearl]]){
        b.rope(t=>point(t,v?1.-dy:dy,.015),123,r,c,1,7)
    }
    for(let j=0;j<44;j++)b.bead(point(j/44,v?.861:.139,.013),.043,gold,null,1,8,5)
 }
 for(let j=0;j<12;j++){
   let a=j/12
   b.rope(u=>point(a+(1-u)*.027*cos(2.47*PI*u),.5+.171*(1-u)*sin(2.47*PI*u),.015),30,u=>.029-.019*u,j%2?yellow:0xffbd22,1,6)
   b.rope(u=>point(a+.026+.065*u,.497-.144*sin(PI*u)+.02*sin(4.31*PI*u),.021),25,.011,gold,1,4)
 }
 for(let d of sides){
   const p=V(d*1.47,1.245,0)
   b.bead(p,[.126,.183,.139],0xffb61a)
   b.hoop(p.clone().add(V(.174*d,-.198,0)),.178,.035,0xffcc46,axisZ,1,30)
 }
 b.rod([0,1.815,0],[0,1.864,0],1.31,0xffcb82,1,1.299,92)
 torusRose(b,V(0,1.866,0),1.217,12,0xd2430a,0xf07e15,.003)
 const obj=mount(world,b,center,0,true)
 world.animate(t=>{
    const age=t-accent+.004
    obj.scale.set(sc,sc*(age<0||age>.92?1:1.-.068*sin(29.8*age)*Math.exp(-5.68*age)),sc)
 })
}
function moon(world,r){
 // The inner edge is an actual circular tunnel, looking through into the
 // unchanged pencil street. The two enamel bands are lit up from the foot.
 const center=3.046,R=3.195,z=12.629
 const delay=p=>7.271+Math.hypot(p.x+.49,p.y-.21,p.z-z-.273)*.046+.023*sin(2.73*p.x+p.y*4.101)
 const b=new Brush(delay,1),p=(a,r,d=0)=>V(cos(a)*r,center+sin(a)*r,z+d)
 for(let i=0;i<112;i++){
    const a=i/112*TAU,beta=(i+1)/112*TAU
    for(let sign of [-1,1]){
       let A=p(a,R,0),B=p(beta,R,0)
       if(sign<0)continue
       const outer=t=>{
          let dx=Math.abs(cos(t)),h=sin(t)>0?7.899-center:center
          return p(t,Math.min(11.5/(dx+.00001),h/(Math.abs(sin(t))+.00001)),0)
       }
       b.quad(A,B,outer(beta),outer(a),tint(0xd52108,.937+.068*r()),1)
    }
    b.quad(p(a,R,.04),p(beta,R,.04),p(beta,R,-1.368),p(a,R,-1.368),tint(0x873138,.679+.338*r()),1)
    b.quad(p(a,R+.049,.064),p(beta,R+.049,.064),p(beta,R+.612,.064),p(a,R+.612,.064),i%2?0x015981:0x00526c,1)
    b.bead(p(a,R+.275,.106),[.044,.056,.047],i%4?yellow:pearl,null,1,7,6)
    if(i%2===0){
       b.block(p(a,R+.397,.119),[.167,.167,.043],jade,Q(0,0,a+.785),1)
       b.block(p(a,R+.397,.142),[.098,.098,.031],yellow,Q(0,0,a+.785),1)
    }
 }
 for(let [r,w,d,c] of [[0,.094,.078,gold],[.109,.036,.132,pearl],[.168,.036,.11,aqua],[.552,.055,.123,gold],[.657,.085,.058,wine],[.759,.043,.023,gold],[.004,.057,-1.318,honey]]){
    b.hoop(V(0,center,z+d),R+r,w,c,axisZ,1,159)
 }
 for(let d of sides){
    let x=d*6.008
    b.block([d*8.117,.43,z+.017],[7.739,.863,.41],slate)
    for(let j=0;j<4;j++){
       let xe=d*(4.927+1.714*j)
       b.block([xe,3.951,z+.065],[.26,7.93,.281],wine)
       for(let y of [.889,1.126,6.442,6.719])b.block([xe,y,z+.228],[.399,.096,.263],gold)
       b.block([xe-.84*d,3.753,z+.118],[1.32,3.954,.136],0xd62812)
       for(let s of sides)b.block([xe-.84*d,s*1.897+3.753,z+.231],[1.237,.049,.097],honey)
       for(let k=0;k<3;k++){
          let m=V(xe-d*.842,2.714+k*1.093,z+.256)
          b.block(m,[.65,.65,.074],j%2?jade:wine,Q(0,0,PI/4))
          b.block(m.clone().add(V(0,0,.034)),[.521,.521,.063],cinn,Q(0,0,PI/4))
          b.bead(m.clone().add(V(0,0,.084)),.092,yellow,null,1,9,6)
       }
    }
    for(let h=0;h<5;h++)b.block([d*7.86,.126+h*.192,z+.157],[7.907,.183,.48-.036*h],tint(slate,.867+.203*r()),null,1)
 }
 for(let j=0;j<5;j++)b.block([0,7.282+.162*j,z-.421],[23.1,.173,1.374+.132*j],[indigo,gold,jade,lapis,wine][j])
 glazedRoof(b,r,0,8.086,z-.608,11.934,2.341,1.353,9.924,.883,0x00ac94,1)
 for(let j=0;j<4;j++)b.block([0,.028+.059*j,z+1.26],[6.356,.066,4.65-.514*j],tint(0xbd5450,.68+.097*j),null,70)
 torusRose(b,V(-.656,.236,15.059),1.014,12,0xf7be43,0xec3913)
 mount(world,b,null,0,true)
}
function gallery(world,r){
 const b=new Brush()
 for(let side of sides){
   for(let i=0;i<2;i++){
      const part=new Brush(p=>i?4.823+.046*Math.abs(p.x)+.039*p.y:side<0?4.29+.037*Math.abs(p.x)+.032*p.y:3.783+.037*Math.abs(p.x)+.032*p.y)
      const wide=i?11.197:6.346
      part.block([0,2.433,-2.197],[2*wide,4.866,.46],i?red:0xc84418)
      part.block([0,.283,-.528],[wide*2,.57,4.312],0xb86843)
      part.block([0,.601,-.502],[wide*2,.08,4.309],0xf2c470)
      const n=i?7:4
      for(let j=0;j<=n;j++){
        const x=(j/n-.5)*2*wide
        part.rod([x,.37,.954],[x,5.675,.954],.205,red,1,.18,12)
        part.block([x,.392,.954],[.557,.686,.557],ink)
        for(let y of [.769,.91,4.533,4.743,5.215])part.rod([x,y,.954],[x,y+.077,.954],.223,(y>.77&&y<4.7)?gold:indigo,1,.223,13)
        if(j<n){
           let C=x+wide/n
           part.block([C,2.796,-1.87],[2.597,3.45,.119],indigo)
           for(let l=0;l<9;l++)part.block([C+(l-4)*.282,2.71,-1.769],[.046,3.295,.143],coral)
           for(let h=0;h<6;h++)part.block([C,1.453+h*.524,-1.707],[2.573,.052,.086],honey)
           lamp(part,V(C,4.066,1.485),1.134,j%3?red:0xff6436)
           part.rod([C,4.54,1.486],[C,5.74,1.48],.021,ink,11)
        }
      }
      for(let q=0;q<5;q++)part.block([0,4.92+q*.147,.838],[wide*2+.37,.152,.424],[wine,gold,lapis,red,jade][q])
      glazedRoof(part,r,0,5.994,-.52,wide+.81,3.098,1.133,wide-1.129,.881,i?gold:jade,1)
      mount(world,part,P(side*(i?8.672:10.26),0,i?-23.661:-40.251),-side*PI/2,true)
   }
 }
 const floor=new Brush()
 const wear=p=>{
    let s=-p.z,x=p.x
    let d=Math.hypot(x+.624,s+45.3)
    if(s<-36.63)return 3.294+.049*d+.047*cos(x*1.678+s*.571)
    if(s<-19.4)return 5.291+.042*Math.hypot((x-1.18)*1.17,(s+32.79)*.809)+.039*sin(s*1.453+x)
    return 7.264+.049*Math.hypot(x+.59,s+15.16)+.037*sin(x*2.687+s*1.119)
 }
 floor.style(wear,70)
 for(let j=0;j<53;j++)for(let i=-7;i<8;i++){
    let x=1.675*i-.831*(j%2),s=-61.5+j*.938
    floor.block(P(x,-.058,s),[1.664,.121,.926],tint(Math.abs(x)<3.51?0xd8ad94:0xffc67b,.856+.197*r()),null,70)
 }
 for(let s=-46;s<-13;s+=.913)for(let d of sides){
    floor.block(P(d*3.614,.013,s),[.309,.027,.886],0x862424,null,70)
    floor.block(P(d*3.614,.032,s),[.154,.018,.154],0xffcc65,Q(0,.785,0),70)
 }
 const c=P(-.588,.036,-45.416)
 floor.rod(c.clone().add(V(0,-.029,0)),c.clone().add(V(0,.021,0)),1.94,0xb49076,70,1.94,120)
 torusRose(floor,c,1.849,16,0x73506a,0xffbf21,.036)
 mount(world,floor)
}
function garden(world,r){
 reset(1968)
 const pot=new Brush()
 let trees=[[-6.67,-43.08,5.732,2.03,2,3.496],[-5.829,-37.824,6.559,2.378,0,4.285],
 [5.99,-39.28,6.79,2.67,1,3.784],[5.82,-33.346,5.931,2.325,2,4.792],
 [-5.717,-30.112,6.226,2.464,5,5.012],[5.346,-23.681,6.445,2.97,0,5.349],[-5.891,-20.558,7.16,2.645,1,5.574],
 [6.235,-16.05,5.851,2.817,2,7.463],[-6.308,-15.348,5.52,2.34,2,7.47]]
 for(let [j,[x,s,h,R,k,t]] of trees.entries()){
    let branch=new Brush(t,6)
    arbor(branch,P(x,.309,s),h,R,flora[k],9732+j*91,t,1,1.085)
    world.add(branch)
    const c=P(x,0,s)
    for(let [y,w,col] of [[.014,1.154,slate],[.161,1.096,wine],[.354,1.189,gold],[.403,1.228,red],[.528,1.147,honey]]){
       pot.rod(P(x,y,s),P(x,y+.145,s),w,col,1,w,12,t-.044)
    }
 }
 world.add(pot)
 for(let d of sides){
    let brush=new Brush(1.904,6)
    plum(brush,d*7.211,0,0,-d,.847)
    mount(world,brush,P(wallX+1.16,0,wallS),PI/2,false)
 }
 // Red silk lanterns, light standards and curved cords alternate in depth.
 const high=new Brush(3.327,1),bg=new Brush(3.646,1)
 const cord=[[-40.712,7.08,4.344],[-34.341,7.612,4.793],[-28.889,7.14,5.101],[-22.973,6.4,5.771],[-16.637,7.212,7.585]]
 for(let [j,[s,y,t]] of cord.entries()){
   const fn=v=>P(7.9*v,y+v*v*1.559,s+sin(4.46*(j+1))*v*1.778)
   const b=new Brush(p=>t+.018*Math.abs(p.x),1)
   b.rope(u=>fn(u*2-1),54,.026,ink,11,6)
   for(let d of sides)for(let k=0;k<4;k++){
     const f=fn((.322+.181*k)*d)
     if(j<2&&k===0)continue
     let size=(k%2?.927:1.182)*(j%2?1.09:.981)
     const o=f.clone().add(V(0,-.97,0))
     lamp(b,o,size,k%3?red:0xff4721,false)
     b.rod(o.clone().add(V(0,.417,0)),f,.021,ink,11)
   }
   mount(world,b,null,0,true)
 }
 for(let d of sides){
   for(let j=0;j<8;j++){
     let z=-42.847+3.87*j,x=d*4.547
     if((d===1&&j===0)||(d===-1&&j===1))continue
     const t=j<2?(d>0?3.754:4.236):j<6?4.81:7.376
     const lampBase=new Brush(t+.049*j,1)
     lampBase.rod(P(x,0,z),P(x,.85,z),.361,slate,1,.241,8)
     lampBase.block(P(x,.896,z),[.689,.138,.689],ink)
     lampBase.block(P(x,1.291,z),[.468,.669,.468],0xffb33c,null,3)
     for(let a of sides)for(let c of sides)lampBase.rod(P(x+.229*a,.903,z+.229*c),P(x+.229*a,1.65,z+.229*c),.032,wine)
     lampBase.block(P(x,1.661,z),[.721,.118,.721],ink)
     lampBase.rod(P(x,1.696,z),P(x,1.99,z),.512,jade,1,.016,4)
     lampBase.bead(P(x,1.986,z),.069,gold,null,1,7,6)
     world.add(lampBase)
   }
 }
 const body=new Brush(p=>1.988+.024*p.y,1)
 globe(body)
 let piece=body.geometry(true)
 for(let d of sides){
   const o=world.add(piece)
   o.position.copy(P(wallX+.89,5.278,wallS+3.674*d))
   o.scale.setScalar(.734);o.rotation.y=PI/2
   let f=new Brush(1.971,1);f.rod(o.position,o.position.clone().add(V(0,1.872,0)),.023,ink)
   world.add(f)
   world.animate(t=>{o.rotation.z=.052*sin(t*2.91+d)})
 }
}
export async function courtyard(world,marks){
 const r=dice(11096)
 guardianWall(world,r);gallery(world,r);for(let i=0;i<3;i++)drum(world,r,i);moon(world,r);garden(world,r)
 await rosette(world,marks)
}
