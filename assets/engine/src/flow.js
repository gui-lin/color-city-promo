// A moving subject is defined in world space. Stamp each cross-section with
// its arrival time, then shade it at the actual subframe for the open shutter.
import * as T from 'three'
import {P,V,PI,TAU,sin,cos,dice,mix,clamp,smooth,key,tint,blend,axisY} from './math.js'

export const path=nodes=>t=>P(...key(t,nodes))
export const rgb=c=>[(c>>16)/255,((c>>8)&255)/255,(c&255)/255]
const fixed=(b,name,v,k)=>b.setAttribute(name,new T.Float32BufferAttribute(v,k))
function track(world,object,a,b,fn){
 object.frustumCulled=false
 world.scene.add(object)
 world.animate(t=>{
    object.visible=t>=a&&t<b
    if(object.visible&&fn)fn(t,object)
 })
 return object
}
const verse=`
attribute vec4 dir;
attribute vec4 weaving;
attribute vec3 hue;
uniform float time,lasting,braid,freedom;
varying vec2 strip;
varying vec3 c;
varying float shine,vis;
void main(){
  float stamp=weaving.x;
  float f=weaving.y;
  float t=time-stamp;
  float v=clamp(t/lasting,0.,1.);
  float wick=dir.w;
  float side=weaving.z;
  float turn=weaving.w;
  vec3 T=normalize(dir.xyz);
  vec3 p=position.xyz;
  vec3 U=normalize(cross(T,abs(T.y)>.964?vec3(.0,.0,1.):vec3(.0,1.,.0)));
  vec3 N=normalize(cross(T,U));
  float arc=6.438*stamp+turn;
  float len=clamp(2.7*v,.0,1.);
  vec3 view=normalize(p-cameraPosition);
  vec3 W=normalize(cross(T,view)+vec3(.00001));
  float d=distance(p,cameraPosition);
  float open=smoothstep(-.025,.007,t);
  float then=1.-smoothstep(.75,1.,v);
  float waft=(.153+.847*v)*wick;
  float phase=arc*.731+4.4*time;
  vec3 trail=cos(phase)*U+sin(phase)*N;
  vec3 crosswise=W;
  float pen=.027+.93*pow(max(.0,sin(3.1415926*pow(v+.000001,.746))),.672);
  pen+=.29*(1.-smoothstep(.0,.096,v));
  float curl=side*(.118+.86*len)*(.737+.283*sin(phase*.774));
  p+=freedom*waft*(.16*sin(1.73*arc-6.308*time)*U+.27*cos(5.1*time+1.1*stamp)*N);
  if(braid>1.5){
      // Bank the silk as the moving front pulls the fabric around a bend.
      float spin=1.137*sin(2.394*stamp-3.935*time+turn)+.828*sin(5.3*stamp+1.3*time);
      float flutter=.261*sin(10.134*stamp-5.37*time+.7*f);
      spin+=.349+flutter+.165*f*f;
      crosswise=normalize(cos(spin)*U+sin(spin)*N+.353*W);
      if(dot(crosswise,W)<-.7)crosswise=normalize(crosswise+.161*U);
      p+=cross(T,crosswise)*wick*(.169*sin(7.*f+4.1*stamp+2.026*time)+.223*f*f);
      p+=trail*curl;
      p+=N*waft*(.362*sin(9.1*stamp-5.331*time)) + U*waft*.189*cos(time*7.153-5.74*stamp);
      pen=pow(max(.0,sin(3.141592*pow(max(.00001,v),.748))),.534);
      pen=pen*(1.+.133*sin(4.3*stamp-3.633*time))+.116;
      shine=.43+.41*cos(spin*2.27+dot(T,view)*3.7+.2*f)+.139*cos(4.37*stamp+time);
  }else{
      p+=trail*curl+side*U*.213*cos(arc);
      shine=.5+.5*sin(arc*2.61+.89*time);
      pen*=1.+.073*sin(stamp*71.42+turn)+.109*cos(stamp*22.1+time*3.771);
  }
  vis=open*then*smoothstep(.287,1.069,d);
  p+=crosswise*f*min(wick*pen*vis,d*.386);
  vec4 mv=viewMatrix*vec4(p,1.);
  gl_Position=projectionMatrix*mv;
  strip=vec2(stamp,f);
  c=hue;
}`
const ink=`
uniform sampler2D marks;
uniform float time,braid;
varying vec2 strip;
varying vec3 c;
varying float shine,vis;
float line(float x,float y,float s){float w=max(fwidth(x),.001);return 1.-smoothstep(s-.42*w,s+w,abs(x-y));}
void main(){
  if(vis<.008)discard;
  float u=strip.x,v=strip.y;
  vec4 A=texture2D(marks,vec2(1.07*u,v*.53));
  vec4 B=texture2D(marks,vec2(u*.452+time*.19,v*2.013));
  float f=abs(v);
  float bristle=.33*A.r+.38*B.r+.29*B.a;
  vec3 gold=vec3(1.,.656,.06)+vec3(.373,.379,.426)*smoothstep(.14,.84,shine+bristle*.32);
  vec3 tint;
  if(braid>1.5){
    if(f>.989)discard;
    float rib=.49+.51*cos(v*99.1);
    float glitter=.48*A.a+.37*B.g+.16*rib;
    vec3 silk=c*(.733+.368*shine+.069*rib)+vec3(.134,.121,.039)*pow(max(0.,shine),4.);
    silk*=.848+.291*glitter;
    silk+=vec3(.127,.032,.024)*sin(8.21*v-.431+shine*2.68+time*1.757);
    // Woven border, paired scrolls and small four-lobed flowers.
    float q=fract(u*3.771)-.5;
    float wave=.502+.121*cos(6.283*q);
    float band=line(f,.933,.022)+line(f,.823,.012)+line(f,.755,.009);
    float scroll=line(f,wave,.016)*smoothstep(.12,.41,abs(q));
    vec2 petal=vec2(q*3.38,v);
    float a=atan(petal.y,petal.x+.0001);
    float R=length(petal);
    float lace=line(R,.271+.073*cos(5.*a+.517),.017)+line(R,.154+.039*cos(5.*a+.517),.013)+line(R,.0,.043);
    band+=scroll+lace*.93;
    band+=line(abs(q),.32,.017)*line(f,.629,.036);
    float rim=line(f,.981,.011);
    float safe=1.-smoothstep(.08,.24,fwidth(v));
    tint=mix(silk,gold,clamp(band*safe+rim,0.,1.));
    tint+=vec3(.206,.081,.064)*pow(max(.001,shine),3.)*glitter;
  }else{
    if(f>.81+.35*(bristle-.37))discard;
    float t=.641+.311*bristle+.091*shine;
    tint=c*t;
    tint+=vec3(.276,.19,.067)*(1.-f)*(.68+.291*shine);
    if(braid>.5){
       tint=mix(tint,vec3(1.,.979,.663),.913*pow(max(0.,1.-f),.82));
       tint+=vec3(.249,.087,.017)*bristle;
       tint+=vec3(.32,.24,.11)*smoothstep(.541,.827,bristle);
    }
    tint+=vec3(.473,.274,.111)*line(f,.597,.034);
  }
  gl_FragColor=vec4(clamp(tint,0.,1.),1.);
}`

