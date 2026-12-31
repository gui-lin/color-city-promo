import * as T from 'three'
import {V,P,PI,TAU,cos,sin,dice,clamp,key,axisX,axisY,axisZ,blend,tint,mix,unit,smooth,hit} from './math.js'
import {Brush,Q} from './craft.js'
export const brick=0x792339,red=0xcd1926,lacquer=0x992332,jade=0x057778,pine=0x0b3e49,night=0x282634,wood=0x57253a,roof=0x17435c,blue=0x175b85,straw=0xffcd65,silk=0xffefb9,gold=0xffb230,ochre=0xba623b,ember=0xef5135,ivory=0xffefd6,grey=0x9597a4,ink=0x201c2b
const swatches=[
 [ivory,lacquer,pine,0x2c5773,straw],[0xffb58b,pine,brick,0x2c4259,0xff5b3c],
 [0xfad9a2,wood,lacquer,0x164c72,0x0a9088],[0x8bc4be,brick,pine,0x34405e,0xff8226],
 [0xffa965,0x93243b,0x136066,roof,0xc50735],[0xffe2cb,pine,lacquer,0x1d2c57,jade],
 [0xf8c37e,brick,pine,0x205968,0x2d8ca3],[0xffdfbe,wood,pine,night,0xec4738]]
export const lane=s=>.96*sin(s*.061-.42)+.33*sin(s*.127)
const recolor=[[-12,2.535],[5,1.511],[11,1.32],[15,.946],[19,1.263],[25,1.612],[32,2.17],[38,2.392],[43,2.777],[51,3.421],[58,3.704],[74,5.441]]
export const arrival=s=>key(s,recolor)[0]
export function eave(b,wide,deep,y,z,dy,main,edge,tip=.61,k=2){
    const rows=5,cols=Math.max(12,Math.floor(wide*1.95)),hx=wide*.5
    const e=(u,v)=>V((u-.5)*wide,y+dy*(1-v)**1.68+Math.pow(Math.abs((u-.5)*2),4.74)*tip*(.16+.84*v),z+v*deep)
    const n=b.N
    b.sheet(rows,cols,e,main,k)
    for(let i=n;i<b.N;i++){b.ink[4*i]*=wide/.235;b.ink[4*i+1]*=deep/.32}
    for(let j of [0,1]){
       b.rope(t=>e(t,j),18,.082,edge,1)
       b.rope(t=>e(j,t),9,.098,edge,1)
       b.rope(t=>e(j,t).add(V(0,.102,0)),9,.042,main,1)
       const x=j?1:-1
       const p=e(j,1);b.rod(p,p.clone().add(V(.21*x,.26,.10)),.132,edge,1,.011,9)
    }
    for(let j=0;j<cols;j++){
       let r=e(j/cols,1),s=e((j+1)/cols,1)
       b.beam(r.clone().add(V(0,-.125,0)),s.clone().add(V(0,-.125,0)),.19,.186,edge,1)
       if(wide<14)b.rod(r.clone().add(V(0,.033,-.021)),r.clone().add(V(0,.033,.151)),.067,main,1,.064,7)
    }
    b.rope(t=>e(t,1).add(V(0,-.2,.091)),18,.034,gold,1)
}
function lattice(b,x,y,z,w,h,c,r=1){
   const top=y+h/2,bot=y-h/2,l=x-w/2
   b.block([x,y,z],[w,h,.085],c,undefined,1)
   b.block([x,y,z+.05],[w-.16,h-.16,.048],r===1?0x271e35:0xf79c39,null,1)
   for(let side of [-1,1])b.block([x+side*w*.45,y,z+.11],[.071,h,.098],tint(c,1.39),null,1)
   for(let side of [-1,1])b.block([x,y+side*h*.427,z+.111],[w,.067,.101],c,null,1)
   for(let j of [-.27,0,.27])b.block([x+j*w,y,z+.084],[.042,h-.19,.068],r?c:brick,null,1)
   for(let j of [-.26,.18])b.block([x,y+j*h,z+.09],[w-.12,.042,.066],c,null,1)
   b.block([x,y+.293*h,z+.139],[h*.153,.042,h*.153],gold,Q(0,0,.7854),1)
}
export function lamp(b,o,s,color=red,small=false){
    let d=small?10:18,h=small?5:8
    b.sheet(h,d,(i,j)=>V(.51*cos(TAU*i)*(.51+.49*sin(PI*j)**.57),j*1.04-.52,.51*sin(TAU*i)*(.51+.49*sin(PI*j)**.57)).multiplyScalar(s).add(o),color,3)
    for(let z of [-1,1]){
       let y=o.y+z*.497*s
       b.rod(V(o.x,y,o.z),V(o.x,y+z*.102*s,o.z),.29*s,small?ochre:gold,1,.245*s,9)
    }
    b.rod(o.clone().add(V(0,-.62*s,0)),o.clone().add(V(0,-.94*s,0)),.048*s,gold,1,.083*s,6)
}
function rail(b,x,y,z,w,c,num){
  for(let [h,r,C] of [[.075,.141,c],[.817,.115,c],[.696,.041,straw],[.252,.079,c]])b.block([x,y+h,z],[w,r,.14],C,null,1)
  const n=Math.floor(num*w)
  for(let i=0;i<=n;i++){
     const k=i%3===0
     b.block([x+(i/n-.5)*w,y+.438,z],[k?.123:.055,k?.89:.73,.119],c,null,1)
     if(k)b.block([x+(i/n-.5)*w,y+.93,z],[.155,.121,.16],gold,null,1)
  }
}
function shutter(b,x,y,z,w,c){
   b.block([x,y,z],[w,1.68,.074],c,null,1)
   for(let j=0;j<8;j++)b.block([x,y+(j-3.5)*.16,z+.06],[w*.89,.091,.106],tint(c,1.14),Q(.44,0,0),1)
}
const tea=[
 [[.1,.14],[.89,.14]],[[.33,.04],[.34,.24]],[[.66,.04],[.65,.23]],[[.5,.25],[.27,.43],[.063,.51]],[[.49,.25],[.64,.39],[.94,.51]],
 [[.22,.584],[.79,.568]],[[.506,.446],[.52,.857],[.47,.91],[.39,.84]],[[.365,.68],[.176,.848]],[[.644,.69],[.837,.84]]]
