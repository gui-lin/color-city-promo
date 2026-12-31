import {V,PI,TAU,cos,sin,dice,tint,blend,mix,axisZ} from './math.js'
import {lantern,masonry,roof,roundPass} from './joinery.js'
import {Q} from './craft.js'
// A recessed gateway between close brick walls. A plain limewashed gable rises behind its grey stones.
function rampart(world,b,pen,grove){
 const r=dice(7127),H=6.54,R=1.78,slate=0x605860
 const posts=0x481820,brass=0xe69336,warm=0xffc868
 for(let s of [-1,1]){
    // Horizontal dressed blocks banked up against the actual voussoirs.
    b.block(V(s*(R+7.55),3.31,-2.27),[15.12,6.61,4.397],0x39303b)
    for(let j=0;j<13;j++){
       let x=R
       for(let k=0;x<15.1;k++){
          const w=(k===0&&j%2?.68:1.)*(.856+r()*.424)
          const c=blend(0x424150,0xbf9c7d,.16+.495*r())
          b.block(V((x+w*.5)*s,.258+j*.508,-.018),[w-.016,.488,.238+r()*.042],c,Q(0,r()*.011,r()*.014-.007))
          x+=w
       }
    }
    // Red vertical couplets and matching warm lights seen in the alley study.
    const x=s*2.49
    b.block(V(x,2.19,.182),[.561,3.88,.123],0xc91509,null,9)
    for(let i of [-1,1])b.block(V(x+i*.238,2.19,.253),[.019,3.807,.022],brass,null,9)
    for(let k=-2;k<=2;k++)b.block([x,2.21+k*.72,.269],[.245,.245,.035],brass,Q(0,0,PI/4),1)
    b.rod(V(x,5.219,.233),V(x,5.22,1.477),.064,posts)
    b.rod(V(x,4.943,.233),V(x,5.114,.75),.052,brass,1)
    lantern(world,x,4.365,-1.127,.603,-2,.86)
    for(let j=0;j<11;j++)b.block(V(s*(2.22+j*.784),6.647,.207),[.779,.21,.542],tint(0x635450,.97+.28*r()))
 }
 // A short lit barrel vault, not an ornamental tower.
 roundPass(b,0,2.516,-.081,R,6.54,5.87,0xb36c46)
 for(let j=0;j<24;j++){
    let v=PI*j/24
    let c=blend(0x6e5b49,0xc69b65,.08+.539*r())
    for(let i=0;i<6;i++){
       let a=v+.003,b1=v+PI/24-.003
       let at=(q,z)=>V((R-.036)*cos(q),2.516+(R-.036)*sin(q),z)
       let z=.091-.975*i
       b.quad(at(a,z),at(b1,z),at(b1,z-.96),at(a,z-.96),tint(c,1.06+r()*.337))
    }
 }
 // Recessed brickwork inside the arch catches a strip of amber uplight.
 const mason=dice(74636)
 for(let side of [-1,1]){
   for(let row=0;row<8;row++){
      const y=.15+.314*row
      for(let col=0;col<=8;col++){
         const z=-.371-.711*col+.351*(row%2)
         const l=Math.min(-.002,z+.347),h=Math.max(-5.791,z-.349)
         if(l-h<.033)continue
         b.block([side*1.772,y,(l+h)/2],[.075,.301,l-h],blend(0x674841,0xcf9a62,.12+mason()*.88),null,1)
      }
   }
   for(let r=0;r<6;r++){
      let z=-.519-r*.923
      b.block([side*1.649,.074,z],[.172,.199,.917],r%2?0x724733:0x925947)
      b.block([side*1.537,.092,z],[.073,.084,.734],0xf3ae43,null,45)
   }
   for(let j of [.02,-5.624]){
      for(let k=0;k<10;k++){
         let a0=k*.15708,a1=a0+.153
         let pt=(a,r)=>[side*Math.cos(a)*r,2.515+Math.sin(a)*r,j]
         b.beam(pt(a0,1.673),pt(a1,1.673),.118,.113,k%2?0xda9846:0xb47844)
      }
   }
 }
 b.block(V(0,5.414,-.21),[3.56,2.249,.542],0x3b3743)
 for(let j=0;j<4;j++)for(let k=-2;k<=2;k++){
   let w=.714
   b.block(V(k*w,4.713+j*.511,.088),[w-.021,.494,.077],tint(slate,.81+r()*.42))
 }
 b.block(V(0,5.014,.184),[2.652,.761,.141],0x713e16)
 b.block(V(0,5.014,.268),[2.56,.661,.078],0xa30504,null,9)
 for(let k=-2;k<=2;k++)b.bead([k*.45,5.02,.321],[.081,.081,.027],0xffcf40,null,1)
 b.block(V(0,6.608,-.151),[14.82,.166,.641],0x7c6b55)
 b.block(V(0,8.129,-2.511),[11.537,3.103,4.464],0x948386)
 for(let j=-24;j<=24;j++){
    b.block(V(j*.248,9.547,-.198),[.137,.214,.694],0x574331)
    b.bead(V(j*.248,9.54,.162),.081,0xffc043,null,45,6,3)
 }
 roof(b,0,9.865,2.408,6.618,3.284,1.926,0xa37535)
 for(let s of [-1,1]){
   for(let j=0;j<11;j++){
      let z=3.02+j*4.687,h=3.49+.632*r()+1.769*(j===0)
      let x=s*(5.066+.837*(j===0)+.113*r())
      b.block(V(x+s*1.79,h*.5,z),[3.65,h,4.721],tint(slate,.826+.236*r()))
      for(let row=0;row<h/.353;row++){
         let c=tint(0x504c55,.654+.484*r())
         for(let k=0;k<5;k++)b.block(V(x-s*.064,.175+.352*row,z+(k-2)*.939+.074*(row%2)),[.19,.339,.924],tint(c,.878+.282*r()))
      }
      // Grey tiled gables face one another across the narrow path.
      for(let m of [-1,1]){
         let x0=x+s*1.62
         b.sheet(4,4,(u,v)=>V(x0+2.209*m*(1-v),h+.15+1.09*v**1.63,z+4.697*(u-.5)),0x273b4b)
         for(let k=0;k<14;k++)b.rope(v=>V(x0+2.207*m*(1-v),h+.167+1.09*v**1.63,z-2.17+.333*k),5,.075,0x426774)
         b.rod(V(x0+2.176*m,h+.131,z-2.34),V(x0+2.176*m,h+.131,z+2.34),.138,0x553131)
      }
      b.rod(V(x+s*1.605,h+1.356,z-2.34),V(x+s*1.605,h+1.356,z+2.34),.107,0x473e31)
      if(j===0)continue
      b.block(V(x-s*.17,1.318,z-.416),[.165,2.639,1.86],posts)
      for(let m of [-1,1]){
          b.block(V(x-s*.269,1.274,z-.412+m*.489),[.092,2.41,.881],0x8f3215)
          for(let n=-2;n<=2;n++)b.block(V(x-s*.324,1.276,z-.412+m*.489+n*.177),[.045,2.34,.021],0x511925)
          for(let h of [.42,1.113,2.198])b.block(V(x-s*.345,h,z-.412+m*.489),[.071,.068,.878],posts)
          b.sheet(2,2,(u,v)=>V(x-s*.369,1.743+(v-.5)*.817,z-.412+m*.489+(u-.5)*.815),0xfa4727,72)
          b.bead(V(x-s*.393,1.341,z-.41+m*.176),.086,brass,null,1)
      }
      b.rod(V(x,3.236,z-1.6),V(x-.888*s,3.236,z-1.6),.054,brass)
      lantern(world,x-.751*s,2.57,1.6-z,.36,-3,.671)
      let v0=x-s*.29
      if(j%3!==0){
          b.block(V(v0,1.86,z+1.108),[.172,1.277,1.022],0xff942d,null,45)
          for(let i=-3;i<=3;i++)b.block(V(v0-.136*s,1.86,z+1.106+.159*i),[.081,1.349,.04],posts)
          for(let i=-2;i<=2;i++)b.block(V(v0-.139*s,1.86+.301*i,z+1.111),[.081,.051,1.078],posts)
      }
   }
   for(let j=0;j<7;j++){
      let z=1.73+j*7.9
      let w=7.84+2.51*r()
      const pal=j%3===0?[0x061d27,0x007463,0xf4a338]:[0x451125,0xb73016,0xffc027]
      grove(b,s*(j===0?7.917:7.386+r()),1.69,z,w,pal,7)
   }
   for(let i=0;i<20;i++)b.block(V(s*4.738,.183,1.474+i*2.523),[.713,.371,2.504],tint(0x69636c,.783+.497*r()))
 }
 // A few lamps visible through the tunnel before the lane comes into view.
 for(let s of [-1,1])for(let z of [-8.78,-13.68,-18.58]){
    b.rod(V(4.188*s,0,z),V(4.188*s,4.13,z),.091,posts)
    b.rod(V(4.188*s,4.11,z),V(3.33*s,4.11,z),.064,brass)
    lantern(world,3.56*s,3.267,-z,.473,-2,.886)
 }
}
import {tree,hedge} from "./park.js"
const gold=0xffda22,red=0xff1408
export function knot(b,x,y,z,w){
 for(let m of [-1,1]){
   for(let j=0;j<4;j++){
     const h= (j+1)*w*.17
     b.rope(t=>V(x+h*sin(t*TAU),y+h*cos(t*TAU)*(m*.16+1),z+.031*sin(t*TAU*2)),12,w*.051,j%2?0xf61107:0xe83213,9)
   }
   for(let j=0;j<4;j++)b.rod(V(x+m*.19*w,y-.45*w,z),V(x+m*w*(.16+.057*j),y-w*(1.51+.047*j),z),w*.046,j===2?gold:red,9)
 }
 b.block(V(x,y,z+.022),[.665*w,.665*w,.066],gold,Q(0,0,.785),9)
 b.block(V(x,y,z+.066),[.57*w,.57*w,.053],red,Q(0,0,.785),9)
 b.hoop(V(x,y,z+.101),.154*w,.025*w,gold,axisZ,9,12)
}
function drape(world,b,start,end,height,n,R,side=false){
 function line(u){
   let [x,z]=[mix(start[0],end[0],u),mix(start[1],end[1],u)]
   return V(x,height-(.76+R)*sin(PI*u),z)
 }
 b.rope(line,n*3,.024,0x370e18,0,4)
 for(let i=0;i<n;i++){
   let p=line((i+.5)/n)
   if(i%2===1&&side)knot(b,p.x,p.y-.63,p.z,.409)
   else lantern(world,p.x,p.y-(R+.184),-p.z,R,-3,R+.213)
 }
}
export function fort(world,b,pen){
 const r=dice(181121)
 rampart(world,b,pen,(b,x,y,z,h,pal,n)=>tree(b,r,x,y,z,h,pal,n,.82))
 b.block([0,-.14,15.1],[24,.187,80.],0x36112b,null,70)
 for(let i=-21;i<83;i++){
   let z=i*.683
   for(let j=-7;j<=7;j++){
     let side=Math.abs(j)
     let x=j*.776
     let c=side<2?0x995642:side>4?0x5b4657:i%6===0?0xaa796f:0x725465
     b.block([x,.019*r()-.047,z],[.767,.078,.669],tint(c,.77+r()*.29),Q(0,.006*cos(i*j),0),70)
     if(side===5)b.block([x+Math.sign(x)*.317,.016,z],[.061,.011,.621],0xf08543,null,1)
   }
 }
 for(let j=0;j<10;j++){
    let z=8.57+j*4.41,h=7.734+.438*sin(j*5.86)
    let end=4.871
    drape(world,b,[-4.871,z],[end,z-.574],h,13,j%3===0?.356:.274,j%2===0)
    for(let s of [-1,1]){
       let add=s*.482
       b.rod([s*4.207+add,.051,z],[s*4.207+add,h+.146,z-.261],.076,0xaa3a0e)
       b.bead([s*4.207+add,h+.178,z-.262],.134,0xffbc29,null,9)
       let fn=u=>V(s*(3.724-.368*sin(PI*u))+add,4.997+.318*sin(PI*u),z+4.318*u)
       b.rope(fn,14,.037,0x571421)
       for(let l=0;l<21;l++)b.bead(fn(l/21),l%3===1?.066:.038,l%4===0?0xff1e0a:0xffb832,null,45,6,4)
       for(let l=0;l<3;l++){
         let p=fn((l+.45)/3)
         lantern(world,p.x,4.179+sin(l*2.16)*.107,-p.z,l===1?.417:.291,-3,p.y-4.19)
       }
       let p=s*(j===0?3.807:3.574)+add
       knot(b,p,2.081,z+1.034,.534)
       b.rod([p,3.818,z+1.035],[p,2.32,z+1.035],.025,0xcc3416)
       for(let l=0;l<6;l++){
         let d=3.798+r()*.198
         b.bead([d*s+add,.498,z+l*.67],.0627,0xffb432,null,45,7,4)
       }
    }
 }
 for(let k of [-1,1]){
   // Paired vertical standards, long red lanterns and gold filigree.
   let z=1.673,x=k*4.299
   b.rod([x,0,z],[x,6.23,z],.104,0xca2c0a)
   b.bead([x,6.251,z],.2,0xff9b0b,null,1)
   for(let j=0;j<3;j++){
     lantern(world,x,2.61+1.303*j,-z-.15,.683-j*.026,-1,.782,j===1)

   }
   for(let i=0;i<3;i++){
     const p=k*(2.767+.652*i)
     b.block([p,.308,z],[.663,.577,.677],0x8c1a1a)
     hedge(b,r,p,.457,z,.646,[0xb90a25,0xff4212,0xffd834])
   }
   for(let i=0;i<15;i++){
      let z=i*2.274+3.143
      b.block([k*3.947,.138,z],[.406,.229,.429],0xa83a13)
      b.bead([k*3.947,.342,z],[.164,.223,.164],0xff931f,null,45,8,5)
   }
 }
 let s=new (b.constructor)()
 for(let j=0;j<800;j++){
    const x=(j%2?1:-1)*(2.728+1.276*r()),y=6.741*r(),z=r()*42-8.71
    let h=.009+.018*r()
    s.rock([x,y,z],[h,h*1.46,h],j%2?0xffcf53:0xff811e,Q(r(),r(),r()),45)
 }
 let spark=world.add(s)
 world.animate(t=>{
    spark.position.set(.285*sin(t*3.17),(t-20)*.556,.381*cos(t*2.81))
    spark.visible=t>19.273
 })
}
