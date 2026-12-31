import * as T from 'three'
import {V} from './math.js'
const vertex=`
uniform float time;
attribute vec3 pigment;
attribute vec4 brush;
varying vec3 C,P,N,L;
varying vec4 J;
void main(){
 C=pigment;J=brush;L=position;
 if(brush.z>1.0){
   float s=brush.y;
   float phase=fract(.01*brush.z)*6.28318;
   float amp=floor(.01*brush.z);
   float f=8.3*time-3.91*s+.528*sin(phase)+.48*position.x;
   float w=sin(f)+.51*sin(1.633*f+phase*.64);
   float bias=amp==2.?.121:amp==3.?.221:amp==4.?.041:.066;
   L.y+=bias*s*s*w;
   L.z+=bias*s*s*(.71*cos(f*.86+phase)+.36*sin(f*1.44));
   L.x+=bias*.294*s*s*cos(f+phase*.21);
 }
 P=(modelMatrix*vec4(L,1.)).xyz;

 N=normalize((vec4(normalMatrix*normal,0.)*viewMatrix).xyz);
 gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
}`
const fragment=`
varying vec3 C,P,N,L;
varying vec4 J;
uniform mat4 sunMatrix;
uniform sampler2D blocker;
uniform vec3 lightDir;
uniform float time,shock;
float sat(float f){return clamp(f,0.,1.);}
float band(float x,float t,float w){return 1.-smoothstep(.17*w,w,abs(x-t));}
float luma(vec3 c){return dot(c,vec3(.231,.675,.094));}
float hash21(vec2 p){
 p=fract(p*vec2(.1031,.11369));p+=dot(p,p.yx+19.19);
 return fract((p.x+p.y)*p.x);
}
float occlusion(vec3 n,vec3 v){
 vec4 q=sunMatrix*vec4(P+.0071*n+.0034*lightDir,1.);
 vec3 p=.5*(q.xyz/q.w+1.);
 float sum=0.;
 for(int i=0;i<13;i++){
   float a=float(i)*2.399963, r=.00149*sqrt((float(i)+.54)/13.);
   vec2 d=r*vec2(cos(a),sin(a));
   float H=texture2D(blocker,p.xy+d).r;
   sum+=smoothstep(.00007,.00091,p.z-H);
 }
 return 1.-sum/13.;
}
vec3 surface(vec3 V,vec3 n,vec3 albedo,float k){
 float fur=1.-step(.2,abs(k-3.));
 float gilt=1.-step(.2,abs(k-2.));
 float jewel=1.-step(.2,abs(k-5.));
 float scale=1.-step(.2,abs(k-10.));
 float shade=1.-step(.2,abs(k-6.));
 float horn=1.-step(.2,abs(k-7.));
 float satin=1.-step(.2,abs(k-4.));
 float coat=1.-step(.2,abs(k-9.));
 float back=1.-sat(dot(n,V));
 vec3 R=reflect(-V,n);
 float high=sat(.5+.5*n.y);
 float front=.5+.5*n.z;
 float aa=occlusion(n,V);
 float key=sat(.26+.85*dot(n,lightDir));
 float bounce=dot(n,normalize(vec3(.33,.08,-1.)));
 float sheen=smoothstep(-.091,.791,R.y);
 float richness=(.87+.13*cos(.8*L.y+.63*L.z));
 float direct=(.52+.48*aa)*key;
 vec3 tint=vec3(.414,.532,.602)+vec3(.151,.133,.108)*high;
 vec3 light=tint+vec3(.671,.544,.382)*direct;
 vec3 c=albedo*(light+.081*aa+.026);
 c*=.919+.079*smoothstep(-.731,.427,n.x);
 c+=vec3(.042,.032,.047)*(1.-high)*(1.-.72*aa);
 c=mix(c,c*vec3(1.136,1.073,.942),sat(1.33*direct));
 vec3 halfway=normalize(V+lightDir);
 float Bl=sat(dot(halfway,n));
 float highlight=pow(Bl,23.)*.131+pow(Bl,139.)*.417;
 float edge=pow(back,3.);
 float softEdge=pow(back,1.73);
 vec3 cyan=vec3(.109,.681,.76),warm=vec3(1.,.73,.297);
 vec3 strip=normalize(vec3(-.912,.43,.282));
 float glint=pow(sat(dot(R,strip)),59.);
 float sky=pow(sat(dot(R,normalize(vec3(.488,.367,-.79)))),31.);
 float gloss=sat(.394+gilt+scale*.27+jewel-.32*fur-.239*coat+.29*horn-.5*satin);
 c+=(vec3(1.,.939,.736)*highlight*aa+cyan*(.352*glint+.35*sky))*(gloss+.076);
 c+=mix(vec3(.208,.311,.421),vec3(.15,.497,.468),high)*gloss*softEdge;
 c+=warm*(.088+.633*pow(sat(bounce),3.))*edge;
 c+=vec3(.327,.244,.102)*pow(sat(dot(n,normalize(vec3(-.907,.077,-.49)))),3.)*softEdge;
 if(gilt+horn>.5){
    float inlay=sat(.5+.35*R.z+.44*R.y);
    float bright=pow(sat(dot(R,normalize(vec3(.05,.791,.43)))),13.);
    float rim=band(R.y,.237+.164*R.z,.179);
    float grove=band(R.y,-.389+.143*R.x,.29);
    vec3 gold=albedo*mix(vec3(.644,.263,.257),vec3(1.18,1.149,1.064),.45*inlay+.55*direct);
    gold+=albedo*(.151+.166*sheen);
    gold+=vec3(1.,.819,.411)*(.321*grove+.289*rim+.478*edge+.331*bright)*(.62+.38*aa);
    gold+=vec3(1.,.93,.714)*highlight*aa;
    c=mix(c,gold,.81-.326*horn);
 }
 if(fur>.5){
    float arg=6.28318*J.x;
    float comb=arg*18.+.74*sin(arg*5.+.54*J.y)+2.03*J.y;
    float twine=sin(comb)*.037+.042*sin(comb*2.16)+.04*cos(comb*.498);
    float alias=1.-smoothstep(.661,3.,fwidth(comb));
    c*=1.+twine*alias;
    c+=vec3(1.,.886,.533)*.147*pow(Bl,6.)*(.35+.65*aa);
    c+=vec3(.231,.171,.117)*softEdge;
    c=mix(c,albedo*vec3(1.,.886,.712),.12);
 }
 if(satin>.5)c+=vec3(.34,.046,.028)*pow(Bl,5.)*aa+vec3(.44,.1,.04)*edge;
 if(scale>.5)c+=vec3(.086,.331,.318)*pow(sat(dot(R,normalize(vec3(.38,.18,-.46)))),13.);
 if(jewel>.5)c+=vec3(.391,.058,.004)*pow(1.-back,3.)+.46*highlight;
 if(shade>.5)c=mix(c,albedo*.77,.74);
 if(abs(k-8.)<.21)c=albedo*(.966+.034*aa);
 if(abs(k-11.)<.21)c=albedo+vec3(.25,.104,.019)*(.782+.218*cos(time*4.61));
 c+=vec3(.491,.159,.012)*shock*(.264+.756*softEdge)*sat(.53-.469*n.y);
 return c;
}
void main(){
 vec3 n=normalize(N),V=normalize(cameraPosition-P);
 if(dot(n,V)<.0)n=-n;
 vec3 c=surface(V,n,C,J.w);
 c=mix(vec3(luma(c)),c,1.074);
 c=mix(c,1.-.151*exp(-6.623*(c-.849)),step(vec3(.849),c));
 float fur=1.-step(.23,abs(J.w-3.));
 c=mix(c,c*vec3(1.079,.97,.849)+vec3(.091,.079,.013),fur);
 c+=vec3(.083,.188,.142)*max(.0,c.g-c.r);
 float dissolve=max(smoothstep(8.215,8.465,time)*(1.-smoothstep(14.,15.,time)),smoothstep(15.,17.,time)*(1.-smoothstep(23.894,24.293,time)));
 float threshold=.35+.36*hash21(floor(P.xy*31.79)+floor(P.z*34.3))+.107*sin(P.x*4.274+P.y*5.7+P.z*3.539);
 c=mix(c,vec3(1.,.651,.092),smoothstep(.017,.453,dissolve));
 c+=vec3(.611,.451,.232)*smoothstep(.0,.236,dissolve-threshold+.283);
 if(dissolve>threshold)discard;
 gl_FragColor=vec4(clamp(c,0.,1.),.941176471);
}`
export function porcelain(l){
 const target=new T.WebGLRenderTarget(2048,2048,{minFilter:T.NearestFilter,magFilter:T.NearestFilter})
 target.depthTexture=new T.DepthTexture(2048,2048,T.UnsignedIntType)
 const sun=new T.OrthographicCamera(-3.749,3.749,3.749,-3.749,.3,31.6)
 const source=V(-.367,.689,.734).normalize(),cam=sun
 const u={lightDir:{value:source},blocker:{value:target.depthTexture},sunMatrix:{value:new T.Matrix4()},time:{value:0},shock:{value:0}}
 const depth=new T.ShaderMaterial({vertexShader:vertex,fragmentShader:'void main(){gl_FragColor=vec4(1.);}',side:T.DoubleSide,uniforms:{time:u.time}})
 const mat=new T.ShaderMaterial({uniforms:u,vertexShader:vertex,fragmentShader:fragment,blending:T.NoBlending,side:T.DoubleSide})
 const {renderer,scene}=l
 cam.layers.set(2)
 function shade(t,at,flash=0){
    u.time.value=t
    let center=at.clone().add(V(0,.883,.082))
    cam.position.copy(center).addScaledVector(source,13.8);cam.lookAt(center);cam.updateMatrixWorld(true)
    u.sunMatrix.value.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
    renderer.setRenderTarget(target);renderer.setClearColor(0,0);renderer.clear()
    scene.overrideMaterial=depth;renderer.render(scene,cam)
    scene.overrideMaterial=null
    u.time.value=t;u.shock.value=flash
 }
 return {mat,u,shade}
}
