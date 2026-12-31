import * as T from 'three'
import {V,P,PI,TAU,axisX,axisZ,axisY,mix,clamp,sin,cos,key,smooth,tint,blend,dice} from './math.js'
import {Brush,Q,World} from './craft.js'
import {pine,plum,lantern,roof,grove,gingko,cherry,green,rail} from './joinery.js'

const vermilion=0xeb1807,coral=0xff3411,cedar=0x8e070c,lacquer=0x5c0321,shadow=0x240f32,
    blue=0x0047a6,cobalt=0x07144e,jade=0x007678,greenTile=0x00ac94,turquoise=0x00dab1,
    honey=0xff8506,gold=0xffb40a,butter=0xffdf5d,cream=0xffeca2,pearl=0xffefc7,ochre=0xc34c0f,
    rose=0xb50442,violet=0x380f60,orange=0xf25408,sky=0x31bfff
const sides=[-1,1]

function burner(b,x,z,S=1){
 const pt=(u,y,v)=>V(x+u*S,y*S,z+v*S)
 const bronze=0x163546
 function section(y,h,r,R,c,k=1,sides=12){
   b.rod(pt(0,y,0),pt(0,y+h,0),r*S,c,k,R*S,sides)
 }
 for(let [y,h,w,d,c] of [[0,.17,.993,.994,0x877181],[.169,.19,.897,.786,0xd59354],[.352,.081,.811,.817,gold],[.47,.302,.277,.64,bronze],[.672,.197,.657,.724,gold],[.831,.658,.722,.914,bronze],[1.453,.114,.982,.984,gold],[1.535,.223,.838,.841,bronze],[1.752,.061,.87,.81,gold],[1.81,.116,.836,.612,jade],[1.912,.186,.573,.426,bronze]])section(y,h,w,d,c)
 for(let j=0;j<12;j++){
    let a=j*TAU/12,u=cos(a),v=sin(a)
    b.rod(pt(.729*u,.78,.729*v),pt(.897*u,1.455,.897*v),S*.038,ochre,1)
    if(j%2===0){
      b.rod(pt(.61*u,.353,.61*v),pt(.51*u,.889,.51*v),S*.079,bronze)
      b.bead(pt(.629*u,.416,.629*v),.107*S,gold,null,1)
    }
 }
 for(let m of sides){
    const grip=u=>pt(m*(.816+.366*sin(u*PI)),1.194+.903*u,0)
    b.rope(grip,17,.081*S,bronze,1,6)
    b.bead(grip(.68),.126*S,gold,null,1)
 }
 for(let i=0;i<2;i++){
    const r=.43-i*.119,H=.773-.231*i,y=2.02+1.126*i
    for(let k=0;k<8;k++){
      let a=TAU*k/8
      b.rod(pt(r*cos(a),y,r*sin(a)),pt(r*cos(a),y+H,r*sin(a)),.049*S,gold,1)
    }
    section(y+H,.121,r*1.847,r*1.57,bronze)
    section(y+H+.127,.309,r*1.651,r*.554,jade)
    for(let k=0;k<8;k++){
       let a=TAU*k/8
       b.bead(pt(1.88*r*cos(a),y+H+.052,1.88*r*sin(a)),.054*S,gold,null,1)
    }
 }
 section(4.056,.491,.136,.037,gold,1)
 b.bead(pt(0,4.377,0),.13*S,coral,null,9)
}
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
function glazedRoof(b,r,x,y,z,W,D,H,ridge,up,col,orn=1){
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

function plaque(b,pen,x,y,z,text,w,h,c=blue){
 b.block([x,y,z],[w+.156,h+.124,.224],ochre)
 b.block([x,y,z+.109],[w,h,.106],gold,null,1)
 b.block([x,y,z+.172],[w-.168,h-.104,.096],c)
 b.block([x,y,z+.216],[w-.236,h-.155,.042],0x042763)
 for(let s of sides){
    b.block([x,y+s*(h/2-.079),z+.239],[w-.22,.031,.028],butter,null,9)
    for(let q of sides){
       b.block([x+s*(w/2-.128),y+q*(h/2-.119),z+.253],[.125,.125,.038],cream,Q(0,0,.785),1)
       b.block([x+s*(w/2-.092),y,z+.246],[.027,h-.161,.032],gold,null,9)
    }
 }
 if(text)pen.line(b,x,y+.043,z+.259,text,Math.min(w/(text.length*1.163),h*.840),cream,false,1.095)
}
function doors(b,x,z,w,y,h,entry){
 const c=entry?0x19102a:0x472139
 b.block([x,y+h*.5,z],[w,h,.182],c)
 if(entry){
    b.block([x,y+.41*h,z+.136],[w*.914,h*.82,.147],0x2a0e28)
    for(let m of sides){
      let p=x+m*w*.218
      b.block([p,y+.401*h,z+.226],[w*.427,h*.772,.074],0x681123)
      for(let i=0;i<6;i++)b.block([p+(i-2.5)*w*.066,y+.393*h,z+.285],[w*.056,h*.721,.092],i%2===1?0x7c080d:0x94131b)
      for(let i of [.188,.542,.796]){
         b.block([p,y+i*h,z+.333],[w*.427,.083,.108],lacquer)
         for(let j=-2;j<=2;j++)b.bead([p+j*.076*w,y+i*h,z+.398],.039,gold,null,1,6,4)
      }
      b.hoop([x+.112*m,y+.412*h,z+.392],.108,.025,gold,axisZ,1,15)
    }
    b.block([x,y+.787*h,z+.19],[w*.83,.341,.109],honey)
    for(let s of sides){
       b.block([x+s*w*.43,y+h*.499,z+.381],[w*.092,h,.148],vermilion)
       for(let i=0;i<11;i++)b.bead([x+s*w*.43,y+h*(i+.514)/11,z+.474],.041,gold,null,1,8,4)
    }
    return
 }
 for(let k=0;k<4;k++){
    let base=x-w*.5+w*(k+.5)/4,W=w*.246
    b.block([base,y+.504*h,z+.126],[W,.969*h,.177],cedar)
    b.block([base,y+.191*h,z+.241],[W*.78,h*.267,.096],vermilion)
    b.block([base,y+.193*h,z+.302],[W*.534,h*.183,.04],cedar)
    b.block([base,y+.632*h,z+.227],[W*.883,h*.552,.086],0x302049)
    for(let i=0;i<4;i++)b.block([base+W*.182*(i-1.5),y+.632*h,z+.289],[.021,.559*h,.048],0xe35a10)
    for(let i=0;i<=10;i++)b.block([base,y+(.345+.055*i)*h,z+.292],[W*.931,.033,.063],i%5?0xb3280d:honey)
    for(let l of sides)b.block([base+l*.427*W,y+.5*h,z+.306],[.061,.954*h,.048],vermilion)
 }
}
function colonnade(world,b,pen,x,z,side=0){
 let main=side===0,span=main?17.57:11.096,col=main?6:4
 let spacing=span/col
 b.block([x,3.742,z-3.716],[span+.762,5.796,2.727],0x87233b)
 b.block([x,.489,z-2.448],[span+.621,.972,7.397],0xc39a86)
 b.block([x,.912,z-2.432],[span+.792,.211,7.721],0xffc994)
 let wood=main?0xcb140a:0xb20913
 for(let j=0;j<col;j++){
    let X=x+(j-(col-1)*.5)*spacing,mid=main?(j===2||j===3):j===1||j===2
    doors(b,X,z-2.321,spacing-.119,1.073,4.313,mid&&main)
    // Painted spandrels between the pillars.
    b.block([X,5.347,z+.131],[spacing,.331,.441],0x183175)
    for(let k of sides){
       for(let i=0;i<5;i++){
          let p=V(X+k*spacing*.427,4.471+.138*i,z+.113)
          let q=V(X+k*(spacing*.417-.176*(i+1)),5.227,z+.153)
          b.beam(p,q,.131,.187,i%2?jade:gold)
          b.bead(q,.098,honey,null,1,9,4)
       }
       let O=V(X+spacing*.283*k,5.021,z+.239)
       b.rope(t=>O.clone().add(V(.273*k*(1.-t)*sin(t*7.1),.251*(1-t)*cos(t*7.1),.014)),18,u=>.063-.031*u,cream,1,5)
    }
    if(!mid)lantern(world,X,4.46,.038-z,main?.458:.436,-9,.862,j===0||j===col-1)
 }
 for(let j=0;j<=col;j++){
    let X=x+(j-col*.5)*spacing
    if(j===col/2)continue
    for(let m of [0,-1]){
       let Z=z+m*2.293,R=m?.164:.232
       b.rod([X,.95,Z],[X,6.379,Z],R,wood,0,R*.885,16)
       b.rod([X,.976,Z],[X,1.391,Z],R*1.486,0xd69d72,0,R*1.362,13)
       for(let h of [1.395,1.53,5.128,5.322,5.439])b.rod([X,h,Z],[X,h+.056,Z],R*1.061,gold,1,R,14)
       b.block([X,5.649,Z],[.612,.406,.536],jade)
       b.block([X,5.927,Z],[.792,.176,.692],0xbd3009)
    }
    if(Math.abs(j-col*.5)===1){
       let y=3.219
       b.block([X,y,z+.264],[.312,3.437,.084],0x007270)
       for(let s of sides)b.block([X+s*.142,y,z+.315],[.022,3.383,.054],gold,null,1)
       for(let i=-5;i<=5;i++)b.block([X,y+.279*i,z+.324],[.118,.117,.026],i%2?gold:cream,Q(0,0,.785),1)
    }
 }
 for(let j=0;j<4;j++){
    const h=.151+.121*(j%2)
    b.block([x,5.602+j*.168,z+.104],[span+.484,h,.604+j*.17],[cobalt,jade,honey,lacquer][j])
 }
 for(let j=0;j<27;j++)b.block([x+span*(j/26-.5),5.717,z+.517],[.127,.129,.068],gold,Q(0,0,PI/4),9)
 plaque(b,pen,x,5.281,z+.687,'',main?4.643:3.924,main?1.311:1.154)
 let w=main?5.766:7.287
 for(let j=0;j<8;j++){
    let depth=3.713-.332*j
    b.block([x,.067+j*.129,z+depth*.5],[w,.123,depth],tint(0xe5be93,.846+.138*(j%2)))
    b.block([x,.124+j*.129,z+depth],[w,.018,.048],pearl)
 }
 for(let s of sides){
    b.beam([x+s*w*.477,.132,z+3.869],[x+s*w*.477,1.197,z+.986],.213,.391,0xffd197)
    b.block([x+s*w*.477,.184,z+3.823],[.399,.351,.369],0xdead84)
 }
}
function hall(world,b,pen,r){
 for(let side of sides){
   let x=side*13.712
   colonnade(world,b,pen,x,-1.948,side)
   glazedRoof(b,r,x,7.435,-4.729,7.124,4.574,2.265,5.043,.768,gold,1)
   b.block([x,6.809,-5.621],[11.819,2.393,6.215],0x712138)
   for(let j=0;j<19;j++)b.bead([x+j*.616-5.532,6.01,-1.211],.085,butter,null,1,9,5)
 }
 colonnade(world,b,pen,0,0)
 b.block([0,6.778,-3.049],[17.946,1.732,5.916],lacquer)
 glazedRoof(b,r,0,7.617,-2.298,10.391,4.683,1.497,7.162,1.096,gold,1)
 b.block([0,8.958,-2.965],[13.166,1.893,5.582],0x57233e)
 for(let i=0;i<3;i++)b.block([0,8.67+i*.191,-.225],[13.465,.151,.866],[cobalt,vermilion,jade][i])
 for(let j=-10;j<=10;j++){
    let X=j*.648
    b.block([X,9.273,-.206],[.512,.576,.408],blue)
    b.block([X,9.283,.039],[.261,.266,.078],honey,Q(0,0,.785),1)
 }
 glazedRoof(b,r,0,9.935,-2.857,8.523,4.192,2.409,4.236,1.093,gold,1)
 for(let s of sides){
    for(let j=0;j<12;j++){
      let x=s*(.591+j*.741)
      b.rod([x,6.202,.158],[x,6.815,.158],.125,0x2b356d)
    }
    let x=6.735*s,z=3.049
    b.rod([x,.0,z],[x,.887,z],.462,0x2a2553,1,.636,19)
    b.hoop([x,.887,z],.653,.069,gold,axisY,1,23)
    b.rod([x,.879,z],[x,.946,z],.594,0x150f2b,0,.592,22)
    for(let j of [.11,.45,.687])b.hoop([x,j,z],.465+.173*j,.024,j===.45?butter:gold,axisY,1,21)
 }
 burner(b,0,5.295,.822)
}

function ground(b,r){
 b.block([0,-.102,-1],[78,.141,63],0x431c3c,null,70)
 for(let j=0;j<32;j++){
    let z=-3.31+j*.965
    for(let i=-18;i<=18;i++){
       let x=1.868*(i+.5*(j%2))
       let a=blend(0xb4757b,0xffc776,r()*.52+.21)
       let c=tint(Math.abs(x)<3.43?0xe2b099:a,.853+r()*.194)
       b.block([x,-.034,z],[1.853,.068,.953],c,null,70)
    }
 }
 for(let s of sides){
   for(let j=0;j<23;j++){
      let z=3.859+.963*j
      b.block([s*3.822,.001,z],[.467,.013,.946],0xbb7b69,null,70)
      b.block([s*3.822,.013,z],[.227,.012,.227],0xffd794,Q(0,PI/4,0),70)
   }
 }
}
function surroundings(world,b,r){
 const c=[0x850525,0xf93226,0xffb018]
 for(let k of sides){
   b.block([k*20.494,2.637,-12.25],[14.373,5.292,1.368],0xaa0d0a)
   b.block([k*20.494,5.32,-12.176],[14.989,.31,1.682],0x008179)
   for(let j=0;j<6;j++){
      let X=k*(19+r()*9),Z=-13.3-2.4*j
      grove(b,X,0,Z,9+r()*5, j%2?gingko:c,5)
   }
   for(let i=0;i<5;i++)pine(b,k*(20+4*r()),0,9+i*4.32,8+8*r())
   for(let i=0;i<7;i++){
      let X=k*(17.34+1.217*i)
      pine(b,X,.0,5.1+4*r(),6.743+6*r())
   }
   for(let i=0;i<4;i++){
      let z=2.927+i*6.157,x=k*(21.532+1.36*sin(i*1.668))
      b.block([x+k*1.925,2.461,z],[4.109,5.039,6.433],0xb7140d)
      roof(b,x,5.176,-z,3.781,4.412,1.721,jade,0)
      for(let side of sides)b.rod([x-k*1.072,.0,z+side*2.764],[x-k*1.072,5.118,z+side*2.764],.219,vermilion)
      lantern(world,x-k*1.816,3.66,-z,.704,-2,1.377,false)
   }
 }
 for(let [x,z,h,C] of [[-14.27,5.116,9.294,c],[-20.68,10.629,6.29,gingko],[-19.918,13.724,8.069,cherry],[15.291,5.66,8.697,cherry],[15.63,12.994,10.31,gingko],[13.57,16.687,9.28,c]]){
    grove(b,x,0,z,h,C,12)
    plum(b,x,.157,-z,-Math.sign(x),h*.185)
    b.rod([x,0,z],[x,.373,z],1.041,0xd1906b,0,.919,16)
    for(let i of [-1,0,1])lantern(world,x-Math.sign(x)*(.741+i*.933),3.618+.459*cos(12*i+x),-z-.407*i,.423+i*.053,-3,1.462,i===0)
    if(z<6&&Math.abs(x)<16){
       const s=Math.sign(x)
       b.rope(u=>V(x-s*3.613*u,4.283+2.133*u-.162*sin(6.3*u),z+2.36*u),10,t=>.152-.119*t,0x491328)
       for(let j=0;j<3;j++){
          let u=.561+.191*j,X=x-s*3.613*u,H=4.283+2.133*u-.162*sin(6.3*u),Z=z+2.36*u,L=.88+.346*cos(2.272*j)
          lantern(world,X,H-L,-Z,j===1?.483:.371,-3,L,j===1)
       }
    }
 }
}
export function temple(world,b,pen){
 const r=dice(29497)
 hall(world,b,pen,r);ground(b,r);surroundings(world,b,r)
}
export {glazedRoof,brackets,ridgeBeast}
