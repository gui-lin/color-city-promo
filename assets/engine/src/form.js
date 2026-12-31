import * as T from 'three'
import {V,axisX,axisY,axisZ,xyz,PI,TAU,key,clamp,smooth,blend,tint,sin,cos,dice,mix} from './math.js'
import {Brush,Q} from './craft.js'
// Colour and finish are separate; ivory guard hair, burnished scales and chased gold
// should not respond like one uniformly shiny glaze.
export const skin=1,metal=2,fibre=3,silk=4,enamel=5,lining=6,horn=7,tear=8,velvet=9,scale=10,ember=11
export const black=0x0a0816,indigo=0x07182c,abyss=0x002334,reef=0x014456,
 teal=0x007363,moss=0x00977a,gem=0x23c691,mint=0x8beac1,
 bronze=0x9d400c,fire=0xe4770b,gold=0xffb32a,nectar=0xffd280,light=0xffebac,
 amber=0xff8323,vermilion=0xe01215,lacquer=0x8c0019,rose=0x490322,
 ivory=0xfff6d2,snow=0xfffef8,fog=0xbec9bc,sable=0x431326
export const newB=()=>new Brush(0,skin)
export function sortColor(stops,s){
 if(s<=stops[0][0])return stops[0][1]
 for(let i=1;i<stops.length;i++){
   if(s<=stops[i][0])return blend(stops[i-1][1],stops[i][1],(s-stops[i-1][0])/(stops[i][0]-stops[i-1][0]))
 }
 return stops.at(-1)[1]
}
export function spline(pts,tension=.523){
 if(typeof pts==='function')return pts
 let C=new T.CatmullRomCurve3(pts.map(xyz),false,'catmullrom',tension)
 return t=>C.getPoint(clamp(t))
}
export const at=(a,t)=>typeof a==='function'?a(t):a
export const col=(c,u,t)=>typeof c==='function'?c(u,t):Array.isArray(c)?sortColor(c,t):c
export function section(p,t,axis=axisZ){
 const c=p(t),e=p(Math.min(1,t+.001)).sub(p(Math.max(0,t-.001))).normalize()
 const h=V().crossVectors(axis,e)
 if(h.lengthSq()<.001)h.crossVectors(axisY,e)
 if(h.lengthSq()<.001)h.crossVectors(axisX,e)
 h.normalize()
 const w=V().crossVectors(e,h)
 return {c,e,h,w}
}
// A swept oval. Parallel transport avoids sudden twisting at steep changes in direction.
export function draw(b,pts,A,B,C,k=skin,rows=24,cols=12,axis=axisZ,extra=null){
 const p=spline(pts)
 const bases=[]
 for(let i=0;i<=rows;i++){
   let t=i/rows,{c,e,h,w}=section(p,t,axis)
   if(i>0&&axis!==axisZ){
     const prev=bases[i-1]
     const q=new T.Quaternion().setFromUnitVectors(prev.e,e)
     h.copy(prev.h).applyQuaternion(q);w.crossVectors(e,h)
   }
   bases.push({c,e,h,w})
 }
 function point(u,v,s=1){
   let {c,e,h,w}=bases[Math.round(v*rows)]
   let a=TAU*u,fac=s*(extra?extra(u,v):1)
   return c.clone().addScaledVector(h,at(A,v)*cos(a)*fac).addScaledVector(w,at(B,v)*sin(a)*fac)
 }
 b.sheet(rows,cols,point,(u,v)=>col(C,u,v),k)
 return {p,point,bases}
}
export function stroke(b,pts,r,c,k=metal,n=17,s=6,axis=axisZ){
 return draw(b,pts,r,r,c,k,n,s,axis).p
}
export const blade=(r,a=.35)=>t=>r*(a+(1-a)*sin(Math.pow(t,.827)*PI)**.588)*(1-.995*t**4)
export function sliver(b,pts,w,h,c,k=metal,axis=axisZ,n=27){
 return draw(b,pts,blade(w),blade(h,.571),c,k,n,10,axis)
}
export function vessel(b,rows,sections,color,k=skin,points=48,power=.92,modifier=null){
 // A sculpt's longitudinal armature. Each section controls top, bottom and breadth.
 let lo=sections[0][0],hi=sections.at(-1)[0]
 let pow=x=>Math.sign(x)*Math.abs(x)**power
 function surf(x,a,s=0){
    let [up,down,z]=key(x,sections),center=(up+down)*.5
    let pt=V(x,center+pow(cos(a))*((up-down)*.5+s),pow(sin(a))*(z+s))
    if(modifier)modifier(pt,x,a)
    return pt
 }
 b.sheet(rows,points,(u,v)=>surf(mix(lo,hi,v),u*TAU),(u,v,p)=>typeof color==='function'?color(p.x,u*TAU,p):color,k)
 return surf
}
export function flare(b,path,w,c,k,sign=1,n=36){
 const p=spline(path)
 draw(b,p,blade(w),blade(w*.27),c,k,n,16,axisZ)
 for(let j=0;j<3;j++){
   let t0=sign*(.16+.09*j)
   const L=Array.from({length:n+1},(_,i)=>p(i/n).add(V(0,w*.274*sin(i/n*PI)*(j-1),w*.26*sign*sin(i/n*PI))))
   stroke(b,L,t=>w*.043*sin(t*PI)**.51,j%2?gold:ivory,metal,n,4)
 }
}
export function mirror(points,s){
 return points.map(([x,y,z])=>[x,y,z*s])
}
export function cloud(b,o,r,face,s,orient=1,cc=gold){
 const p=t=>{
   let u=(1.283*t-.447)*TAU*orient,R=r*(1-.956*t)
   return V(o.x+R*cos(u),o.y+R*sin(u),s*(o.z+.024*sin(PI*t)))
 }
 stroke(b,p,t=>(.247-.186*t)*r,cc,metal,37,11)
}
export function facet(b,c,d,sides,C,k=enamel){
 const p=(a,f,dz)=>V(d[0]*dz,d[1]*Math.sign(cos(a))*Math.abs(cos(a))**1.48*f,d[2]*Math.sign(sin(a))*Math.abs(sin(a))**1.48*f).add(c)
 for(let i=0;i<sides;i++){
   let a=TAU*i/sides,v=TAU*(i+1)/sides
   b.quad(p(a,1,0),p(v,1,0),p(v,.54,.679),p(a,.54,.679),tint(C,1.23+.411*cos(a*3)),k)
   b.tri(p(a,.54,.679),p(v,.54,.679),p(a,0,1),tint(C,.898+.23*sin(i)),k)
 }
}