export function thread(world,fn,start,end,{width=.092,life=.64,count=200,side=0,tone=0xff9903,style=1,twist=0,freedom=1}={}){
 const pos=[],tan=[],meta=[],hue=[],index=[]
 let cross=style===2?8:1
 for(let j=0;j<=count;j++){
    let u=j/count,t=mix(start,end,u),a=fn(t)
    const d=fn(Math.min(end,t+.0015)).sub(fn(Math.max(start,t-.0015))).normalize()
    let w=typeof width==='number'?width:width(t,u)
    let c=rgb(typeof tone==='number'?tone:tone(t,u))
    for(let i=0;i<=cross;i++){
       const f=i/cross*2-1,k=pos.length/3
       pos.push(...a.toArray())
       tan.push(...d.toArray(),w)
       meta.push(t,f,typeof side==='number'?side:side(t,u),twist)
       hue.push(...c)
       if(i&&j)index.push(k-cross-2,k-1,k,k-cross-2,k,k-cross-1)
    }
 }
 let g=new T.BufferGeometry()
 fixed(g,'position',pos,3);fixed(g,'dir',tan,4);fixed(g,'weaving',meta,4);fixed(g,'hue',hue,3)
 g.setIndex(index)
 const u=world.material.uniforms
 const mat=new T.ShaderMaterial({vertexShader:verse,fragmentShader:ink,side:T.DoubleSide,
    uniforms:{time:u.time,marks:u.marks,lasting:{value:life},braid:{value:style},freedom:{value:freedom}}})
 return track(world,new T.Mesh(g,mat),start-.026,end+life+.018)
}

