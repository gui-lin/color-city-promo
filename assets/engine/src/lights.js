import * as T from 'three'
import {V,P,TAU,PI,sin,cos,blend,tint,key,mix,clamp,dice,unit,axisX,axisY,axisZ,smooth} from './math.js'
import {Brush,Q} from './craft.js'
import {wood} from './dynasty.js'
export function paperLight(col=0xff2d05,art=false){
 const b=new Brush(-4,30)
 const face=(t,y)=>{
    let r=.55+.213*sin(PI*.75*y)+.085*y-.071*cos(PI*y)
    return V(r*sin(t*TAU),1.65*y,r*cos(t*TAU))
 }
 b.sheet(10,20,face,col,30)
 b.rod([0,1.625,0],[0,1.671,0],.871,col,30,.87,20)
 b.hoop(V(),.523,.031,0xffdc45,axisY,4,16)
 b.rod([-.48,0,0],[.48,0,0],.021,wood,4)
 b.bead([0,.074,0],[.241,.423,.233],0xfff099,null,4)
 for(let k=0;k<7;k++)b.rope(i=>face(k/7,i),6,.009,0xffbe47,4,3)
  if(art){
    function point(a,y){
      let p=face(a,y);p.x*=1.009;p.z*=1.009;return p
    }
    for(let c of [.029,.071,.927,.968])b.rope(t=>point(t,c),48,.018,0xffe679,4,5)
    for(let j=0;j<4;j++){
       const a=j*.25+.125,h=.493
       for(let i=0;i<5;i++){
         let phi=i*TAU/5+.58
         b.rope(t=>{
            let r=.096+.064*sin(t*PI)
            return point(a+r*cos(phi+t*PI*.81-.51)*.471,h+r*sin(phi+t*PI*.81-.51)*1.29)
         },13,.019,0xffde67,4,5)
         const p=point(a+.018*cos(phi),h+.054*sin(phi))
         b.bead(p,.022,0xfff7b9,null,4,6,4)
       }
       b.rope(t=>point(a+.135*(t-.5),.169+.044*sin(t*TAU)),13,.012,0xffed9c,4,4)
    }
 }
 return b.geometry(true)
}
function chrysanthemum(world,host,origin,start,radius,palette,seed){
 const random=dice(seed),v=[],rgb=[]
 for(let i=0;i<189;i++){
    const altitude=2*random()-1,az=TAU*i*.618034
    let radius=(.58+.64*random())*Math.sqrt(1-altitude*altitude)
    const col=i%3===0?0xffc341:i%5===0?0xfff2af:palette[i%palette.length]
    for(let j=0;j<23;j++){
       const x=radius*cos(az),y=radius*sin(az)
       v.push(x,y,altitude*.86)
       rgb.push((col>>16)/255,((col>>8)&255)/255,(col&255)/255,.69+.54*random())
    }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(v,3))
 g.setAttribute('pigment',new T.Float32BufferAttribute(rgb,4))
 let mat=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,
 uniforms:{time:world.material.uniforms.time,epoch:{value:start},r:{value:radius},px:{value:1.}},
 vertexShader:`
 attribute vec4 pigment;
 uniform float time,epoch,r,px;
 varying vec4 tint;
 void main(){
    float u=time-epoch;
    float i=position.x+.27*position.y;
    float age=u-.094*(1.+sin(17.*i))*.5;
    float trail=1.-(pigment.w-.69)/.54;
    float lag=1.-.547*trail;
    float t=max(0.,age-.238*trail-.21*trail*min(1.,age));
    vec3 p=position.xyz*r*(1.-exp(-2.34*t))*lag;
    p.y-=r*.216*t*t;
    float alive=smoothstep(.01,.09,t)*(1.-smoothstep(.88,2.21,age+.41*trail+.206*sin(87.*i)));
    vec4 mv=modelViewMatrix*vec4(p,1.);
    gl_Position=projectionMatrix*mv;
    gl_PointSize=clamp(px*r*(.0147+.0291*pow(1.-trail,7.))/max(1.,-mv.z),1.,18.);
    tint=vec4(mix(pigment.rgb,vec3(1.,.82,.46),.35*trail),alive*(.38+.61*pow(1.-trail,4.))*(.68+.32*cos(53.*t+64.*i)));
 }`,
 fragmentShader:`
 varying vec4 tint;
 void main(){
    float d=length(gl_PointCoord-.5);
    float glow=.47*(1.-smoothstep(.01,.51,d))+.73*(1.-smoothstep(.02,.194,d));
    gl_FragColor=vec4(tint.rgb,1.366*tint.a*glow);
 }`})
 let o=new T.Points(g,mat);o.position.copy(origin);o.frustumCulled=false;host.add(o)
 const screen=new T.Vector4()
 o.onBeforeRender=(renderer)=>{renderer.getCurrentViewport(screen);mat.uniforms.px.value=1.52*screen.w}
 world.animate(t=>{o.visible=t>start&&t<start+2.72})
}


