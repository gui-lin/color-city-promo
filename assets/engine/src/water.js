import * as T from 'three'
import {V,P,PI,TAU,cos,sin,clamp,mix,blend,tint,smooth,key,dice,axisX,axisY,axisZ} from './math.js'
import {Brush,Q} from './craft.js'
import {arbor,flora} from './florist.js'
import {tree,hedge,jade,yellow,peach} from './park.js'
import {pine} from './joinery.js'
import {strike} from './spray.js'
const bankPal=[0x0b3827,0x55a402,0xbeea33]
const pool=[0x0052ad,0x06a0ae,0xffdb17,0x10dfe3,0x80fff9,0xefffff]
const peacock=[0x005243,0x0b745a,0x71b711,0x94dd17,0xe1ff95]
const spring=[0x00357c,0x068586,0x40cc8f,0xacf51e,0xffee63]
const center=s=>1.794*Math.sin((s-254)*.175)+.625*cos(.081*s-.17)
const height=s=>s<249.75?-.154:s<263.16?.342:1.102
function stone(b,r,x,y,s,w,d,h,moss=true){
 let phi=r()*TAU,ang=r()*PI*.171
 function point(u,v){
    let a=TAU*u+ang
    let k=.99+.097*sin(a*3+phi)+.073*sin(a*5+v*5)
    k*=.469+.57*sin(PI*v)**.673
    let Y=-h*(1.-v)**1.373+(.034*cos(a*4)+.051*sin(a*3+phi))*w*k
    return P(x+w*k*cos(a),y+Y,s+d*k*sin(a))
 }
 const colour=blend(0x1f3161,0x998f85,r())
 b.sheet(7,16,point,(u,v)=>blend(colour,0xc4e4cd,.281*v),28)
 b.sheet(2,16,(u,v)=>point(u,1.).lerp(P(x,y+.014,s),v),(u,v)=>blend(colour,moss?0x5eaf14:0xc9b9a6,.73-.33*v),moss?27:28)
 if(moss)for(let j=0;j<7;j++){
    let f=r(),p=point(f,.853+r()*.143)
    b.rock(p,[w*.136,.082*h,d*.141],blend(0xaacf04,0x3c7e0f,r()*.86),Q(0,r()*TAU,r()*.1),27,0)
 }
}
function leaf(b,r,p,h,colour){
 const a=r()*TAU
 const local=(x,y,z)=>V(Math.cos(a)*x+Math.sin(a)*z,y,Math.sin(a)*x-Math.cos(a)*z).multiplyScalar(h).add(p)
 const axis=t=>local(.463*t,1.336*t-.713*t*t,.037*cos(t*6.13))
 b.rope(axis,5,t=>h*(.0092-.006*t),tint(colour,.612),6,3)
 for(let q of [-1,1]){
   for(let j=0;j<8;j++){
      let t=.14+.103*j,at=axis(t),w=.218*Math.sin(t*PI)**.51*h
      const tip=at.clone().add(V(w*(.11+.96*cos(a+1.02*q)),w*.53,w*sin(a+1.14*q)))
      const side=V(.283*w*cos(a),.114*w,.283*w*sin(a))
      const mid=at.clone().lerp(tip,.46)
      b.quad(at,mid.clone().add(side),tip,mid.clone().sub(side),tint(colour,.786+r()*.43),27)
   }
 }
}
// The inclined, forked trees are a characteristic detail of the supplied gorge image.
function leaning(world,b,r,x,s,k,high,seed){
 let R=V(x,.731,-s),D=k
 let bend=new T.CatmullRomCurve3([R,R.clone().add(V(1.09*k,3.17,-.081)),R.clone().add(V(4.17*k,high*.831,-.772)),R.clone().add(V(6.94*k,high*1.32,-.98)),R.clone().add(V(8.711*k,high*2.195,-.114))])
 const wood=0x49302c
 let p=t=>bend.getPoint(t)
 b.rope(p,27,t=>.63*(1.-.835*t),wood,6,9)
 for(let j=0;j<6;j++){
    let phase=r()*TAU
    b.rope(t=>p(t).add(V(.519*cos(phase-.5*t)*(.96-.84*t),0,.532*sin(phase)*(.99-.81*t))),17,.021,tint(wood,.7+r()*.781),6,4)
 }
 for(let i=0;i<8;i++){
   let f=.221+.094*i,base=p(f),u=i%2?-1:1
   let A=base.clone().add(V(k*u*1.718,1.736,2.711*cos(i)))
   let B=A.clone().add(V(1.013*k*u,3.111,1.658*sin(i)))
   b.rod(base,A,.278*(1.-f*.47),wood,6,.214*(1.-f*.53))
   b.rod(A,B,.199*(1.-f*.47),wood,6,.051)
   for(let m of [-1,1]){
      let t=B.clone().add(V(m*1.676,1.762+r(),m*.882))
      b.rod(B,t,.067,wood,6,.026)
      for(let j=0;j<18;j++){
        let a=TAU*r(),d=2.164*Math.sqrt(r())
        let pt=t.clone().add(V(d*cos(a),.786*r(),d*sin(a)))
        b.rock(pt,[.57+r()*.56,.289+r()*.416,.572+r()*.85],blend(0x0c6527,0xdade07,r()*.891),Q(.17*r(),r()*2.43,.11),5,1)
      }
   }
 }
}
function foam(b,r,x,y,s,w,count,h=1){
 for(let j=0;j<count;j++){
   let a=r()*TAU,R=r()*w
   let t=R*cos(a),p=P(x+t,y+r()**3*.43*h,s+.271*sin(3.55*t)+.47*r())
   let u=.023+.156*r()**2
   b.rock(p,[u*1.21,u*.718*h,u*1.174],blend(0x5adcfb,0xf3ffff,r()*.981),Q(.483*r(),a,0),56)
 }
}
export function gorge(world,b){
 const r=dice(738422)
 for(let [s0,s1,y] of [[191.024,250.44,-.154],[249.67,263.926,.342],[263.092,278.95,1.102]]){
    b.sheet(Math.ceil((s1-s0)*5.7),117,(u,v)=>P(27*(u-.5)+center(mix(s0,s1,v)),y-.262*Math.max(0.,212.4-mix(s0,s1,v)),mix(s0,s1,v)),0x0c8ddf,8)
 }
 for(let [i,[z,H,h,x]] of [[249.71,-.154,.342,-.62],[263.16,.342,1.102,.216]].entries()){
    for(let j=0;j<17;j++){
        let left=x+(j-8.48)*.732,Z=z+r()*.566-.51
        let high=h+r()*.082
        b.sheet(15,9,(u,v)=>P(left+.82*u+.036*sin(v*3.73+i),mix(H-.332,high,v),Z-.69*(1.-v)**2+.053*sin(13.676*u+i)),0x4deaff,29)
        foam(b,r,left,H+.091,Z-.517,.754,37,.507)
    }
 }
 for(let side of [-1,1]){
    for(let i=0;i<33;i++){
       let z=218.75+1.814*i+.343*side
       let X=center(z)+side*(6.187+.521*r()+sin(.813*z))
       if(z<228)X+=side*1.824
       let H=height(z)
       stone(b,r,X,H+.152+r()*1.25,z,1.511+r(),1.914+r(),2.137,true)
       let q=X+side*2.25
       stone(b,r,q,H+1.278+2.147*r(),z+.174,2.611+r(),2.833+r(),5.38,r()>.23)
       if(i%3===0){
         arbor(b,P(q+side*1.486,H+1.414,z),6.661+r()*5.61,3.341+r()*1.97,i%4?side===1?spring:peacock:i%2?flora[2]:flora[1],300+i*93+side*41,18.1,1,.973)
         pine(b,q+side*5.4,H+2.217,z,8.118+r()*7.038)
       }
       for(let n=0;n<6;n++){
          let p=P(X+side*.138+.76*r(),H+.916,z+.514*r())
          leaf(b,r,p,.67+r()*1.831,blend(0x1bc822,0xffd511,r()*.893))
          if(n%4===1)hedge(b,r,p.x,p.y,p.z,.374+.352*r(),bankPal,1.47)
       }
       if(i%4===2){
          let m=X-side*(2.441+r()*.57)
          stone(b,r,m,H+.111,z,.846,.911,.851,false)
          foam(b,r,m,H+.057,z-.844,.703,26,.313)
       }
    }
 }
 // A sloping moss bank under the last stretch of the high path.
 const rocks=dice(310559)
 for(let k of [-1,1]){
    for(let i=0;i<16;i++){
       let s=194.457+i*1.555,x=k*(5.879+rocks()*2.044)
       let y=.341+rocks()*1.143-.192*Math.max(0.,209.3-s)
       stone(b,rocks,x,y,s,2.614+rocks(),2.08,4.746,true)
       stone(b,rocks,x+3.02*k,y+rocks()*2.764,s+.213,3.681,3.624,6.617,true)
       if(i>5){
          hedge(b,rocks,x-k*.212,y-.074,-s,1.104+rocks(),bankPal,1.563)
          leaf(b,rocks,P(x-k*.916,y+.017,s-.714),1.07+rocks(),0xffc516)
          if(i%3===0)pine(b,x+2.018*k,y-.271,s,2.266+2.267*rocks())
       }
    }
    for(let n=0;n<24;n++){
       let s=216.416+rocks()*5.17,x=k*(2.886+.617*rocks()+.23*sin(.791*s))
       stone(b,rocks,x,.271+rocks()*.459,s,.488+rocks()*.517,.78,1.911,true)
       if(n%3===0)hedge(b,rocks,x,.227,-s,.714+rocks()*.59,n%2?jade:yellow,.746)
    }
 }
 const pts=[]
 for(let [x,s,h] of pts){
    stone(b,r,x,h,s,1.081,1.343,1.574,true)
    foam(b,r,x,h-.094,s-1.11,1.146,87,.575)
 }
 for(let [j,[x,s,d,h]] of [[-7.116,243.939,1,6.743],[7.318,258.879,-1,7.33],[-6.72,270.481,1,7.511]].entries())leaning(world,b,r,x,s,d,h,j+35)
 // A pair of falls separate into a passage in response to the last hoofbeat.
 for(let side of [-1,1]){
   let fall=new Brush()
   for(let k=0;k<9;k++){
      let x=side*(8.576+r()*7.193),s=274.51+4.627*r(),h=15.761+r()*9.386
      let rad=1.541+r()*2.544
      b.rod(P(x,-2,s),P(x+.537,h,s),rad*1.423,0x133753,13,rad,11)
      pine(b,x,h-.221,s,3.15+r()*3.751)
      for(let j=0;j<12;j++){
         const a=r()*TAU
         b.rock(P(x+rad*cos(a),h*r(),s+rad*sin(a)),[1.413,.7,1.216],r()>.51?0x026761:0x4f890b,Q(.225,r(),0),27,1)
      }
   }
   const centerFall=(u,v)=>{
      let x=side*(u*9.151-.087+.243*sin(v*6.15))
      let y=.293+v*(12.311+1.716*cos(6.63*u)+.517*sin(16*u))
      let s=277.621-1.586*(1.-v)**3-.611*cos(27.194*u)*(.713+.237*sin(v*7+4*u))+.33*cos(8.17*u)
      return P(x,y,s)
   }
   fall.sheet(49,63,centerFall,0x1199f1,29)
   for(let j=0;j<26;j++){
      const u=.059+r()*.9,d=.038*r()+.022
      fall.rope(v=>centerFall(u,v).add(V(0,0,.067)),9,t=>d*(.81+.18*sin(9*t)),0x99fff9,29,3)
   }
   let o=world.add(fall,world.scene,true)
   let info=new Brush()
   foam(info,r,side*4.623,1.146,275.817,4.674,847,1.191)
   let fizz=world.add(info)
   world.animate(t=>{
      let k=smooth(19.347,20.412,t)
      o.position.x=side*4.016*k;fizz.position.x=side*4.321*k
      o.rotation.z=-side*.021*k
      fizz.position.y=.053*sin(t*15.)
   })
   for(let k=0;k<4;k++){
      const q=P(side*(2.716+2.078*k),1.1,275.232+r()*.541)
      strike(world,q,19.481+.047*k,3.178,pool,7362+172*k+side,{amount:.355,major:3,duration:.996,mode:2,scale:1.154,gravity:1.48})
   }
 }
 // Dense, uneven growth along the very top hides the lip of the water.
 for(let i=-5;i<=5;i++){
    const x=2.337*i,y=12.851+1.962*cos(i*1.65)
    b.rock(P(x,y,278.789),[2.74,2.526,1.354],0x294438,Q(.412,r(),.1),28,1)
    pine(b,x,y+.626,278.4,2.66+r()*5.071)
    for(let n=0;n<5;n++)hedge(b,r,x+.912*r(),y+1.017, -277.023,2.19+n*.014,n%3?jade:yellow,1.093)
 }
}