const flickerVert=`
uniform float time,px;
attribute vec4 birth;
attribute vec4 force;
attribute vec3 hue;
varying vec4 c;
varying float shape;
void main(){
    float age=time-birth.x;
    float u=clamp(age/birth.y,0.,1.);
    vec3 p=position+force.xyz*age*(1.-.377*u);
    p.y-=force.w*age*age;
    float a=smoothstep(-.003,.061,u)*(1.-smoothstep(.179,1.,u));
    vec4 v=viewMatrix*vec4(p,1.);
    gl_Position=projectionMatrix*v;
    gl_PointSize=clamp(px*birth.z*(.583+.417*a)/max(.29,-v.z),1.,347.);
    shape=birth.w;
    float beat=shape>.95?1.:.699+.301*cos(31.*time+15.217*position.x+position.z);
    c=vec4(hue,beat*a*smoothstep(.171,.618,-v.z));
}`
const flickerFrag=`
varying vec4 c;
varying float shape;
void main(){
    vec2 d=2.*gl_PointCoord-1.;
    float r=length(d);
    if(r>1. || c.a<.008)discard;
    float s=pow(max(0.,1.-r),2.);
    float star=exp(-93.*abs(d.x*d.y))*(1.-r);
    float power=shape>.94?.526*s+.52*star+.91*exp(-136.*r*r):.57*star+.635*s+.81*exp(-24.*r*r);
    gl_FragColor=vec4(c.rgb,c.a*power);
}`
// Particles are deterministic and travel in 3D, so preview and master agree.
export function sparks(world,items){
    if(!items.length)return
    let s=[],b=[],f=[],c=[],lo=Infinity,hi=-Infinity
    for(let [t,life,p,v,gravity,size,col,shape=0] of items){
       s.push(...p.toArray());b.push(t,life,size,shape);f.push(...v.toArray(),gravity);c.push(...rgb(col))
       lo=Math.min(lo,t);hi=Math.max(hi,t+life)
    }
    const g=new T.BufferGeometry()
    fixed(g,'position',s,3);fixed(g,'birth',b,4);fixed(g,'force',f,4);fixed(g,'hue',c,3)
    let mat=new T.ShaderMaterial({vertexShader:flickerVert,fragmentShader:flickerFrag,
       uniforms:{time:world.material.uniforms.time,px:{value:1}},transparent:true,depthWrite:false,blending:T.AdditiveBlending})
    let o=track(world,new T.Points(g,mat),lo-.01,hi+.01)
    const dims=new T.Vector4()
    o.onBeforeRender=(r,c,camera)=>{r.getCurrentViewport(dims);mat.uniforms.px.value=dims.w*camera.projectionMatrix.elements[5]*.5}
    o.renderOrder=6
    return o
}
export function flurry(world,fn,start,end,{amount=710,radius=.13,rate=1.73,life=.631,size=.13,seed=6177,colors=[0xffc041,0xff7305,0xffffdc,0xffe084],glow=.62,gravity=1.37}={}){
 const items=[],r=dice(seed)
 for(let i=0;i<amount;i++){
    let t=mix(start,end,r()),p=fn(t),a=r()*TAU,u=(r()-.5)*2,g=Math.sqrt(1.-u*u)
    let v=V(g*sin(a),u,g*cos(a))
    p.addScaledVector(v,radius*r())
    v.multiplyScalar((.221+r()**1.431)*rate)
    items.push([t,life*(.273+.963*r()),p,v,gravity*(.367+r()),size*(.139+1.71*r()**3),colors[i%colors.length]])
 }
 if(glow>0){
   for(let i=0;i<Math.floor((end-start)*59);i++){
     let t=start+i/59
     items.push([t-.033,.076,fn(t),V(),0,glow*(.852+.417*r()),0xffb831,1])
   }
 }
 return sparks(world,items)
}
export function flash(world,p,t,r,seed,n=240,hue=0xffac1b){
 let q=dice(seed),list=[[t-.068,.434,p,V(),0,r*2.477,hue,1]]
 for(let k=0;k<n;k++){
    let a=q()*TAU,z=2*q()-1,rho=Math.sqrt(1.-z*z)
    let d=V(cos(a)*rho,sin(a)*rho,z).multiplyScalar((.416+q())*r*3.)
    list.push([t+.085*q(),.229+.761*q(),p,d,r*1.378,r*(.019+.181*q()**3),k%3?hue:0xfff8b9])
 }
 return sparks(world,list)
}
