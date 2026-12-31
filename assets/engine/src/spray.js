import * as T from 'three'
import {V,P,cos,sin,PI,TAU,key,clamp,mix,smooth,axisX,axisY,axisZ,dice,blend,tint} from './math.js'
import {Brush,Q} from './craft.js'
// Painted ribbons and droplets travel through world coordinates. Every brush
// has its own impact instant, initial speed, curvature, gravity and wet edge.
const ver=`
attribute vec4 dir;
attribute vec4 flight;
attribute vec3 pigment;
attribute vec3 splash;
uniform float time;
uniform float epoch;
uniform float dur;
uniform vec3 force;
uniform float gravity;
varying vec3 c;
varying vec2 tex;
varying vec3 shade;
varying float vis;
#ifdef BRISTLE
varying float progress;
#endif
vec3 trace(float s){
  float a=1.-exp(-4.66*s);
  float k=dir.w;
  vec3 D=dir.xyz;
  vec3 skew=vec3(-D.y,D.x,D.z*.3);
  return (D*a+skew*k*a*a+force*s+vec3(.0,-gravity*s*s,.0));
}
void main(){
  float t=(time-epoch)/dur-flight.z;
  float ty=flight.w;
  float v=position.x;
  float trail=flight.y;
  float ttl=splash.z;
#ifdef BRISTLE
  progress=t;
  // Local time follows this strand. The thick belly breaks off first,
  // leaving thinner, shorter jets with separate tips.
  trail*=.79+.189*splash.x;
#endif
  vis=smoothstep(-.001,.029,t)*(1.-smoothstep(.61*ttl,ttl,t));
  if(t<.0||t>ttl){gl_Position=vec4(2.,2.,2.,1.);return;}
  float s=t;
  float width=flight.x;
  vec3 M=vec3(.0);
  if(ty<1.5){
    float ref=max(0.,t-trail*(1.-v));
    s=ref;
    M=trace(s);
    float wave=sin(v*18.+splash.x)*.063+.06*cos(31.*s);
    width*=pow(.009+sin(3.14159*v),ty<.5?.37:.64)*(.81+.27*v);
    width*=mix(.36,1.,smoothstep(.0,.093,s));
    float bend=sin(19.24*v+4.381*splash.x+6.361*s);
    float wobble=sin(8.74*v+s*8.361+6.3*splash.y);
    width*=1.+.159*bend+.176*wobble+.064*sin(49.31*v-5.1*splash.x);
#ifdef BRISTLE
    float pulp=sin(35.*v+23.2*splash.x+1.72*wobble);
    float phase=sin(4.2*v+3.5*splash.y+1.21*bend);
    width*=(1.+.241*pulp+.202*phase+.081*sin(89.*v+7.*splash.y))
            *mix(.33,1.14,smoothstep(.009,.074,s))
            *(1.+.409*smoothstep(.78,.977,v));
    M+=flight.x*vec3(.33*phase+.154*bend,.313*sin(.82*splash.x-27.32*v),.16*phase)
            *smoothstep(.0,.105,s);
#endif
    M+=vec3((wave+.446*wobble)*width,(.55*sin(s*10.+splash.y)+.377*bend)*width,.091*width*bend);
  }else{
    M=trace(s);
    float speed=length(trace(s+.008)-M);
    M+=normalize(trace(s+.006)-M)*(v-.5)*(trail*(.009+speed)+width*1.89);
    width*=pow(.0001+sin(3.14159*v),.52);
  }
  vec3 pos=(modelMatrix*vec4(M,1.)).xyz;
  vec3 tangent=normalize(mat3(modelMatrix)*(trace(s+.007)-trace(s)));
  vec3 side=normalize(cross(tangent,normalize(cameraPosition-pos)));
  float close=length(cameraPosition-pos);
  float softness=smoothstep(.785,3.045,close);
  float pen=mix(.136,1.,softness)*min(width,max(.012,close*.069));
  pos+=side*position.y*pen*vis;
  c=pigment;tex=position.xy;shade=vec3(ty,splash.xy);
  gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
}`
const frag=`
uniform sampler2D marks;
varying vec3 c;
varying vec2 tex;
varying vec3 shade;
varying float vis;
#ifdef BRISTLE
varying float progress;
#endif
void main(){
 if(gl_FragCoord.w>1.772)discard;
 vec2 p=tex;
 vec2 uv=vec2(p.x*.59,p.y*.38)+shade.yz;
 float nib=texture2D(marks,uv).g;
 float ridge=texture2D(marks,uv*vec2(.5,2.)).g;
 float a=abs(p.y+.15*(ridge-.5));
 float bristles=texture2D(marks,uv*vec2(1.31,3.39)).r;
 float dry=texture2D(marks,uv*vec2(3.27,1.21)).r;
 float cut=.81+(nib-.5)*.39;
 if(shade.x<.5)cut+=.291*(bristles-.5)+.178*(dry-.5);
#ifdef BRISTLE
 if(shade.x<1.5){
   // Broken fibres taper towards the tail. Preserve a liquid leading edge.
   float shed=smoothstep(.067,.285,progress)*smoothstep(.978,.474,p.x);
   float stripe=sin(31.12*p.y+4.6*ridge+shade.y*35.84-1.835*p.x);
   float wetness=texture2D(marks,vec2(p.x*.95+shade.y,p.y*.96+shade.z)).r;
   float serration=sin(73.2*p.x+shade.y*77.8+2.77*dry);
   cut+=.424*(ridge-.5)+.318*(dry-.5)+.13*serration-.194*shed;
   float grain=.202*stripe+.196*serration+.6*(bristles-.5)+.473*(wetness-.5);
   cut+=.431*grain;
   if(grain<-.67+.388*shed+.157*a&&p.x<.942)discard;
 }
#endif
 if(a>cut)discard;
 float cream=.29*smoothstep(.61,.9,nib)+.19*smoothstep(.6,.83,ridge);
 cream+=.42*smoothstep(.48,.71,-p.y)*smoothstep(.31,.66,nib);
 vec3 color=mix(c,vec3(1.,.98,.71),cream);
 color*=.94+.21*ridge-.35*smoothstep(.48,.9,p.y);
 if(shade.x<.5){
    color*=.934+.161*bristles+.086*(dry-.5);
    color+=vec3(.242,.167,.055)*smoothstep(.711,.968,bristles+.38*nib-.071)*smoothstep(-.05,-.51,p.y);
#ifdef BRISTLE
    float rim=1.-smoothstep(.013,.128,cut-a);
    color+=vec3(.193,.137,.068)*rim;
    color+=vec3(.343,.317,.135)*smoothstep(.551,.758,nib*.75+.25*ridge)
           *smoothstep(.025,.308,-p.y);
#endif
    color*=.77+.236*smoothstep(.005,.068,cut-a);
 }
 color+=vec3(.19,.17,.14)*smoothstep(.65,.93,nib);
 if(shade.x>1.5)color=mix(c,vec3(1.,1.,.77),.87*smoothstep(.24,.0,length(tex-vec2(.64,-.24))));
 gl_FragColor=vec4(clamp(color,0.,1.),1.);
}`
export function strike(world,position,when,radius,palette,seed,params={}){
 let {scale=1,amount=1,duration=1.13,gravity=.86,mode=0,major=6,force=[.0,.02,.0],deep=1,phase=.2,group=world.scene,fan=null}=params
 const r=dice(seed)
 const pts=[],dirs=[],flies=[],cols=[],sp=[],idx=[]
 function jet(kind,A,th,w,len,delay,life,twist,col,origin=0){
    let phi=th
    const cosP=cos(phi),sinP=sin(phi)
    let D=V(cos(A)*cosP,sin(A)*cosP,sinP*deep)
    if(mode===1)D=V(cos(A)*cosP,Math.abs(sinP)*1.12,sin(A)*cosP)
    if(mode===2)D=V(cos(A)*cosP*1.6,.24+Math.abs(sinP)*.92,sin(A)*cosP)
    D.multiplyScalar(origin*radius)
    const id=pts.length/3
    let size=kind===0?(fan?55:33):kind===1?(fan?21:14):5
    let a=r(),b=r()
    for(let i=0;i<=size;i++)for(let j=0;j<2;j++){
       pts.push(i/size,j*2-1,0);dirs.push(D.x,D.y,D.z,twist)
       flies.push(w*radius,len,delay,kind)
       cols.push((col>>16)/255,((col>>8)&255)/255,(col&255)/255);sp.push(a,b,life)
       if(i>0&&!j){let p=id+i*2;idx.push(p-2,p-1,p,p,p-1,p+1)}
    }
 }
 const choose=()=>palette[Math.floor(r()*palette.length)]
 const angles=[]
 for(let i=0;i<major;i++){
    let A=(i/major)*TAU+phase+r()*.54
    if(mode===0&&A>PI&&A<TAU)A=PI+.53*(A-PI)
    let life=.54+.336*r(),strength=.81+.48*r()
    let th=(r()-.32)*.78
    let twist=(r()-.51)*.93
    let cl=palette[i%Math.max(1,palette.length-1)]
    if(mode===0){A=[.126,.594,1.21,1.86,2.48,2.89,3.57,5.91][i%8]}
    // A fountain can specify real departure angles and depth for the main
    // strokes. The finer jets inherit these directions, with random variation.
    if(fan){
       const [angle,reach,pitch,turn]=fan[i]
       A=angle*PI/180
       strength*=reach
       th=pitch!==undefined?pitch:th
       twist=turn!==undefined?turn:twist*.79
    }
    angles.push([A,th,twist,cl,strength])
    jet(0,A,th,(.022+.039*r())*scale,.219+r()*.191,.024*r(),life,twist,cl,strength)
    for(let j=0;j<12;j++){
       let q=r()-.5
       jet(j%4===0?0:1,A+.217*q,th+.157*(r()-.5),(.0039+r()*.009)*scale,.225+r()*.203,.055*r(),life*(.81+.31*r()),twist+.082*(r()-.5),blend(cl,choose(),r()*.79),strength*(.74+r()*.427))
    }
 }
 for(let i=0;i<106*amount;i++){
    let A=TAU*r()
    jet(1,A,(r()-.4)*1.24,(.0011+r()**3*.00417)*scale,.045+r()*.186,.073*r(),.29+.57*r(),(r()-.5)*.31,choose(),.73+r()*1.53)
 }
 for(let i=0;i<1100*amount;i++){
    let a=angles[Math.floor(angles.length*r())],cent=i%5!==0
    let dir=cent&&a?a[0]+(r()-.5)*.47:TAU*r()
    let th=cent&&a?a[1]+(r()-.44)*.78:(r()-.5)*2.31
    let vel=cent&&a?a[4]*(.61+r()*.94):.084+r()*1.65
    let size=.00153+.012*r()**3.91
    let life=.43+.898*r()
    jet(2,dir,th,size*scale,.16+.46*r(),.005+.172*r()**2,life,cent&&a?a[2]:r()-.5,choose(),vel)
 }
 for(let i=0;i<873*amount;i++){
    jet(2,r()*TAU,(r()-.26)*2.4,(.0014+.0057*r()**2)*scale,.14+r()*.68,.131*r(),.51+r()*.95,.4*(r()-.5),choose(),.3+1.97*r())
 }
 const g=new T.BufferGeometry()
 for(let [label,v,n] of [['position',pts,3],['dir',dirs,4],['flight',flies,4],['pigment',cols,3],['splash',sp,3]])g.setAttribute(label,new T.Float32BufferAttribute(v,n))
 g.setIndex(idx)
 const mat=new T.ShaderMaterial({defines:fan?{BRISTLE:1}:{},uniforms:{marks:world.material.uniforms.marks,time:world.material.uniforms.time,epoch:{value:when},force:{value:V(...force).multiplyScalar(radius)},dur:{value:duration},gravity:{value:gravity*radius}},vertexShader:ver,fragmentShader:frag,side:T.DoubleSide})
 let o=world.add(g,group,false,mat)
 o.position.copy(position);o.frustumCulled=false
 world.animate(t=>{o.visible=t>=when&&t<when+duration*1.68})
 return o
}
export function blossomRain(world,spots){
 for(let [i,{p,t,k,r}] of spots.entries()){
    if(i<2)continue
    let cs=[[0xff2600,0xff4400,0xff9a02,0xffe95a],[0xff8a00,0xffd900,0xff5200,0xffd111],[0xe6004f,0xff2863,0xffa4bd,0xff1468],[0x9125fc,0xd61ff4,0x1f58d6,0xf2bcff],[0x00bf71,0x1c9759,0xadf329,0xfff78e],[0xea4a74,0xff9999,0xffa1c3,0xfffcf3]][k]
    strike(world,p,t+.013,r*1.25,cs,522+i*97,{amount:.65,scale:1.48,major:3,duration:1.34,mode:1,gravity:1.32,force:[-Math.sign(p.x)*.76,-.47,.68]})
 }
 // Slow, tumbling petals live beyond the lifespan of each splash.
 let obj=world.group()
 let b=new Brush(-4,4)
 const rn=dice(182712)
 for(let j=0;j<5;j++){
    let palette=[0xf9205f,0xff7712,0xff0061,0xffd111,0xff9f8c,0xfff19d]
    let s=.039+.028*rn(),a=j*TAU/5
    b.quad([0,0,0],[s*cos(a-.61),s*sin(a-.61),.012],[1.4*s*cos(a),1.4*s*sin(a),.019],[s*cos(a+.61),s*sin(a+.61),.023],palette[j],18)
 }
 let g=b.geometry(),list=[]
 for(let j=0;j<580;j++){
    let host=world.add(g,obj)
    list.push([host,rn()*10.-5.,1.28+rn()*7.,14+rn()*43,rn()*TAU,.3+1.08*rn()])
 }
 world.animate((t,s)=>{
    obj.visible=t>1.04&&t<5.95
    if(!obj.visible)return
    for(let [o,x,y,z,a,mult] of list){
       let age=t-(z/15+.027)-.23*sin(a)
       o.visible=age>0&&z>=s-2&&z<s+33&&age<4.6
       if(!o.visible)continue
       o.position.set(x+sin(2.18*age+a),y-age*1.19+.32*cos(3.5*age-2.*a),-z+age*1.12)
       o.rotation.set(a+age*2.71,age*4.16-a,age*1.19+a)
       o.scale.setScalar(smooth(0,.24,age)*mult*smooth(.84,2.365,o.position.distanceTo(V(0,2.212,-s))))
    }
 })
}
