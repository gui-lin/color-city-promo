import * as T from 'three'
import {V,P,PI,TAU,cos,sin,smooth,dice,mix,clamp,pulse,key,blend,tint,axisY} from './math.js'
import {Q,Brush} from './craft.js'
import {flash,flurry,sparks,thread,path} from './flow.js'
import {drops} from './drops.js'
const center=P(.313,-.033,236.789)
const gold=0xffbf41,ivory=0xfff3c6,rose=0xf8183c
const cold=[0x58e7ff,0x2ccdda,0xe0ffff,0x0077d4,0xffaa27,0x97fffb]
const warm=[0xff5823,0xf91f45,0xffb92d,0xdc0738,0xffefd6,0xff380c]
// Each petal has a rounded foot on the water and a separate curled tip.
// The surface opens at the base first; the tip and reflected shapes lag behind.
const petalVert=`
attribute vec4 petalData;
attribute vec4 sail;
uniform float time;
varying vec2 paper;
varying vec2 kind;
varying vec3 wp;
void main(){
 float a=petalData.x,r=petalData.y,w=petalData.z,h=petalData.w;
 float f=position.y,v=position.x;
 float u=time-17.004-sail.z-.053*f;
 float bloom=smoothstep(.0,.406,u);
 float lift=smoothstep(.0,.293,u);
 float ripple=sin(max(.0,u)*9.2+1.67*sail.y);
 float top=pow(f,1.59);
 float bend=.213*sin(f*4.690+v*.617+1.13*sail.y)*v;
 float breadth=pow(max(.0,sin(3.14159*pow(f,1.16))),.737);
 float flap=v*w*(.114+.886*bloom)*breadth;
 float y=f*(.24+h*(1.59-.831*bloom))-.26*breadth*bloom;
 y+=.215*top+.222*breadth*v*v+.076*bend+.09*ripple*top;
 float radial=.049+f*(.237+bloom*(r-.237))-.183*breadth*v*v;
 y=(y+sail.w)*lift-.071*(1.-lift);
 a+=.461*(1.-bloom)*f+.213*f+.148*top*sin(1.56*(time-17.17))+.054*top*ripple;
 vec3 X=vec3(cos(a),0.,-sin(a));
 vec3 Z=vec3(sin(a),0.,cos(a));
 vec3 p=X*flap+Z*radial+vec3(0.,y,0.);
 kind=sail.xy;
 paper=position.xy;
 wp=(modelMatrix*vec4(p,1.)).xyz;
 gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
}`
const petalFrag=`
uniform sampler2D marks;
uniform float time;
varying vec2 paper;
varying vec2 kind;
varying vec3 wp;
float sat(float v){return clamp(v,0.,1.);}
float stroke(float x,float w){float t=max(.002,fwidth(x));return 1.-smoothstep(w-.5*t,w+.72*t,abs(x));}
void main(){
 float f=paper.y,v=paper.x;
 float C=kind.x;
 vec3 n=normalize(cross(dFdx(wp),dFdy(wp)));
 vec3 R=normalize(cameraPosition-wp);
 float light=.47+.47*dot(n,normalize(vec3(-.42,.86,.174)));
 float fringe=1.-abs(v);
 float sheen=pow(sat(dot(reflect(-R,n),normalize(vec3(-.548,.732,-.272)))),9.);
 float wing=sin(28.3*v+f*(v*7.32+.7))*.051+.32*texture2D(marks,vec2(v*.39,f*.29+kind.y)).r;
 float slit=1.-smoothstep(.0,.056,abs(v));
 float book=smoothstep(.04,.987,f);
 vec3 low,high;
 if(C<.5){ low=vec3(.012,.124,.265); high=vec3(.019,.888,.776); }
 else if(C<1.5){low=vec3(.601,.004,.194); high=vec3(1.,.079,.097);}
 else if(C<2.5){low=vec3(.8,.036,.099); high=vec3(1.,.369,.067);}
 else {low=vec3(1.,.296,.024); high=vec3(1.,.834,.286);}
 vec3 c=mix(low,high,book)*(.659+.338*light+.46*wing+.106*cos(5.3*v+f));
 float center=pow(1.-book,1.93);
 c+=vec3(.574,.298,.062)*(center+.281*slit+.127*sheen);
 c+=vec3(.392,.246,.154)*sheen;
 vec3 gild=mix(vec3(1.,.497,.053),vec3(1.,1.,.753),sat(sheen+.547*wing+.26+.194*sin((time-17.279)*6.2+kind.y)));
 float detail=stroke(fringe-.05,.024)+stroke(fringe-.142,.009);
 float edge=1.-smoothstep(.021,.036,fringe);
 float stem=stroke(v,.012)*(1.-smoothstep(.74,.91,f));
 float vine=stroke(abs(v)-.474*sin(5.763*f-.953),.014)*smoothstep(.117,.324,f)*(1.-smoothstep(.65,.741,f));
 float trim=clamp(detail+stem*.78+vine*.857,0.,1.);
 trim*=smoothstep(.136,.034,fwidth(v));
 c=mix(c,gild,clamp(trim+edge*.63,0.,1.));
 c+=vec3(.398,.18,.054)*pow(1.-fringe,11.)*smoothstep(.03,.38,f);
 gl_FragColor=vec4(c,1.);
}`

