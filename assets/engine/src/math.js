import * as T from 'three'
export const {sin,cos,PI,abs,max,min,floor,sqrt,pow,exp,atan2}=Math
export const TAU=PI*2, V=(...p)=>new T.Vector3(...p),mix=(a,b,t)=>a+t*(b-a)
export const clamp=(x,a=0,b=1)=>Math.min(Math.max(x,a),b)
export const smooth=(a,b,x)=>{let q=clamp((x-a)/(b-a));return q*q*(3-2*q)}
export const pulse=(x,t,w)=>exp(-(((x-t)/w)**2))
export const bell=(t,c,w=0.21)=>t<c?0:Math.exp((c-t)/w)
export function dice(seed){let i=seed|0;return ()=>{i=(Math.imul(i,1664525)+1013904223)|0;return (i>>>0)/4294967296}}
export function tint(c,k){return ((Math.min(255,(c>>16)*k)|0)<<16)+((Math.min(255,((c>>8)&255)*k)|0)<<8)+(Math.min(255,(c&255)*k)|0)}
export function blend(a,b,j){return ((mix(a>>16,b>>16,j)|0)<<16)+((mix((a>>8)&255,(b>>8)&255,j)|0)<<8)+(mix(a&255,b&255,j)|0)}
export const unit=(seed)=>{let n=sin(seed*91.331+1.44)*43758.546;return n-floor(n)}
export function key(t,seq){
  if(t<=seq[0][0])return seq[0].slice(1)
  if(t>=seq.at(-1)[0])return seq.at(-1).slice(1)
  let i=1
  while(i<seq.length-1&&seq[i][0]<t)i++
  let a=seq[i-1],b=seq[i],p=seq[Math.max(0,i-2)],n=seq[Math.min(i+1,seq.length-1)]
  let dif=b[0]-a[0], x=(t-a[0])/dif, y=x*x*(3-2*x), z=x*(1-x)
  return a.slice(1).map((v,m)=>{let j=m+1;return mix(v,b[j],y)+z*dif*((1-x)*(b[j]-p[j])/(b[0]-p[0])-x*(n[j]-v)/(n[0]-a[0]))})
}
export const P=(x=0,y=0,z=0)=>V(x,y,-z)
export const axisX=V(1,0,0),axisY=V(0,1,0),axisZ=V(0,0,1)
export const xyz=(v)=>Array.isArray(v)?V(...v):v
export function hit(t,series,width=.14){let s=0;for(let q of series){let d=t-q;if(d>=0&&d<1.5)s=Math.max(s,(1-exp(-d*123))*exp(-d/width))}return s}
