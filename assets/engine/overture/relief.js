import * as T from 'three'
import {medallion} from './medallion.js'
import {V,P,PI,TAU,dice,mix,clamp,sin,cos,smooth,axisZ} from '../src/math.js'
import {wallX,wallY,wallS,diameter,eyePoint} from './route.js'
import {Brush} from '../src/craft.js'
// Circular ceramic panel with an optional local texture.
const vertex=`
attribute vec4 brush;
varying vec3 point,slope; varying vec2 v;
uniform float now;
void main(){
 v=brush.xy;
 float r=length((v-vec2(.496,.492))*vec2(2.25,2.20));
 float age=smoothstep(1.23,1.61,now)*(1.-smoothstep(.885,.936,r));
 vec3 p=position;
 p.z=mix(p.z,.116,age);
 point=(modelMatrix*vec4(p,1.)).xyz;
 slope=normalize((vec4(normalMatrix*normal,0.)*viewMatrix).xyz);
 gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);
}`
const fragment=`
varying vec3 point,slope; varying vec2 v;
uniform vec3 eye;
uniform sampler2D relief,paper;
uniform float now;
void main(){
 vec2 u=(v-vec2(.496,.492))*vec2(2.249,2.193);
 float R=length(u);
 if(R>1.008)discard;
 vec3 brush=texture2D(paper,1.15*v).rgb;
 vec3 detail=texture2D(paper,u*2.7).rgb;
 vec3 c=texture2D(relief,v).rgb;
 vec3 n=normalize(slope);
 vec3 V=normalize(cameraPosition-point);
 vec3 l=normalize(vec3(.522,.919,.532-.215*now));
 float a=clamp(dot(n,l),0.,1.);
 float y=dot(c,vec3(.232,.693,.075));
 c=(mix(vec3(y),c,1.146)+.014*vec3(-.3,1.,.92))*(.944+.243*a);
 float vein=pow(max(0.,dot(n,normalize(V+l))),26.);
 float gloss=pow(max(0.,dot(n,normalize(V+l))),82.);
 vec2 offset=v-vec2(.4176,.6012);
 float distance=length(offset);
 float slate=smoothstep(.17,.22,now)*(1.-smoothstep(1.25,1.41,now));
 float blink=exp(-165.*(now-.305)*(now-.305))+.68*exp(-147.*(now-1.205)*(now-1.205));
 float spark=slate*(.296+.526*blink);
 float rim=1.-smoothstep(.0003,.0031,abs(distance-.0074));
 float lens=exp(-distance*94.)+.513*exp(-distance*29.);
 float horiz=exp(-abs(offset.y+.047*offset.x)*623.)*exp(-abs(offset.x)*12.83);
 float vert=exp(-abs(offset.x-.079*offset.y)*439.)*exp(-abs(offset.y)*49.);
 // The eye and the high points on the mane carry the first gold spark.
 float pulse=(now-.264)*.519+(.45-brush.r)*.048+(.47-detail.g)*.022;
 float ripple=(1.-smoothstep(.004,.038,abs(distance-pulse)))*smoothstep(.21,.399,now);
 float glaze=1.-smoothstep(.103,.196,abs(distance-pulse));
 float raised=smoothstep(.18,.56,c.r-.084*c.g);
 c+=vec3(1.,.83,.51)*(.061*vein+.143*gloss+spark*glaze*(.053+.41*vein));
 c+=vec3(1.,.563,.057)*((.071+.518*raised)*ripple+.126*glaze*raised);
 c+=vec3(1.,.582,.048)*(lens+.917*rim+.814*horiz+.384*vert)*spark;
 c+=vec3(1.,.96,.68)*blink*(.325*horiz+.411*vert+.68*exp(-distance*152.));
 float noise=.058*(brush.r-.47)+.03*(detail.g-.46);
 float front=(now-1.225)*2.147-distance+noise;
 float melt=smoothstep(-.014,.084,front)*(1.-smoothstep(.883,.929,R));
 vec3 pool=mix(vec3(.0,.198,.211),vec3(.007,.593,.477),.353+(.55-R)*.49+.26*(brush.g-.483)+.206*(brush.r-.478));
 float phi=atan(u.y,u.x);
 float radial=.018*sin(31.*phi+11.*R)+.011*sin(35.*R+7.*phi);
 pool+=vec3(.038,.299,.142)*max(0.,.93-R+radial)*(.49+.71*vein);
 pool+=vec3(.026,.116,.089)*(.52+.47*sin(32.*R+phi*7.092+5.714*brush.r));
 float edge=1.-smoothstep(.004,.057,abs(front-.022));
 c=mix(c,pool,melt);
 c+=edge*vec3(1.32,.802,.061);
 c+=.064*(detail.g-.46)+.082*(brush.r-.5);
 gl_FragColor=vec4(clamp(c,0.,1.),.941176471);
}`
export async function rosette(world,paper){
 const map=await medallion()
 map.anisotropy=8
 const w=564,h=550
 let c=document.createElement('canvas');c.width=w;c.height=h
 let g=c.getContext('2d',{willReadFrequently:true})
 g.drawImage(map.image,0,0,w,h)
 let rgba=g.getImageData(0,0,w,h).data
 const W=diameter,H=W*5028/5156
 function depth(u,v){
   let r=Math.hypot((u-.496)*2.249,(v-.492)*2.193)
   let o=4*(Math.round((1-v)*(h-1))*w+Math.round(u*(w-1)))
   const [red,green,blue]=[rgba[o]/255,rgba[o+1]/255,rgba[o+2]/255]
   let trim=.053*smooth(.893,.939,r)
   let seam=Math.min(Math.abs(sin((u-.497)*PI/.1597)),Math.abs(sin((v-.497)*PI/.1644)))
   return .113+trim+.086*red+.042*green-.031*blue-.023*(1.-smooth(.0,.135,seam))
 }
 const rt=world.group()
 rt.position.copy(P(wallX,wallY,wallS));rt.rotation.y=PI/2
 const panel=new Brush()
 panel.sheet(340,346,(u,v)=>V((u-.496)*W,(v-.492)*H,depth(u,v)),0xffffff)
 const uni={now:{value:0},paper:paper,eye:{value:eyePoint},relief:{value:map}}
 const mat=new T.ShaderMaterial({vertexShader:vertex,fragmentShader:fragment,uniforms:uni,side:T.DoubleSide})
 world.add(panel,rt,true,mat)
 const enamel=new Brush(.004,1)
 let focus=V(0,0,.182)
 for(let [r,s,c] of [[2.139,.031,0x053c46],[2.176,.02,0xffce42],[2.225,.041,0x015d56],[2.267,.012,0xfdb519]]){
    enamel.hoop(focus,r,s,c,axisZ,1,153)
 }
 for(let i=0;i<64;i++){
    const a=i*TAU/64
    enamel.bead([2.221*cos(a),2.221*sin(a),.226],[.027,.027,.033],i%4===0?0xffdd45:0x79ebda,null,1,8,6)
 }
 world.add(enamel,rt,false)
 const clouds=new Brush(.001,1)
 for(let j=0;j<9;j++){
   let a=j*TAU/9
   const point=(x,y)=>V((1.657+y)*cos(a)-x*sin(a),(1.657+y)*sin(a)+x*cos(a),.148)
   clouds.rope(u=>point((.184-.169*u)*cos(2.76*PI*u),(.17-.151*u)*sin(2.76*PI*u)),28,u=>.021-.014*u,0xffcd37,1,7)
   clouds.rope(u=>point(.183-.733*u,-.014-.196*sin(3.11*u)-.078*sin(6.*u)),19,u=>.018-.011*u,0xffff80,1,6)
   clouds.rope(u=>point(.19+.146*u,.028+.074*sin(1.7*PI*u)),12,u=>.021-.019*u,0xff9512,1,7)
 }
 const pattern=world.add(clouds,rt,true)
 world.animate(t=>{uni.now.value=t;pattern.visible=t>1.463;rt.visible=t<5.31;pattern.scale.setScalar(mix(.91,1.,smooth(1.452,1.9,t)))})
}
export function fromClay(glaze,now){
 const mat=glaze.mat
 mat.uniforms.showAt=now
 mat.fragmentShader=mat.fragmentShader.replace('uniform float time,shock;', 'uniform float time,shock,showAt;')
 .replace('gl_FragColor=vec4(clamp(c,0.,1.),.941176471);',`
 if(showAt>2.781 && showAt<3.564 && P.y<.082)discard;
 if(showAt<1.64){
    float wave=showAt-1.215-.104*distance(P,vec3(-8.13,4.196,49.596))-.027*sin(15.71*P.y+4.716*P.z);
    if(wave<0.)discard;
    c+=vec3(1.14,.641,.029)*(1.-smoothstep(.004,.073,wave));
 }
 gl_FragColor=vec4(clamp(c,0.,1.),.941176471);`)
 mat.needsUpdate=true
}