function flower(world){
 let p=[],extra=[],data=[],idx=[]
 const layers=[[14,2.612,.788,.278,.093,.019],[12,2.332,.849,.515,.054,.081],[10,1.761,.799,.783,.037,.127],[8,1.116,.634,.928,.0,.184]]
 for(let [j,[count,len,w,h,lag,floor]] of layers.entries()){
   for(let k=0;k<count;k++){
     let a=TAU*k/count+.371*j
     for(let v=0;v<=27;v++)for(let u=0;u<=14;u++){
        const i=p.length/3
        p.push(2*u/14-1,v/27,0)
        extra.push(a,len*(1+.044*sin(k*2.393)),w,h)
        data.push(j,a,lag+.022*cos(4.14*k+j),floor)
        if(u&&v)idx.push(i-16,i-1,i,i-16,i,i-15)
     }
   }
 }
 let g=new T.BufferGeometry()
 for(let [k,a,d] of [['position',p,3],['petalData',extra,4],['sail',data,4]])
    g.setAttribute(k,new T.Float32BufferAttribute(a,d))
 g.setIndex(idx)
 const mat=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{time:world.material.uniforms.time,marks:world.material.uniforms.marks},
    vertexShader:petalVert,fragmentShader:petalFrag})
 const host=world.group(),o=world.add(g,host,false,mat)
 host.position.copy(center);o.frustumCulled=false
 const filaments=new Brush(-4,75)
 for(let i=0;i<59;i++){
    let t=i/59*TAU
    const r=.451+.109*cos(14*t)
    let p=V(r*sin(t),.743+.124*sin(5*t),r*cos(t))
    filaments.rod([0,.24,0],p,.009,0xffcf56,75,.014,5)
    filaments.bead(p,.049,gold,null,75,7,6)
 }
 filaments.bead([0,.438,0],[.346,.199,.346],0xff7811,null,75,24,12)
 let heart=world.add(filaments,host,true)
 world.animate(t=>{
    host.visible=t>17.002&&t<18.849
    if(!host.visible)return
    host.scale.setScalar(.024+.976*smooth(17.003,17.301,t))
    host.rotation.y=.69*(t-17.23)+.069*cos(t*5.162)
    host.position.y=center.y+.038*cos(6.13*t)
    heart.scale.setScalar(.017+.98*smooth(17.05,17.296,t))
 })
}

function splash(world){
 const rn=dice(747329),sprinkle=[]
 for(let i=0;i<1218;i++){
    const a=TAU*rn(),q=rn()
    const rad=(.866+.122*cos(10*a))*q+.432
    const v=V(rad*cos(a)*11.3,3.161+3.691*rn()+1.821*cos(a*12.),rad*sin(a)*11.3)
    const p=center.clone().addScaledVector(v,.021)
    sprinkle.push([17.026+.087*rn(),.394+.31*rn(),p,v,12.26,.021+.159*rn()**1.96,i%2?0xaafff9:0x79f0ff])
 }
 sparks(world,sprinkle)
 drops(world,center,17.016,4.543,cold,1218,1.377)
 drops(world,center.clone().add(V(0,.197,0)),17.221,2.791,warm,5656,1.259)
 flash(world,center.clone().add(V(0,.269,0)),17.247,1.561,829,268,0xffb51b)
 for(let i=0;i<3;i++){
    let origin=17.012+i*.081
    let d=i%2?-1:1
    let ring=t=>{
       let u=clamp((t-origin)/.656)
       let a=TAU*d*u*1.556+i*.663
       let R=.376+(2.82+.514*i)*Math.pow(u,.68)+.071*sin(9*a)
       return center.clone().add(V(R*sin(a),.098+.133*sin(a*2.67),R*cos(a)))
    }
    thread(world,ring,origin,origin+.656,{life:.448,count:304,width:i===1?.049:.087,tone:i===1?0xffb016:0x3fc4fa,style:i===1?1:0})
 }
 // The warm centre throws a fine fan of gold pollen upward.
 const stars=[]
 for(let i=0;i<409;i++){
    let t=17.23+.457*rn(),a=rn()*TAU
    let p=center.clone().add(V(.26*sin(a),.585,.26*cos(a)))
    let v=V(2.864*sin(a),1.317+rn()*3.234,2.864*cos(a))
    stars.push([t,.24+rn()*.631,p,v,3.768,.067+.173*rn()**2,i%4===1?0xffed94:0xff9f12])
 }
 sparks(world,stars)
}

