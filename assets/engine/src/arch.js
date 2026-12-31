import {V,P,PI,TAU,cos,sin,axisX,axisY,axisZ,tint,blend,dice,smooth,mix} from './math.js'
import {Q,Brush} from './craft.js'
import {glazedRoof,brackets,ridgeBeast} from './temple.js'
import {lantern,rail,pine,plum,grove,gingko} from './joinery.js'
import {arbor,flora} from './florist.js'
const gilt=0xffae16,tile=0x008881,lapis=0x026aaa,stone=0xce9983,green=0x036461,bronze=0xa95123,navy=0x112763
// Replace the carved insets and the gate profile together for each commission.
export function arch(world,b,pen){
 const r=dice(587201)
 function panel(x,y,z,w,h){
   const T=w>h,s=Math.min(w,h)*.221
   for(let i=-2;i<=2;i++){
     const p=V(x+(T?.161*i*w:0),y+(T?0:.175*i*h),z+.019)
     b.block(p,[s,s,.042],gilt,Q(0,0,PI/4),1)
     b.bead(p.clone().add(V(0,0,.029)),[s*.32,s*.32,.019],tile,null,1,9,6)
   }
 }
 function block(x,y,z,w,h,d,c,k=1){
    b.block([x,y,z],[w,h,d],c,null,k)
 }
 for(let sign of [-1,1])for(let center of [true,false]){
    const H=center?8.83:6.49,w=center?1.495:1.234,X=sign*(center?2.995:7.797)
    for(let [j,[k,y,h]] of [[1.388,.28,.572],[1.528,.59,.139],[1.205,.858,.434],[1.382,1.141,.19],[1.255,1.331,.204],[1.591,1.558,.291],[1.42,1.764,.19]].entries()){
       block(X,y,0,w*k,h,1.539*k,[0x754956,stone,0x917569,0xefd79e,stone,0xffdf90,0x9d6357][j])
    }
    block(X,(H+1.851)*.5,0,w,H-1.843,1.498,center?lapis:tile)
    block(X,(H+1.93)*.5,.747,w*.84,H-1.937,.074,green)
    for(let k of [-1,1]){
       block(X+k*w*.431,(H+1.803)*.5,.78,.078,H-1.8,.13,gilt)
       block(X+k*w*.322,(H+1.803)*.5,.79,.043,H-1.8,.085,0x20ccc4)
       block(X+k*w*.504,(H+1.821)*.5,.548,.064,H-1.8,.049,0xffbe57)
    }
    let top=H-(center?.975:.67)
    block(X,(top+2.161)*.5,.812,w*.566,top-2.161,.111,bronze)
    block(X,(top+2.161)*.5,.88,w*.506,top-2.24,.05,navy)
    panel(X,(top+2.161)*.5,.92,w*.467,top-2.291)
    for(let Y of [1.957,top+.172]){
      block(X,Y,0,w*1.077,.28,1.71,green)
      for(let k of [-1,1])block(X,Y+.141*k,0,w*1.091,.051,1.777,gilt)
      for(let j=-2;j<=2;j++)b.bead([X+j*w*.182,Y,.897],[.092,.084,.047],j%2?gilt:0x3de9dc,null,1,8,5)
    }
    for(let k=-2;k<=2;k++){
       let y=H+.03*k
       block(X,y+.149*k,0,w+.491+.137*k,.23,1.994+.164*k,k%2?lapis:gilt)
    }
 }
 for(let j=-1;j<=1;j++){
   const tall=j===0,x=j*5.472,H=tall?6.858:5.536,R=tall?2.326:1.843,top=tall?10.451:7.681
   const wide=tall?7.58:5.9
   block(x,(H+top-.207)/2,0,wide,top-H-.207,1.432,green)
   for(let i=0;i<6;i++){
      let y=H+(top-H-.313)*(i/6)
      block(x,y+.132,0,wide+.059,.106,1.533,i%2===1?tile:gilt)
      if(i%2===1)for(let k=-5;k<=5;k++){
         const X=x+wide*k*.087
         b.block(V(X,y-.142,.77),[.191,.191,.074],i===3?0x06b6ca:gilt,Q(0,0,PI/4),1)
      }
   }
   const archPoint=(u,z,d=0)=>V(x-R*cos(PI*u),H-(tall?1.278:1.054)*(1.-sin(PI*u))+.023*cos(21*u)+d,z)
   for(let h of [-1,1]){
      b.sheet(4,44,(u,v)=>{let p=archPoint(u,h*.664);p.y=mix(p.y,H+.16,v);return p},(u,v)=>blend(navy,tile,v))
      for(let k=0;k<3;k++)b.rope(u=>archPoint(u,h*.683,.108*k),39,k===0?.074:.044,k===1?0x00d2cf:gilt,1,5)
      for(let k=0;k<21;k++){
         let p=archPoint((k+.1)/21,h*.692,-.036)
         b.bead(p,[.064,.079,.084],k%2?gilt:green,null,1,7,5)
      }
   }
   b.sheet(3,41,(u,v)=>archPoint(u,(v-.5)*1.326),bronze)
   let y=H+(tall?.991:.532),w=tall?3.742:2.973,h=tall?1.301:.65
   block(x,y,.78,w+.17,h+.13,.214,bronze)
   block(x,y,.89,w+.047,h+.036,.169,gilt)
   block(x,y,.965,w,h,.082,navy)
   panel(x,y,1.017,w-.093,h-.055)
   for(let k=-4;k<=4;k++)brackets(b,x+wide*k/9.6,top-.1,1.063,tall?.991:.69,k,green)
   glazedRoof(b,r,x,top+.081,0,tall?5.812:4.124,tall?2.384:1.633,tall?1.513:1.081,tall?3.28:2.412,tall?1.11:.882,tall?0xffb40a:tile,1)
 }
 for(let s of [-1,1]){
    for(let i=0;i<4;i++){
       let x=s*(10.422+i*4.901)
       block(x,1.912,0,5.05,3.924,1.026,0xc68767)
       block(x,3.927,0,5.05,.335,1.623,lapis)
       for(let k=0;k<19;k++)b.rod([x-2.413+k*.262,4.112,.811],[x-2.413+k*.262,4.521,0],.123,tile)
       block(x,4.517,0,5.051,.129,.24,gilt)
       if(i)pine(b,x,0,1.9,7.978+r()*3.516)
    }
    for(let [z,k,m,f,a] of [[10.89,1,6.531,3.574,7.23],[5.478,2,7.392,3.831,10.09],[-5.184,4,6.545,3.449,8.1],[-10.728,0,7.942,4.39,10.19],[-16.839,5,6.731,3.31,9.578],[-18.48,1,8.319,3.31,14.988]]){
        let X=s*a+.422*sin(4.18*z),h=m+.371*sin(z+s)
        arbor(b,V(X,.077,z),h,f,flora[(k+(s<0?0:2))%6],Math.round(z*745+896*s),3.88,1)
        b.rod([X,0,z],[X,.352,z],.981,0xd18a51,1,.891,14)
        for(let j=0;j<2;j++){
           lantern(world,X-s*(.947+j*.751),3.684+(j-1)*.773+sin(z),-z-.311*j,.38+.203*r(),0,1.461,j===0)
        }
    }
    for(let j=1;j<=7;j++){
       let z=11.21-j*4.393
       let x=s*4.918
       if(Math.abs(z)<4.6)continue
       block(x,.268,z,.621,.536,.621,stone)
       block(x,.656,z,.359,.438,.372,navy)
       b.bead([x,1.024,z],[.282,.331,.282],0xff3905,null,41,11,8)
       block(x,1.376,z,.78,.086,.781,tile)
       b.bead([x,1.51,z],.126,gilt,null,1)
    }
 }
 b.style(0,0)
 b.sheet(52,14,(u,v)=>V(58*(u-.5),-.018,15.31-v*38.24),0xff9718,7)
 for(let j=-12;j<15;j++)for(let k of [-1,1]){
   block(k*2.226,.014,-1.223*j,.152,.047,1.212,0xffdaa1)
   block(k*2.31,.011,-1.223*j,.046,.052,1.216,0xf67314)
 }
}