// The closest lanterns rise faster against the moon. Position is absolute so
// the same instant can be re-rendered independently with the same light.
export function festival(world,range){
 const [a,b]=range
 const r=dice(211237),host=world.group()
 const palette=[[0xff6528,0xff500a,0xffef8c],[0xff1646,0xff2e25,0xffcc4b],[0x00edff,0x99fcf9,0xffca34],[0xee097f,0x9231fd,0xffff86]]
 const shapes=[paperLight(0xff4d0a),paperLight(0xff6f03),paperLight(0xff300e,true)]
 let embers=[]
 for(let i=0;i<147;i++){
    let k=i<76?0:1
    let s=k?353+r()*65:295+r()*54
    let sign=i%2===0?-1:1
    let x=sign*(k?9.49+27*r():2.716+15.121*r())
    let y=(k?8.6:6.291)+r()**1.51*(k?17:14)
    let sz=.112+.516*r()**1.714
    let p=r()*6,q=.35+r()*.87
    const birth=k?25.143:21.578+.38*sin(17.32*i)
    if(k&&b<19||!k&&a>27)continue
    let o=world.add(shapes[sz>.337?2:i%2],host)
    embers.push({x,y,s,p,q,sz,birth,o})
 }
 world.animate((t,cam)=>{
    host.visible=t>18.6
    for(let {x,y,s,p,q,sz,birth,o} of embers){
       let u=t-birth
       const early=birth>24?-2.47:-.274
       o.visible=cam<s+2&&s-cam<76&&u>early
       if(!o.visible)continue
       let g=sz*smooth(early,.693,u)*smooth(76,43,s-cam)
       o.scale.setScalar(g)
       o.position.copy(P(x+1.49*sin(p+t*.516),y+.73*cos(.761*t+p)+.794*u*q,s+2.715*sin(p+t*.46)))
       o.rotation.set(.124*cos(2.18*t+p),.193*t+p,.17*sin(2.51*t+p))
    }
 })
 let bursts=[
  [21.696,8.091,14.76,311.54,5.733,0],[22.052,-7.943,14.916,316.741,6.64,1],
  [22.371,7.612,13.794,323.065,5.88,2],[22.694,-8.34,15.832,337.66,6.14,1],
  [23.226,6.27,13.976,341.346,5.335,0],[23.571,-6.842,12.731,340.54,4.76,3],
  [25.239,-13.661,12.884,380.91,6.39,1],[25.682,18.393,15.671,385.961,8.646,2],
  [26.311,12.826,17.446,395.846,7.574,0],[26.756,-16.211,14.729,389.621,5.811,3],
  [27.265,-21.047,20.331,399.752,7.67,0],[27.381,21.49,20.743,396.53,7.65,1],
  [28.226,-15.693,13.74,392.667,4.74,1],[28.562,23.659,17.736,397.34,7.48,0],
  [29.152,-18.391,19.445,390.614,5.127,2],[29.178,19.118,14.831,395.17,5.317,3],
  [29.237,-23.296,17.63,398.232,6.42,0],[29.237,22.493,17.203,394.514,6.419,0]
 ]
 for(let [i,[t,x,y,s,d,c]] of bursts.entries()){
   if(t>b+.301||a>t+2.72)continue
   chrysanthemum(world,host,P(x,y,s),t,d,palette[c],684362+i*17)
 }
}
