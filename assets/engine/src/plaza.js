import * as T from 'three'
import {V,P,PI,TAU,sin,cos,mix,tint,blend,dice,axisX,axisY,axisZ,clamp,smooth} from './math.js'
import {World,Brush,Q} from './craft.js'
import {tree,hedge,yellow,peach,jade,city} from './park.js'
import {lantern} from './joinery.js'
const blue=0x0d1b4e,lapis=0x2c5b91,cream=0xffedc6,wheat=0xfec98b,crimson=0xed0511,cinn=0xa00022,amber=0xffb416
// Neutral exhibition pavilion for the lens test. Replace with the closing landmark.
function hall(world,b,r){
 b.block([0,.28,-1],[21.96,.45,9.79],0xd8ae70)
 for(let j=0;j<5;j++)b.block([0,.119+.094*j,4.78-.279*j],[12.7-.65*j,.173,.529],cream)
 b.block([0,3.62,-2.63],[19.883,6.39,5.15],0x131e50)
 for(let i=-13;i<=13;i++){
   const x=i*.736,top=8.335+1.28*cos(x*12.07/22.49)+.34*sin(x*36.67/22.49)
   b.block([x,(top+.5)*.5,.816],[.122,top-.5,.611],i%3?0xf8ce77:0xe87447,null,9)
   if(i<13)for(let j=0;j<6;j++){
      const high=(top-.807)/6
      b.block([x+.364,.531+high*(j+.5),.111],[.632,high-.096,.144],
        (i+j+120)%7===1?0xffbc34:blend(0x086b83,0x0a234f,.168+.77*r()),null,(i+j+120)%7===1?45:1)
   }
 }
 const wave=(u,v,dy)=>V((u-.5)*22.49,dy+8.41+1.28*cos((u-.5)*12.07)+.34*sin((u-.5)*36.67)+v*1.11,2.3-9.3*v)
 b.sheet(23,120,(u,v)=>wave(u,v,0),0x027eaa,1)
 for(let j=0;j<=60;j++){
   b.rope(v=>wave(j/60,v,.038),12,j%4===0?.041:.024,j%4===0?0xffc244:0x00c9b2,1,5)
 }
 b.rope(u=>wave(u,1,.05),115,.13,amber,1,8)
 b.sheet(9,110,(u,v)=>{const p=wave(.037+.926*u,.242,-.11);p.y=mix(6.18,p.y,v);return p},0x0f204b,1)
 for(let j=0;j<3;j++)b.rope(u=>wave(u,0,-.127*j),107,.103,j===1?amber:lapis,1,7)
 b.block([0,3.433,1.66],[9.773,.182,3.192],cinn)
 b.block([0,3.541,1.66],[9.862,.088,3.203],amber,null,45)
 for(let j of [-4,-3,3,4])b.rod([j,.42,2.865],[j,3.5,2.865],.122,cream,1,.089)
}
const deep=[0x023039,0x007852,0x90c321]
const poplar=[0x094b33,0x65a841,0xf3db0c]
const maple=[0x6c0724,0xe41024,0xffb32b]
const sunPal=[0x7d271a,0xff8802,0xffe75c]
const bronze=0x954620
function apartments(b,r){
 // Low cream wings are close to the square. Taller residential slabs flank
 // the roofline at different depths, stepping down to the skyline on the right.
 for(let k of [-1,1]){
   for(let j=0;j<3;j++){
      let z=-(j*9.361)+5.937
      let x=(16.811+j*.448)*k
      let h=5.061+(k===1?0:1.463)+1.215*j
      b.block([x,h*.5,z],[6.537,h,8.524],0xb5afb9,null,9)
      b.block([x,h+.129,z],[6.736,.306,8.7],k===1?0xb81438:0x9891ad,null,9)
      b.block([x,h+.272,z],[6.77,.065,8.8],k===1?0xdc1d47:0x9db4c7,null,4)
      // Eaves, parapet caps, small rooftop plant and narrow stair cores.
      const trim=k===1?0xf32f51:0xe5d8be
      const edge=k===1?0x891b3d:0x676797
      for(let a of [-1,1]){
         b.block([x+3.311*a,h+.36,z],[.137,.287,8.827],trim,null,4)
         b.block([x+3.311*a,h+.513,z],[.16,.082,8.821],edge,null,1)
         b.block([x,h+.362,z+a*4.349],[6.776,.296,.157],trim,null,4)
         b.block([x,h+.53,z+a*4.349],[6.837,.049,.173],edge,null,1)
         for(let g=0;g<6;g++)b.block([x+a*(.21+g*.516),h+.315,z],[.033,.026,8.526],edge)
      }
      for(let d=0;d<4;d++){
         let xx=x+k*(.017+.692*d),zz=z-.646+1.141*cos(d*1.02+3.932*j)
         b.block([xx,h+.48,zz],[.544,.373,.764],0x94a8b6)
         for(let m of [-1,0,1])b.block([xx+.151*m,h+.688,zz],[.072,.076,.697],0x183654)
      }
      b.block([x+1.64*k,h+.67,z+2.67],[1.356,.757,.991],0xefe8d4)
      b.block([x+1.64*k,h+1.109,z+2.67],[1.466,.16,1.138],edge)
      for(let f=0;f<5+j;f++){
         let y=(f+.511)*h/(5+j)
         b.block([x-3.318*k,y-.383,z],[.164,.144,8.619],0xe1c2ae)
         b.block([x,y-.37,z+4.303],[6.679,.161,.219],0xe3c8bd)
         for(let i=-3;i<=3;i++){
            let hue=r()>.632?0xffca63:0x0b2451
            let hue2=r()>.54?0xff9238:0x083062
            b.block([x+.895*i,y,z+4.336],[.711,.614,.171],hue,null,hue===0xffca63?45:1)
            b.block([x-3.304*k,y,z+1.164*i],[.146,.614,.883],hue2,null,hue2===0xff9238?45:1)
            b.block([x+.895*i,y,z+4.432],[.044,.669,.051],0x5c3243)
            b.block([x-3.403*k,y,z+1.164*i],[.056,.643,.048],0x462c47)
         }
      }
   }
   for(let i=0;i<13;i++){
      let x=k*(20.848+1.457*i),z=-6.34+.198*i,h=6.14+.814*cos(i*.328)
      tree(b,r,x,.115,z,h,i%4?deep:poplar,6,.97)
      b.block([x,1.283,z-5.614],[1.58,2.586,3.126],0xac6747)
      b.block([x,2.816,z-5.614],[1.679,.27,3.28],0x312645)
   }
   for(let j=0;j<10;j++){
      let x=k*(14.457+j*6.721)
      let h=k<0?10.248+3.478*r():8.927+3.536*r()
      city(b,r,x,-16.731-6.921*r(),h,6.091+r()*.541,5.238,1.576)
   }
 }
 for(let j=-12;j<=12;j++){
   let x=j*5.739
   let h=10.001+4.091*r()-Math.exp(-.37*Math.abs(j))*4.328
   city(b,r,x,-32.-r()*5.836,h,4.482+r()*1.341,5.642,1.61)
 }
}
function lampPost(b,x,y,z,k){
 const h=4.161*k
 b.rod([x,y,z],[x,y+h,z],k*.066,cream,4,k*.047)
 b.rod([x,y,z],[x,y+.553*k,z],k*.143,bronze,1,k*.119)
 b.hoop(V(x,y+h,z),k*.643,k*.043,0xffb72e,axisY,1,23)
 b.bead([x,y+h+.142*k,z],[.212*k,.262*k,.212*k],0xffd56a,null,45,12,8)
 for(let i=0;i<12;i++){
    let u=i*TAU/12
    let a=x+.616*k*cos(u),d=z+.616*k*sin(u)
    b.rod([x,y+h-.34*k,z],[a,y+h,d],.018*k,amber,1,.025*k,4)
    b.bead([a,y+h+.054*k,d],.112*k,0xffdf97,null,45,10,7)
 }
}
function flowers(world,b,r){
 const z=7.998
 b.rod([0,.03,z],[0,.297,z],2.857,0xb77951,1,2.827,74)
 b.rod([0,.298,z],[0,.364,z],2.831,0x295132,4,2.823,74)
 b.hoop(V(0,.298,z),2.856,.048,0xfdd363,axisY,45,98)
 for(let j=0;j<1174;j++){
    let a=j*2.399963,rad=Math.sqrt((j+.7)/1174)*2.738
    let x=rad*cos(a),d=rad*sin(a),p=.43+.2*(1-rad/2.739)+r()*.052
    let leaf=rad<.697||rad<1.85+.79*Math.cos(6*a)
    let c=Math.abs(rad-.68)<.133||Math.abs(rad-1.22)<.109||rad>2.571?0xffbf0a:leaf?0xe40519:0x138937
    b.rock([x,p,z+d],[.124,.096+r()*.087,.133],tint(c,.866+r()*.616),Q(0,a,r()),c===0x138937?5:4)
 }
}
function avenue(world,b,r){
 b.block([0,-.103,17.764],[86.43,.139,66],0x382b58,null,70)
 for(let j=0;j<33;j++){
   let z=4.991+j*1.225,w=z<9?11:6
   for(let h=-w;h<=w;h++){
      let x=h*1.245
      let col=blend(0x713f55,0xd59662,.31+.317*r())
      b.block([x,-.063,z],[1.233,.119,1.212],col,null,73)
   }
 }
 for(let k of [-1,1]){
    let s=k*6.187
    b.block([s,.113,22.547],[.283,.296,33.711],0xd0bda1)
    b.block([s,.197,22.516],[.32,.063,33.771],0xffbc51,null,45)
    b.block([9.756*k,.054,22.681],[6.942,.149,36.067],0x045337)
    for(let i=0;i<26;i++){
        let z=6.411+1.317*i
        hedge(b,r,k*(6.751+.311*r()),.183,z,.881+r()*.267,i%5===0?maple:jade,1.164)
        hedge(b,r,k*(9.13+1.017*r()),.116,z,1.732+r()*.467,i%3===0?poplar:jade,1.232)
        b.bead([5.97*k,.25,z],[.132,.158,.13],0xffac33,null,45,7,5)
        if(i%3===1){
          let x=k*5.629
          b.rod([x,.0,z],[x,.423,z],.216,cinn,4,.337,9)
          b.hoop(V(x,.416,z),.327,.035,amber,axisY,1,14)
          hedge(b,r,x,.409,z,.526,i%2===1?sunPal:maple,1.17)
        }
    }
    for(let i=0;i<13;i++){
       let z=2.43+i*3.471
       if(i<11){
         let h=3.66+r()*2.118
         tree(b,r,k*(8.46+.739*r()),.21,z+.942,h,i%3===0?deep:i%4?poplar:jade,9,.793)
       }
       tree(b,r,k*(11.592+r()*.811),.211,z,4.638+3.67*r(),i%3===0?poplar:deep,8,.863)
       if(i>3&&i%2===1)tree(b,r,15.6*k,.212,z,7.134+r()*2.27,i%4===1?maple:jade,7,1.066)
    }
    for(let j=0;j<4;j++)lampPost(b,k*7.448,.115,11.336+j*7.822,j>1?1.194:1.062)
    for(let i=0;i<8;i++){
       const z=15.931+4.288*i,x=k*5.772
       let h=3.681+.412*cos(.82*i)
       b.rod([x,.17,z],[x,h,z],.082,0x992b1a,4,.065,10)
       b.rod([x+.234*k,h,z],[x-.836*k,h,z],.054,0x8b2512,4,.05)
       b.bead([x,h+.089,z],.092,amber,null,45)
       lantern(world,x-.62*k,h-.776,-z,.472,-1,.767)
       b.rod([x-.242*k,h-.01,z],[x-.242*k,h-1.821,z],.023,bronze,1)
       for(let n=0;n<4;n++){
          const pos=[x-.241*k,h-.458-.367*n,z]
          b.bead(pos,[.152,.161,.149],n%2?amber:crimson,null,41,12,8)
       }
    }
 }
}
export function plaza(world,b,pen){
 const r=dice(373793)
 const main=world.group(),group=new World(main,world.material)
 const facade=new Brush()
 hall(group,facade,r)
 group.add(facade,main,true)
 main.scale.x=1.118
 world.animate((t,s)=>group.update(t,s))
 apartments(b,r)
 avenue(world,b,dice(534812))
 flowers(world,b,r)
}
