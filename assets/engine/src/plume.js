import * as T from 'three'
import {V,PI,TAU,sin,cos,dice,mix,clamp,smooth,key,tint,blend,axisX,axisY,axisZ,pulse} from './math.js'
import {Q,Brush} from './craft.js'
import {skin,metal,fibre,silk,enamel,lining,horn,tear,velvet,scale,ember,
 black,indigo,abyss,reef,teal,moss,gem,mint,bronze,fire,gold,nectar,light,
 amber,vermilion,lacquer,rose,ivory,snow,fog,sable,newB,sortColor,spline,at,col,
 section,draw,stroke,blade,sliver,vessel,flare,mirror,cloud,facet} from './form.js'
const colors=[
  [0x5d3c28,0xc68835,0xffde8a,0xfff6ce,0xfffded], // champagne
  [0x12323a,0x5b99a2,0xd7e6d8,0xfff4d2,0xffffeb], // cool ivory
  [0x472220,0xb95016,0xf89118,0xffcc4a,0xffffbc], // amber
  [0x050e1d,0x003042,0x076366,0x11ba9b,0x6bfae7], // kingfisher
  [0x09272a,0x458576,0xc2ccab,0xf7eeae,0xfff5cc], // blue shadow
  [0x9b1402,0xe23b09,0xf57509,0xfebb12,0xffef8e]
]
function lock(b,r,pts,w,palette,phase,quality=2){
 let C=colors[palette],N=quality===2?34:25
 let len=t=>(.204+Math.pow(sin(Math.pow(t,.73)*PI),.691))*(1-.992*t**3)
 let width=t=>w*len(t),thick=t=>w*(.582+.157*cos(t*PI))*len(t)
 let grad=[[0,C[0]],[.172,C[1]],[.459,C[2]],[.721,C[3]],[1,C[4]]]
 let a0=r()*TAU
 b.time=phase
 const net=draw(b,pts,width,thick,(a,t)=>tint(sortColor(grad,t),.937+.081*cos(a*TAU*6+2*t+a0)+.032*cos(TAU*a*15)),fibre,N,quality===2?22:14,axisZ,(a,t)=>1+.071*cos(a*TAU*4-3*t+a0)+.052*cos(a*TAU*9+t+a0))
 for(let k=0;k<(quality===2?16:8);k++){
   let u=.044+k*.38195+r()*.069,add=k%4===0?.217:.081
   let Q=r()-.48,radius=.013+r()*.029
   let path=Array.from({length:N+1},(_,j)=>{
      let v=j/N,d=1.018+add*sin(v*9+a0)*sin(v*PI)+.029
      return net.point(u+Q*.122*v+.017*cos(a0+v*7),v,d).add(V(-w*v*v*.67,w*.56*Q*v*v,w*.231*v*v*sin(k*1.543)))
   })
   stroke(b,path,t=>width(t)*radius,(u,t)=>sortColor(grad,clamp(t+.129*cos(k*1.286))),fibre,N,4)
 }
}
function fringe(b,r,arr,w,palette,phase,many=8){
 let pts=arr.map(p=>V(...p))
 const n=pts.length
 for(let j=0;j<many;j++){
    const k=j/(many-1),a=r(),diff=(r()-.5)
    let c=colors[palette]
    let seq=pts.map((p,i)=>{
       let u=i/(n-1)
       return p.clone().add(V(-.876*w*u*(a+.156),w*(k-.5)*(1.473+.913*u)+.038*sin(j*.431+u*9),diff*w*1.646*(.822+.793*u)))
    })
    b.time=phase
    let radius=w*(.019+.037*r())
    stroke(b,seq,t=>radius*(.217+.93*sin(PI*t)**.412)*(1.-.966*t**3),[[0,c[0]],[.291,c[2]],[1,c[4]]],fibre,26,4)
 }
}
export function mane(){
 const b=newB(),r=dice(96222)
 // A wind-swept crest flowing from between the antlers past the shoulder.
 for(let j=0;j<13;j++){
    let a=TAU*j/13,x=.19-r()*.396,y=.324-.24*r(),z=.256*cos(a)
    let h=.847+.176*sin(a)+.17*r(),L=1.36+.733*r()
    const pts=[[x,y,z*.83],[x-.255,h*.661,z*1.085],[-.649,h*.79,z*1.46],[-.99,h*.713+.089*sin(a),z*1.735],[-L*.794,h*.431+.14*cos(a),z*1.566],[-L*.913,h*.366+.237*sin(a),z*1.28],[-L,h*.475+.163*sin(a),z*1.13]]
    lock(b,r,pts,.133+.083*r(),[1,1,0,3,4,2,1,0,0,1,4,0,1][j],200+r()*97,j%4?1:2)
 }
 // Sideburns and the beard are made of distinct curling locks.
 for(let s of [-1,1]){
   for(let j=0;j<14;j++){
      let t=(j+.5)/14
      let y=.127-.452*t,y1=.322-1.11*t,L=.881+.786*r()+.236*sin(PI*t)
      let d=.643-.15*t+.079*r(),phase=200+88*t
      let end=y1-.297+.31*sin(TAU*t+.941)+.27*r()
      let w=r()*.071+.086
      let path=mirror([[.073-.177*r(),y,.351],[-.242,y+.047,.451],[-.459,y1*.628+.095,d*.904],[-.712,y1+.028*sin(3*t),d],[-.956*L+.23,end+.073*cos(8*t),d*1.026],[-L,end+.218*sin(t*8+1.044),.388+r()*.26]],s)
      let p=[2,1,1,0,3,4,1,1,0,2,1,4,1,3][j]
      lock(b,r,path,w,p,phase,j%2?1:2)
      if(j%4===1)fringe(b,r,path,w,p,phase,10)
   }
   // Long curved guard hairs beyond the shorter neck ruff.
   for(let j=0;j<6;j++){
      let u=j*.2,h=.681-.144*j
      let l=1.479+.659*r()
      let path=mirror([[-.142,.178-u*.373,.403],[-.432,h*.751,.519],[-.774,h+.054*sin(5*u),.617],[-1.073,h-.119+.132*cos(3*u),.643],[-1.384,h-.236,.664],[-1.639,h-.133+.186*sin(7*u),.597],[-l-.113,h-.016+.147*sin(8*u+1.53),.481]],s)
      let p=[0,1,1,2,1,4][j]
      lock(b,r,path,.049+.052*r(),p,206+79*u,2)
      fringe(b,r,path,.123,p,206+79*u,9)
   }
   // Bright white tuft under the chin, pulled aft and down by the rush of air.
   for(let i=0;i<6;i++){
      let y=.241*r(),z=.049+.124*r(),L=.318+.715*r(),h=.729+.243*r()
      let path=mirror([[.64-i*.031,-.307,z*.716],[.514,-.461,z],[.341,-.591-.071*i,z+.051],[.186-L*.321,-h,z+.176],[-L*.671,-h+.061*cos(7*z),z+.249],[-L,-h+.234*cos(i*1.37),z+.211]],s)
      lock(b,r,path,.062+r()*.053,i===4?0:1,100+61*r(),1)
   }
   // Feline whiskers arc softly round the cheek and stream back, never loop over the eyes.
   for(let j=0;j<4;j++){
      let f=j/3
      let path=mirror([[.737,-.116,.214],[.692,-.066+.056*f,.335],[.549,-.089+.089*f,.51],[.324,-.215+.129*f,.64+f*.076],[.131,-.317+.138*f,.693+.119*f],[-.161,-.378+.115*f,.692+f*.214],[-.418-.2*f,-.345+.151*f,.67+f*.193],[-.822-.133*f,-.206+.168*f,.62+f*.241],[-1.224-.09*f,-.341+.245*f,.59+f*.171]],s)
      b.time=400+j*12
      stroke(b,path,t=>(j===1?.027:.008)*(1-.97*t**1.23),[[0,nectar],[.491,ivory],[.991,light]],j===1?metal:fibre,49,j===1?9:5,axisY)
   }
 }
 return b
}
export function train(){
 let b=newB(),r=dice(13277)
 // Each tuft parts from the same croup and ripples with a delay.
 for(let j=0;j<24;j++){
    let t=(j+.5)/24,a=t*TAU,dy=sin(a),dz=cos(a)
    let h=.34+.039*r(),len=1.966+.963*r(),end=.36+.624*dy+.273*r()
    let path=[[.121,.026,.035*dz],[-.246,.154+.139*dy,.101*dz],[-.579,h+.258*dy,.193*dz],[-.934,h+.363*dy+.111*r(),.274*dz],[-1.283,h+.503*dy-.124,.328*dz],[-.728*len,end-.31,.378*dz],[-.888*len,end-.21+.089*dy,.346*dz],[-len,end+.209*cos(5*a),.204*dz+.076*sin(4*a)]]
    const p=[4,1,0,1,3,1,2,1,4,0,1,0,2,1,1,3,3,4,1,2,3,1,1,0][j]
    let w=.118+r()*.111
    lock(b,r,path,w,p,300+34*r()+54*t,j%2?1:2)
    if(j%3===1)fringe(b,r,path,w,p,300+78*t,8)
 }
 return b
}
export function silkStream(){
 let b=newB(),r=dice(71628)
 for(let s of [-1,1]){b.bead([0,0,.585*s],[.137,.124,.047],gold,null,metal,21,11);b.bead([0,0,.626*s],[.089,.084,.044],lacquer,null,enamel,21,11)}
 for(let s of [-1,1])for(let j=0;j<2;j++){
   let h=j*.439
   let path=mirror([[.042,.001,.49],[-.226,.039,.737],[-.793,.14-h*.184,.831],[-1.373,.254-h*.414,.803],[-1.786,.11-h*.46,.761],[-2.313,-.061-.256*h,.862],[-2.884,.079-h*.377,.749],[-3.384-j*.316,.246-h*.434,.647]],s)
   b.time=200+22*j+(s+1)*4
   let size=j?.018:.057
   let {point}=draw(b,path,t=>size*(1+.21*sin(t*PI*5))*(1.-.961*t**9),t=>.015*(1-t**9),j?[[0,bronze],[.52,gold],[1,ivory]]:[[0,0x7f0e22],[.312,0xfb0d10],[.628,0xec0734],[.871,0xdb0923],[1,0xff5e19]],j?metal:silk,63,12)
   for(let k of [0,.5]){
     let pts=Array.from({length:64},(_,i)=>point(k,i/63,1.02))
     stroke(b,pts,t=>.0035*(1.-t**6),light,metal,63,5)
   }
 }
 return b
}
