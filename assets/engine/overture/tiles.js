import * as T from 'three'
import {V,P,PI,TAU,axisX,axisZ,axisY,mix,clamp,sin,cos,key,smooth,tint,blend,dice} from '../src/math.js'
import {Brush,Q,World} from '../src/craft.js'
import {pine,plum,lantern,roof,grove,gingko,cherry,green,rail} from '../src/joinery.js'

const vermilion=0xeb1807,coral=0xff3411,cedar=0x8e070c,lacquer=0x5c0321,shadow=0x240f32,
    blue=0x0047a6,cobalt=0x07144e,jade=0x007678,greenTile=0x00ac94,turquoise=0x00dab1,
    honey=0xff8506,gold=0xffb40a,butter=0xffdf5d,cream=0xffeca2,pearl=0xffefc7,ochre=0xc34c0f,
    rose=0xb50442,violet=0x380f60,orange=0xf25408,sky=0x31bfff
const sides=[-1,1]
function ridgeBeast(b,x,y,z,m,s,c){
 let p=(u,v,w=.0)=>V(x+m*u*s,y+v*s,z+w*s)
 const curve=(f,r,col)=>b.rope(f,15,r*s,col,1,5)
 b.bead(p(-.17,.357),[s*.387,s*.197,s*.167],c,Q(0,0,m*.367),1,9,6)
 curve(u=>p(.089-.374*sin(PI*u),.183+u*.679),.101,c)
 b.bead(p(.052,.862),[.248*s,.211*s,.166*s],honey,null,1,10,7)
 b.bead(p(.217,.823),[.184*s,.09*s,.157*s],gold,null,1,10,6)
 for(let side of sides){
    b.bead(p(.124,.931,.153*side),[s*.048,s*.051,s*.021],cobalt,null,1,7,5)
    b.rod(p(-.04,.982,.061*side),p(-.234,1.278,.176*side),.064*s,cream,1,.005*s)
 }
 curve(u=>p(-.372-.144*sin(PI*u*1.871),.086+.469*u),.064,gold)
 curve(u=>p(-.2+.39*u,.067+.04*cos(u*TAU)),.058,ochre)
 for(let j=0;j<6;j++)b.bead(p(-.107-.283*sin(PI*j/6),.245+j*.095,.116),s*.057,j%2===1?gold:cream,null,1,7,5)
}
function finial(b,x,y,z,s){
 let at=(dx,h)=>V(x+dx*s,y+h*s,z)
 b.block(at(0,.083),[s*.984,s*.17,s*.334],gold,null,1)
 for(let m of [0,-1,1]){
   let X=m*.362,h=m===0?.989:.681
   b.rod(at(X,.15),at(X,h+.294),.068*s,honey,1,.024*s)
   for(let i=0;i<3;i++)b.bead(at(X,.174+(h-.151)*i/3),[s*(.17-.03*i),.086*s,s*(.187-.031*i)],i%2?turquoise:gold,null,1,9,5)
   b.bead(at(X,h),[s*.126,.173*s,s*.126],gold,null,1,10,7)
   b.rod(at(X,h+.087),at(X,h+.317),.072*s,cream,1,.003*s)
 }
}
function brackets(b,x,y,z,S,j,theme){
 let m=j%2?jade:blue
 let p=(u,h,d)=>V(x+S*u,y+h*S,z+d*S)
 b.block(p(0,-.937,-.538),[S*.392,S*.389,S*.458],theme)
 for(let k=0;k<3;k++){
    let h=-.87+.31*k,w=.362+.117*k,d=-.483+.234*k
    b.beam(p(0,h,d-1.126),p(0,h+.051,d+.43),S*.18,S*.202,k===2?gold:m)
    for(let q of sides){
       b.beam(p(0,h-.049,d),p(q*w,h+.198,d),.145*S,.221*S,k===1?vermilion:m)
       b.block(p(q*w,h+.229,d),[S*.176,S*.177,S*.253],k===1?gold:jade)
       b.block(p(q*w,h+.254,d+.138),[S*.097,S*.072,S*.038],butter,null,1)
    }
    b.block(p(0,h,d+.431),[S*.184,S*.177,S*.094],k===2?cream:gold)
 }
}
// Golden glazed ridge and undulating eaves from the three linked halls.
export function glazedRoof(b,r,x,y,z,W,D,H,ridge,up,col,orn=1){
 const pt=(u,v,side=1)=>V(x+u*mix(W,ridge,v),y+H*(.239*v+.761*v*v)+up*(Math.abs(u)**5.9)*(1-v*.71),z+side*D*(1-v))
 const top=col===gold
 for(let m of sides){
   b.sheet(12,67,(u,v)=>pt(u*2-1,v,m),(u,v)=>blend(top?ochre:0x004555,col,.26+.733*v))
   for(let q of sides){
     b.sheet(12,14,(u,v)=>pt(q,v,u*m),tint(col,.827))
     b.rope(u=>pt(q,u,m).add(V(0,.127,0)),28,.123,gold,1)
     b.rope(u=>pt(q,u,m).add(V(.116*q,.067,0)),28,.074,greenTile,1)
     if(m<0)continue
     for(let j=0;j<(orn?6:3);j++){
        let p=pt(q,.071+.087*j,m)
        b.bead(p.clone().add(V(0,.268,0)),[.121,.156,.147],j%2?gold:jade,null,1,8,5)
        b.rod(p.clone().add(V(0,.347,0)),p.clone().add(V(q*.083,.503,0)),.072,gold,1,.004)
     }
   }
   let n=Math.floor(W*(m===1?9.187:2.229))
   for(let j=0;j<=n;j++){
      let u=(j/n-.5)*2
      let c=top?blend(honey,butter,.461+.503*r()):blend(jade,turquoise,.36+.586*r())
      b.rope(v=>pt(u,v,m).add(V(0,.046,0)),m>0?9:4,v=>.093-.047*v,c,1,6)
      if(m<0)continue
      b.bead(pt(u,.0,m),[.097,.109,.093],j%2?butter:gold,null,1,8,5)
      if(j%3===0)b.bead(pt(u,.0,m).add(V(0,-.119,0)),[.072,.068,.061],turquoise,null,1,7,5)
      if(j%2===0)for(let k=1;k<=5;k++){
         let a=pt(u,k/6,m)
         b.rod(a.clone().add(V(-.047,.093,0)),a.clone().add(V(.047,.093,0)),.012,ochre,1,.017,4)
      }
   }
   for(let [j,c] of [cobalt,jade,honey,shadow].entries()){
     b.rope(u=>pt(u*2-1,0,m).add(V(0,-.119-.083*j,-.047*j*m)),44,j===0?.118:.083,c)
   }
   b.sheet(4,43,(u,v)=>pt(2*u-1,0,m).add(V(0,-.261-.369*v,-v*m*1.579)),shadow)
   if(m>0&&orn){
      let n=Math.floor(1.48*W)
      for(let j=0;j<=n;j++){
         let p=pt((j/n-.5)*1.746,0,1)
         brackets(b,p.x,p.y-.579,p.z-.881,Math.min(.958,W/9+.207),j,lacquer)
      }
   }
 }
 const span=2*ridge
 for(let i=0;i<3;i++)b.block([x,y+H+.086+i*.126,z],[span+.15,.134,.325-i*.064],[ochre,greenTile,gold][i],null,1)
 if(orn){
   for(let s of sides){
      ridgeBeast(b,x+ridge*s,y+H+.248,z,s,.947,gold)
      let count=Math.max(2,Math.floor(ridge/1.134))
      for(let j=1;j<count;j++)ridgeBeast(b,x+ridge*s*j/count,y+H+.284,z,-s,.35+(j%2)*.178,honey)
      let end=pt(s,0)
      b.bead(end.clone().add(V(.158*s,.072,0)),.134,gold,null,1)
      b.rope(u=>end.clone().add(V(.421*s*sin(2.217*u),.073+.48*u,0)),11,u=>.129-.087*u,gold,1)
   }
   finial(b,x,y+H+.336,z,1.218)
 }
}
