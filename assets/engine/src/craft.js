import * as T from 'three'
import {V,P,sin,cos,PI,TAU,clamp,mix,dice,xyz,axisX,axisY,axisZ,tint} from './math.js'
// A batch of pen strokes and surfaces. Each vertex has a local brush direction,
// a base colour and a birth time in seconds, independent of the camera.
const box=new T.BoxGeometry(1,1,1),cache=new Map()
function ico(k){let id='i'+k;if(!cache.has(id))cache.set(id,new T.IcosahedronGeometry(1,k));return cache.get(id)}
function ball(x,y){let id='s'+x+':'+y;if(!cache.has(id))cache.set(id,new T.SphereGeometry(1,x,y));return cache.get(id)}
export const Q=(x=0,y=0,z=0)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z))
const v=V(),n=V(),a=V(),b=V(),u=V(),w=V(),d=V()
const M=new T.Quaternion()
export class Brush{
 constructor(time=0,kind=0){this.pos=[];this.nor=[];this.dye=[];this.ink=[];this.ids=[];this.time=time;this.kind=kind}
 style(t,k=0){this.time=t;this.kind=k;return this}
 vertex(p,c,x=0,y=0,normal=axisY,time=this.time,k=this.kind){
    this.pos.push(p.x,p.y,p.z);this.nor.push(normal.x,normal.y,normal.z)
    this.dye.push((c>>16)/255,((c>>8)&255)/255,(c&255)/255)
    this.ink.push(x,y,typeof time==='function'?time(p):time,k)
 }
 get N(){return this.pos.length/3}
 add(g,center,scale,col,rot=null,k=this.kind,t=this.time){
    const f=this.N
    center=xyz(center)
    let sc=typeof scale==='number'?V(scale,scale,scale):xyz(scale)
    let {position:p,normal:z,uv:q}=g.attributes
    for(let i=0;i<p.count;i++){
       v.fromBufferAttribute(p,i);n.fromBufferAttribute(z,i)
       v.multiply(sc)
       n.x/=sc.x;n.y/=sc.y;n.z/=sc.z
       n.normalize()
       if(rot){v.applyQuaternion(rot);n.applyQuaternion(rot)}
       v.add(center);this.vertex(v,col,q.getX(i),q.getY(i),n,t,k)
    }
    if(g.index){let id=g.index.array;for(let i=0;i<id.length;i++)this.ids.push(f+id[i])}
    else for(let i=0;i<p.count;i++)this.ids.push(f+i)
    return this
 }
 block(p,s,c,q=null,k=this.kind,t=this.time){return this.add(box,p,s,c,q,k,t)}
 bead(p,s,c,q=null,k=this.kind,seg=12,rows=9){return this.add(ball(seg,rows),p,s,c,q,k)}
 rock(p,s,c,q=null,k=this.kind,res=0){return this.add(ico(res),p,s,c,q,k)}
 quad(A,B,C,D,col,k=this.kind,t=this.time){
    A=xyz(A);B=xyz(B);C=xyz(C);D=xyz(D)
    a.subVectors(B,A);b.subVectors(D,A);n.crossVectors(a,b).normalize()
    const f=this.N
    this.vertex(A,col,0,0,n,t,k);this.vertex(B,col,1,0,n,t,k)
    this.vertex(C,col,1,1,n,t,k);this.vertex(D,col,0,1,n,t,k)
    this.ids.push(f,f+1,f+2,f,f+2,f+3)
    return this
 }
 tri(A,B,C,col,k=this.kind,t=this.time){
    A=xyz(A);B=xyz(B);C=xyz(C)
    n.crossVectors(a.subVectors(B,A),b.subVectors(C,A)).normalize()
    const f=this.N
    this.vertex(A,col,0,0,n,t,k);this.vertex(B,col,1,0,n,t,k);this.vertex(C,col,.5,1,n,t,k)
    this.ids.push(f,f+1,f+2)
    return this
 }
 rod(A,B,r,col,k=this.kind,r2=r,sides=7,t=this.time){
    A=xyz(A);B=xyz(B)
    d.subVectors(B,A);if(d.lengthSq()<1e-12)return this
    d.normalize()
    u.crossVectors(d,Math.abs(d.x)<.95?axisX:axisZ).normalize()
    w.crossVectors(d,u)
    const f=this.N
    for(let j=0;j<sides;j++){
       let q=j/sides,ang=q*TAU
       n.copy(u).multiplyScalar(cos(ang)).addScaledVector(w,sin(ang))
       this.vertex(v.copy(A).addScaledVector(n,r),col,q,0,n,t,k)
       this.vertex(v.copy(B).addScaledVector(n,r2),col,q,1,n,t,k)
       let h=f+j*2,l=f+((j+1)%sides)*2
       this.ids.push(h,l,l+1,h,l+1,h+1)
       if(j>0&&j<sides-1)this.ids.push(f,l,h,f+1,h+1,l+1)
    }
    return this
 }
 beam(A,B,h,breadth,c,k=this.kind){
   A=xyz(A);B=xyz(B);let dv=B.clone().sub(A)
   return this.block(A.clone().lerp(B,.5),V(dv.length(),h,breadth),c,M.setFromUnitVectors(axisX,dv.normalize()),k)
 }
 rope(fn,count,r,c,k=this.kind,sides=6){
    let p=fn(0)
    for(let i=1;i<=count;i++){
       let z=fn(i/count),ra=typeof r==='number'?r:r((i-1)/count),rb=typeof r==='number'?r:r(i/count)
       this.rod(p,z,ra,c,k,rb,sides);p=z
    }
    return this
 }
 hoop(p,r,th,col,axis=axisY,k=this.kind,m=42){
    p=xyz(p)
    let q=new T.Quaternion().setFromUnitVectors(axisY,axis)
    return this.rope(i=>V(r*cos(i*TAU),0,r*sin(i*TAU)).applyQuaternion(q).add(p),m,th,col,k)
 }
 sheet(rows,cols,f,c,k=this.kind,t=this.time){
    let id=this.N
    for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
       let x=i/cols,y=j/rows
       let p=f(x,y)
       this.vertex(p,typeof c==='number'?c:c(x,y,p),x,y,axisY,t,k)
       if(i&&j){let j1=id-1,j0=j1-1-cols;this.ids.push(j0,j0+1,id,j0,id,j1)}
       id++
    }
    return this
 }
 geometry(recalc=false){
   const g=new T.BufferGeometry()
   for(let [name,arr,size] of [['position',this.pos,3],['normal',this.nor,3],['pigment',this.dye,3],['brush',this.ink,4]]){
      g.setAttribute(name,new T.Float32BufferAttribute(arr,size))
   }
   g.setIndex(this.ids)
   if(recalc)g.computeVertexNormals()
   g.computeBoundingSphere()
   return g
 }
}
export class World{
 constructor(scene,material){this.scene=scene;this.material=material;this.chunks=[];this.tick=[]}
 add(brush,parent=this.scene,fix=false,mat=this.material){
   const geo=brush instanceof Brush?brush.geometry(fix):brush
   const o=new T.Mesh(geo,mat)
   parent.add(o)
   return o
 }
 group(parent=this.scene){let g=new T.Group();parent.add(g);return g}
 region(lo,hi,parent=this.scene){let o=this.group(parent);this.chunks.push({lo,hi,o});return o}
 animate(f){this.tick.push(f)}
 update(t,s){for(let {lo,hi,o} of this.chunks)o.visible=s>=lo&&s<=hi;for(let f of this.tick)f(t,s)}
}