function sign(b,c){
   let x=0,y=2.73,z=.66
   b.block([x,y,z],[1.19,1.10,.105],wood,null,1)
   b.block([x,y,z+.05],[1.095,1.,.11],straw,null,1)
   b.block([x,y,z+.102],[1.,.931,.035],pine,null,1)
   for(let row of tea)for(let i=1;i<row.length;i++){
     let f=([u,v])=>V(x+(u-.5)*.79,y+(.5-v)*.89,z+.143)
     b.beam(f(row[i-1]),f(row[i]),.056,.026,gold,1)
   }
}
export function shop(b,seed,w,levels,sw){
 let r=dice(9161+1547*seed),half=w*.5
 const [wall,pillar,frames,tile,canopy]=sw
 const levelsH=3.36+(levels-1)*2.83,m=Math.round(w/2.33)
 b.block([0,levelsH*.5-.1,-3.394],[w,levelsH+.2,6.66],wall)
 b.block([0,.194,.09],[w,.415,.62],grey)
 for(let j=0;j<=m;j++){
   let x=(j/m-.5)*(w-.31)
   b.block([x,levelsH/2,.105],[.209,levelsH,.389],pillar,null,1)
   b.block([x,.355,.227],[.33,.66,.42],tint(grey,.64),null,1)
   b.block([x,2.89,.43],[.305,.245,.968],frames,null,1)
   for(let k=0;k<2;k++)b.block([x,2.96+.15*k,.29],[.57+.24*k,.12,.38+.35*k],k?pillar:canopy,null,1)
   if(j<m){
     let t=x+(w-.31)/m*.5,A=(w-.42)/m
     b.block([t,1.5,.081],[A-.16,2.46,.24],0x2b2130,null,1)
     if(j%3===1){
       for(let l of [-1,1]){
         let rot=.62*l
         b.block([t+l*.39*A,1.47,.46],[.22*A,2.52,.111],frames,Q(0,rot,0),1)
       }
       b.block([t,1.47,.176],[A*.46,2.31,.146],ink,null,1)
       b.block([t,.127,.735],[A,.23,1.4],0x9694a6)
       b.block([t,.244,.543],[A-.16,.26,1.11],0xccc6bb)
     }else{
       lattice(b,t,1.73,.25,A-.19,1.86,frames,seed%3?1:0)
       b.block([t,.614,.191],[A-.19,.71,.35],pillar,null,1)
       b.block([t,.68,.42],[A-.3,.069,.1],canopy,null,1)
     }
   }
 }
 for(let j=1;j<levels;j++){
    const y=3.36+(j-1)*2.83
    const hasPorch=(j===1&&seed%3!==0)||levels>2&&j===2
    b.block([0,y,.32],[w,.235,.969],pillar,null,1)
    b.block([0,y+.138,.32],[w,.061,.999],frames,null,1)
    let num=Math.round(w/1.46)
    for(let l=0;l<num;l++){
       const x=w*((l+.5)/num-.5)
       lattice(b,x,y+1.37,.21,w/num-.201,1.82,frames,+(r()>.41))
       if(!hasPorch&&l%2===1)shutter(b,x+.44*w/num,y+1.36,.435,w*.36/num,pillar)
       b.block([x,y+2.418,.302],[w/num,.186,.505],pillar,null,1)
    }
    if(hasPorch){
       b.block([0,y-.06,.71],[w,.24,1.541],wood,null,1)
       rail(b,0,y+.065,1.45,w-.08,pillar,2.95)
       for(let a of [-1,1])b.block([a*(half-.12),y+1.26,1.35],[.164,2.51,.164],pillar,null,1)
    }
    if(j===1&&seed%3===1){
      for(let j=0;j<9;j++){
        let st1=-half+w*j/9,st2=st1+w/9,col=j%2===0?canopy:ivory
        b.quad([st1,3.24,.21],[st2,3.24,.21],[st2,2.551,1.93],[st1,2.551,1.93],col)
        b.quad([st1,2.55,1.93],[st2,2.55,1.93],[st2,2.27,1.93],[st1,2.27,1.93],col)
      }
    }else eave(b,w*1.009,1.73,y-.41,-.12,.526,tile,pillar,.31)
 }
 let h=levelsH-.253
 eave(b,w+.34,4.89,h,-3.2,1.83,tile,pillar,.56)
 for(let q of [-1,1]){
   let x=q*(half-.232)
   b.tri([x,h,-6.81],[x,h+1.72,-3.2],[x,h,.226],wall)
   for(let j=0;j<3;j++)b.block([x,h+.25+j*.46,-3.26],[.29,.54,7.25-1.29*j],wall)
   for(let j of [-1,1])b.block([x,h+.369,-3.26+3.39*j],[.39,.162,.96],tile,null,1)
   b.block([x,h+1.48,-3.26],[.37,.217,4.78],tile,null,1)
 }
 for(let j of [-1,1]){
   let x=j*(half-.726)
   b.rod([x,2.913,1.56],[x,2.413,1.56],.017,ink,11)
   lamp(b,V(x,2.379,1.56),.636,seed%4?red:0xff661c)
 }
 if(seed%3!==1)sign(b,frames)
}
export function tower(b,n=6){
  b.rod([0,-1,0],[0,.64,0],6.01,grey,0,5.35,8)
  for(let i=0;i<n;i++){
    let y=.54+i*3.31,r=3.86-i*.328
    b.rod([0,y,0],[0,y+3.38,0],r,ivory,0,r*.96,8)
    for(let a=0;a<8;a++){
       const theta=TAU*(a+.5)/8,c=cos(theta),s=sin(theta),q=Q(0,theta,0)
       const p=(x,dy,d)=>V(c*x+s*d,y+dy,c*d-s*x)
       b.block(p(0,1.47,r*.93),[r*.46,2.28,.13],brick,q,1)
       b.block(p(0,1.68,r*.93+.079),[r*.34,1.84,.13],i%3===1?ink:straw,q,1)
       for(let j of [-1,1]){
         b.block(p(j*r*.346,1.36,r*.92),[.23,2.87,.26],red,q,1)
         b.block(p(j*r*.102,1.64,r*.93+.15),[.077,2.,.124],brick,q,1)
       }
       for(let j=0;j<7;j++){
         let o=p((j/6-.5)*r*.918,.585,r*1.112)
         b.block(o,[.086,.827,.099],brick,q,1)
       }
       for(let h of [.263,.9])b.block(p(0,h,r*1.114),[r*.944,.131,.16],red,q,1)
       b.block(p(0,.144,r*1.047),[r*.97,.212,r*.26],wood,q,1)
       const sf=(u,v)=>p((u-.5)*(.831*(r*.687+v*(r*.46+1.07))),2.61+1.02*(1-v)**1.77+.54*v*(Math.abs(u-.5)*2)**3.1,r*.681+v*(r*.46+1.07))
       const start=b.N
       b.sheet(4,8,sf,roof,2)
       for(let i=start;i<b.N;i++){b.ink[4*i]*=16;b.ink[4*i+1]*=6}
       b.rope(i=>sf(i,1),7,.113,gold,1)
       b.rope(i=>sf(0,i),5,.078,red,1)
       let tip=sf(0,1);b.rod(tip,tip.clone().add(V(-c*.22+s*.24,.44,c*.24+s*.22)),.103,gold,1,.024)
    }
  }
  let y=3.3*n+.45
  b.rod([0,y-.5,0],[0,y+1.03,0],2.4,roof,1,.12,8)
  b.rod([0,y,0],[0,y+3.91,0],.187,gold,1,.016)
  for(let j=0;j<5;j++)b.bead([0,y+.92+j*.47,0],.426-j*.049,gold,null,16)
}
export function avenue(world){
 const row=world.region(-30,137)
 for(let side of [-1,1]){
   let i=0,dist=-8
   while(dist<40){
     let seed=(i+3)*17+side*13
     let w=6.53+2.33*unit(seed)
     let s=dist+w/2
     const Q0=world.region(s-86,s+12,row)
     dist+=w+.241
     let text=(p)=>arrival(s)+.085+.059*p.y+.11*sin(.78*p.x+s)-.025*p.z+.086*side
     let b=new Brush(text)
     let sw=swatches[(seed+4*i)%swatches.length]
     shop(b,seed,w,2+Number(unit(87*seed)>.64),sw)
     let o=world.add(b,Q0,true)
     o.position.copy(P(lane(s)+side*(8.01+.57*sin(i*.688)),0,s));o.rotation.y=-side*PI*.5
     i++
   }
 }
 let ground=new Brush(p=>arrival(-p.z)-.039,7)
 ground.sheet(106,13,(x,y)=>P((x-.5)*14,.012,y*68-14),0xffaa55,7)
 world.add(ground,row,true)
 for(let s=-11;s<44;s+=11){
    let g=new Brush(p=>arrival(-p.z))
    for(let a of [-1,1]){
      let q=P(a*6.078,.071,s+5.5)
      g.block(q,[7.99,.156,11.001],0xffd09b,null,17)
      for(let j=0;j<11;j++){
        g.block(P(a*2.184,.139,s+j+.512),[.284,.122,.978],0x766596,null,1)
      }
      g.block(P(a*1.926,.037,s+5.5),[.041,.066,11],0xeeb85e,null,1)
    }
    world.add(g,row)
 }

}
