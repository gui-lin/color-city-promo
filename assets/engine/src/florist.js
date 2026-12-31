import * as T from 'three'
import {V,P,mix,cos,sin,TAU,PI,dice,smooth,axisX,axisY,axisZ,blend,tint,clamp} from './math.js'
import {Brush,Q} from './craft.js'
import {lane,lamp,red,brick,pine,straw,silk,wood,gold,ink,jade,arrival} from './dynasty.js'
export const flora=[
 [0x821a31,0xee201f,0xff6811,0xffbe22,0xffe08a],
 [0xaf3b13,0xfd8406,0xffae00,0xffdb13,0xffefa8],
 [0xa6003b,0xef0061,0xff217f,0xff66ab,0xffdfcf],
 [0x333383,0x661ce6,0x9d39ff,0xdd64ff,0xf4c1ff],
 [0x024941,0x008757,0x19c262,0x98eb31,0xfffb7c],
 [0x6f2055,0xea4a70,0xff939e,0xffc8bb,0xfff4df],
 [0x08295e,0x135194,0x0766de,0x00cffa,0xa7ffff]
]
export function arbor(b,center,h,r,pal,seed,when,detail=1,spread=1,speed=.087){
   const pr=dice(seed)
   const trunk=tint(0x4b2130,.8+pr()*.51)
   let side=center.x>0?-1:1
   const top=center.clone().add(V(side*.21*h/4,h*.58,r*(pr()-.5)*.24))
   const po=(m)=>center.clone().lerp(top,m).add(V(.26*sin(TAU*m+.6),0,.18*cos(TAU*m+.3)))
   b.style(when+.02,6)
   b.rope(po,6,j=>(.073-.046*j)*h,trunk,6,9)
   for(let i=0;i<6;i++){
      let a=i*.971
      let rt=po(.03).add(V(.181*cos(a),0,.181*sin(a)))
      let base=rt.clone().add(V(.63*cos(a),-.21,.63*sin(a)))
      b.rod(po(.34),rt,.17,trunk,6,.245);b.rod(rt,base,.215,trunk,6,.04)
   }
   const pH=(p)=>when+speed*p.distanceTo(top)+.018*(p.y-top.y)
   let branches=detail?9:5
   for(let j=0;j<branches;j++){
      let ang=TAU*(j+.17*pr())/branches,rad=.51+.3*pr()
      let target=top.clone().add(V(rad*cos(ang)*r*spread,h*(.245+.138*pr()),rad*sin(ang)*r))
      let p=po(.72+pr()*.27),q=p.clone().lerp(target,.57).add(V(0,h*(pr()*.11-.11),0))
      let q2=q.clone().lerp(target,.55).add(V(.16,-.17,-.13))
      b.rod(p,q,.181*h/5,trunk,6,.128*h/5)
      b.rod(q,q2,.131*h/5,trunk,6,.073*h/5)
      b.rod(q2,target,.074*h/5,trunk,6,.034)
      let count=detail?8:4
      for(let k=0;k<count;k++){
         let a=k*2.418+pr()*.3
         let reach=k===0?0:(k===1?-.73:.28+pr()*.27)
         let c=target.clone().add(V(cos(a)*r*reach*spread,(pr()-.51)*r*.32,sin(a)*r*reach))
         if(k===1)c=top.clone().lerp(target,.393).add(V(0,h*.204,0))
         if(k===0)c.y+=h*.067
         if(k>0&&k<5){
           let root=q2.clone().lerp(target,pr())
           let elbow=root.clone().lerp(c,.529).add(V(.091,-.174,0))
           b.rod(root,elbow,.062,trunk,6,.036)
           b.rod(elbow,c,.039,trunk,6,.019)
         }
         let mult=(.68+pr()*.65)*(detail?1:1.4)
         let width=(.19+pr()*.139)*r*mult,depth=(.141+.141*pr())*r*mult
         let ht=(.095+pr()*.117)*r*mult
         let tintN=clamp(Math.floor((c.y-center.y)/h*8-5+pr()*1.7),0,3)
         let col=blend(pal[tintN],pal[Math.min(4,tintN+1)],pr()*.61)
         b.time=pH
         b.rock(c,[width*spread,ht,depth],col,Q(pr()*.15,a,(pr()-.52)*.34),5,detail?1:0)
         if(!detail)continue
         for(let z=0;z<41;z++){
            let phi=pr()*TAU,y=pr()*2-1,rr=Math.sqrt(1-y*y)*(1.+pr()*.41)
            const pt=c.clone().add(V(width*spread*rr*cos(phi),ht*y,depth*rr*sin(phi)))
            let s=r*(.017+.067*pr()**1.49)
            let e=phi+pr()*2.-1.
            const d=V(s*cos(e),.6*s*(pr()-.46),s*sin(e)),f=V(-.4*s*sin(e),s*(.28+pr()*.84),.4*s*cos(e))
            let p0=pt.clone().sub(d),p1=pt.clone().add(f),p2=pt.clone().add(d),p3=pt.clone().sub(f)
            let cl=pal[clamp(Math.floor(tintN+(pr()-.1)*3.12+y*.83),0,4)]
            b.quad(p0,p1,p2,p3,tint(cl,.89+pr()*.26),5)
         }
      }
   }
}
export function puff(world,center,scale,seed,when,host=world.scene){
 let b=new Brush(when,9)
 const r=dice(seed)
 for(let i=0;i<19;i++){
   const u=(i/18-.5)*1.69,z=r()-.5
   let f=(1-u*u)*(.68+r()*.42)
   let x=u*scale.x,y=scale.y*f*(.23+r()*.47)
   b.bead(center.clone().add(V(x,y,z*scale.z)),[scale.x*(.12+r()*.22),scale.y*f,scale.z*(.37+r()*.51)],blend(0xff8b6b,0xffdca2,r()),null,9,14,10)
 }
 for(let j=0;j<189;j++){
    let x=(r()-.5)*1.95,h=(1-x*x)*(.57+.93*r()),z=(r()-.5)*1.593
    let s=.021+.076*r()**1.36
    let a=V(x*scale.x,(h-.04)*scale.y,z*scale.z).add(center)
    const col=blend(0xffab87,0xffebc2,r())
    b.rock(a,[scale.x*s*(.71+r()),scale.y*s*(.741+r()*.51),scale.z*s],col,Q(.01,.12,.096+.52*r()),9,0)
 }
 const g=world.add(b,host)
 world.animate(t=>{g.position.x=.82*sin(.21*t+seed)})
 return g
}
function cart(b,x,z,sgn){
   // A wooden fruit stall, canopy and small wicker trays.
   const s=sgn,q=(i,j,k)=>P(x+i*s,j,z+k)
   b.block(q(0,.816,0),[1.06,.29,1.72],wood,null,1)
   for(let m of [-1,1])for(let h of [-1,1]){
     b.rod(q(.43*m,.126,.797*h),q(.43*m,2.47,.797*h),.044,brick,1)
   }
   for(let m of [-1,1]){
     const p=q(-.59,.482,.54*m)
     b.hoop(p,.312,.038,wood,axisX,1,19)
     for(let j=0;j<7;j++)b.rod(p,p.clone().add(V(0,.283*cos(j*.898),.283*sin(j*.898))),.014,wood,1)
   }
   for(let m=0;m<7;m++){
      const y=-1+m*2/7
      b.quad(q(.523,2.603,y),q(-.87,2.19,y),q(-.87,2.19,y+2/7),q(.523,2.603,y+2/7),m%2?silk:pink(z))
      b.quad(q(-.87,2.19,y),q(-.87,1.99,y),q(-.87,1.99,y+2/7),q(-.87,2.19,y+2/7),m%2?silk:pink(z))
   }
   function pink(s){return s%3>1?0xff3818:0x078890}
   for(let j=0;j<6;j++)for(let i=0;i<3;i++)b.rock(q((i-1)*.29,1.068+.034*(i%2),.26*j-.65),.151,j%2?0xff7116:0xffb411,null,5,1)
}
export function streetLife(world){
 const city=world.region(-24,133)
 let spots=[]
 for(let [seed,[s,side,h,r,k,t]] of [
      [5.12,1,5.24,2.88,4,1.664],[10.016,-1,5.66,1.71,1,1.353],[19.81,1,5.76,3.01,2,1.224],[24.32,-1,5.22,3.53,0,1.391],
      [30.46,1,5.12,3.1,1,1.932],[37.9,-1,5.43,3.94,2,2.335],[43.72,1,5.682,2.903,4,2.744]
    ].entries()){
      const x=lane(s)+side*(4.53+.37*sin(s)+(seed===7?.54:seed>=12?.57:.0))
      const p=P(x+(seed===1?-2.479:seed===6?.942:seed===5?-.269:0),.12,s)
      // The jade canopy beside the arch stays in pencil until the third strike.
      const leaf=seed===6?3.229:t
      let tree=new Brush(leaf)
      arbor(tree,p,h,r,flora[k],4218+seed*93,leaf,1,1,seed===6?.026:.087)
      let host=world.region(s-113,s+8,city)
      world.add(tree,host)
      let b=new Brush(t+.14,1)
      b.rod(p,p.clone().add(V(0,.16,0)),.958,0x9b624a,1,.96,9)
      b.hoop(p.clone().add(V(0,.171,0)),.872,.157,0xc7b29a,axisY,1,10)
      let sn=-side
      let q=P(lane(s)+sn*(seed===0?7.767:seed===2?5.257:3.73),0,s+2.51)
      b.rod(q,q.clone().add(V(0,3.76,0)),.086,pine,1,.068,8)
      b.rod(q,q.clone().add(V(0,.628,0)),.21,ink,1,.147,9)
      let hook=q.clone().add(V(-sn*.66,3.68,0))
      b.rod(q.clone().add(V(0,3.68,0)),hook,.064,pine,1)
      b.rod(hook,hook.clone().add(V(0,-.39,0)),.017,wood,11)
      lamp(b,hook.clone().add(V(0,-.716,0)),.856,k%2?0xf21c17:0xff7621)
      if(seed%3!==0)cart(b,lane(s)+side*5.07,s+3.63,side)
      world.add(b,host,true)
      spots.push({p:P(p.x,h*.815,s),t:leaf+.091,k,r:r*.91})
 }
 // Silk lanterns hang from cables at different heights.
 for(let j=0;j<3;j++){
   let s=22.59+j*11.38,center=lane(s)
   let b=new Brush(p=>arrival(-p.z)+.083*(p.y-4.6),1)
   let point=i=>P(center+(i-.5)*14,5.75+.73*sin(j*1.452)-(j===3?.87:0.)+1.91*(4*(i-.5)**2)+.018*s,s+2.44*(i-.5)*cos(j*3.75))
   b.rope(point,32,.025,wood,11,5)
   for(let l=0;l<7;l++){
      if(j===0&&l===3||j>0&&Math.abs(l-3)<2)continue
      const f=point(.14+l*.12)
      const size=.55+.087*sin(j+l)+.21*(l%2)
      let o=f.clone().add(V(0,-.486-size*.31,0))
      b.rod(o,f,.016,brick,11)
      lamp(b,o,size,l%3===2?0xffa431:0xf32622,true)
   }
   world.add(b,city,true)
 }
 for(let a of [-1,1]){
   let b=new Brush(p=>arrival(-p.z)-.1)
   let r=dice(a*2911)
   for(let j=0;j<2810;j++){
     const s=r()*52,x=a*(.28+4.75*r()**.68)
     let p=P(x,Math.abs(x)>2.32?.164:.028,s),u=.012+.073*r()**2
     let d=V(cos(j)*u,.002,sin(j)*u),l=V(-d.z*.6,.003,d.x*.6)
     b.quad(p.clone().add(d),p.clone().add(l),p.clone().sub(d),p.clone().sub(l),[0xff2771,0xff9c0a,0xffe51a,0xfd4610,0xffccbc][j%5],18)
   }
   world.add(b,city)
 }
 return spots
}