// The lamp separates from the large flower, skims over three pools, then rises.
export const ember=path([[17.094,.313,.172,236.789],[17.486,.313,.791,236.789],[17.742,.297,1.161,236.902],
 [18.016,-.177,1.421,238.285],[18.252,-.681,1.027,240.675],
 [18.572,.316,.288,246.76],[18.831,1.218,.896,252.717],
 [19.088,-.371,.681,259.36],[19.343,-1.72,1.704,265.642],
 [19.657,.361,2.673,272.723],[19.988,.413,2.516,277.972],
 [20.357,-1.622,1.128,284.462],[20.68,-1.721,1.446,289.192],
 [20.963,-.935,3.266,293.418],[21.252,-.022,5.696,296.728]])
export function carry(world){
 const root=world.group(),b=new Brush(-5,75),flame=world.group(root)
 b.bead([0,.057,0],[.348,.122,.348],0xb22319,null,76,24,8)
 b.hoop([0,.065,0],.343,.018,gold,axisY,75,49)
 b.hoop([0,.155,0],.262,.021,gold,axisY,75,44)
 for(let j=0;j<8;j++){
    let a=j*TAU/8
    function f(u,v){
      let w=.224*(2*u-1)*Math.max(.0,sin(PI*v))**.678
      let R=.161+.411*v-.034*w*w
      return V(sin(a)*R+w*cos(a),.137*v+.396*v*v+.031*Math.abs(2*u-1)+.044,cos(a)*R-w*sin(a))
    }
    b.sheet(17,8,f,(u,v)=>blend(0xffb317,rose,smooth(.07,.76,v)),76)
    for(let s of [0,1])b.rope(t=>f(s,t),15,.01,gold,75,4)
 }
 world.add(b,root,true)
 const fire=new Brush(-5,75)
 fire.bead([0,.396,0],[.171,.241,.171],ivory,null,75,16,12)
 fire.rod([0,.406,0],[.082,.807,0],.15,0xffcb71,75,.007,17)
 world.add(fire,flame,true)
 world.animate(t=>{
    root.visible=t>17.133&&t<21.296
    if(!root.visible)return
    root.position.copy(ember(t))
    root.scale.setScalar((.093+.907*smooth(17.133,17.723,t))*(1.-smooth(20.929,21.29,t)))
    root.rotation.set(.092*cos(t*6.894),t*2.45,.097*sin(t*4.371))
    flame.scale.y=1.+.134*cos(t*17.7)+.087*sin(t*21.7)
    flame.rotation.z=.116*cos(t*9.153)
 })
 const wick=t=>ember(t).add(V(0,.481*(1-smooth(20.953,21.263,t)),0))
 flurry(world,wick,17.583,21.291,{life:.291,amount:1307,size:.114,rate:1.531,radius:.095,gravity:-1.66,glow:1.276})
 let flecks=[],r=dice(579213)
 for(let j=0;j<514;j++){
   let t=17.76+r()*3.39
   let p=ember(t),f=.048+r()**1.6*.169
   p.x+=.62*(r()-.5);p.y+=r()*.29
   flecks.push([t,.619,p,V(3.816*(r()-.5),r()*1.87,4.634*r()),.926,f,j%2?0xff8433:0xffda9e])
 }
 sparks(world,flecks)
 for(let i of [1]){
    let wake=t=>{
       let q=ember(t)
       q.x+=.069*sin(t*12.3)
       q.y+=.08+.036*cos(16.*t)
       return q
    }
    thread(world,wake,17.776,21.293,{life:.226,count:462,width:t=>.012+.008*cos(31.63*t),side:.011,style:1,tone:0xffad0f})
 }
 flash(world,P(-.021,5.759,296.457),21.263,1.674,6235,255)
}

export function river(world,range){
 let [a,b]=range
 if(b>16.877&&a<18.842){flower(world);splash(world)}
 if(b>17.068&&a<22.31)carry(world)
}
