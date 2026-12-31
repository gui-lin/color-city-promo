import * as T from 'three'
import {V,P,PI,TAU,sin,cos} from '../src/math.js'
// The stone rosette accepts the dive. A shallow turning pool and an
// annular crown sit over the inlay, leaving the centre open for the actor.
const vertex=`
uniform float time;
varying vec2 q;
void main(){
 q=position.xy;
 vec3 p=position;
 float r=length(q);
 float a=atan(q.y,q.x+.0003);
 float t=(time-2.968)*3.273;
 float rim=.969*smoothstep(.049,.473,t);
 float f=exp(-21.6*abs(r-rim));
 float g=exp(-5.09*abs(r-.83*rim));
 p.z=.073*g+f*(.104+.069*sin(8.*a+4.7*t)+.062*cos(13.*a+.641*t));
 p.z*=smoothstep(.021,.666,t)*(1.-smoothstep(1.096,1.616,t));
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}`
const fragment=`
varying vec2 q;
uniform float time;
uniform sampler2D ink;
void main(){
 float t=(time-2.968)*3.273;
 float r=length(q),a=atan(q.y,q.x+.0003);
 float twist=a+.983*r+t*3.215;
 float grain=texture2D(ink,q*.829).g-.5;
 float wet=texture2D(ink,vec2(twist*.934,.24*r)).g-.5;
 float k=.056*sin(6.*twist)+.039*sin(11.*twist+4.*r)+.103*wet+.07*grain;
 float rad=1.161*smoothstep(.017,.501,t)*(1.-smoothstep(1.015,1.842,t));
 if(r>rad*(1.+k))discard;
 float n=r/max(.04,rad)+k;
 vec3 col=mix(vec3(.013,.031,.137),vec3(.062,.327,.502),smoothstep(.2,1.,n));
 float curl=.51+.48*cos(7.*twist+5.7*r+.83*grain);
 float rim=1.-smoothstep(.013,.138,abs(n-.876));
 float glow=exp(-31.7*abs(n-.634-.047*curl))+.986*exp(-36.*abs(n-.461));
 vec3 wave=mix(vec3(.02,.762,.745),vec3(1.,.698,.018),curl);
 col+=wave*(.307*curl+.897*rim+.781*glow)+vec3(.281,.222,.124)*rim;
 col+=vec3(1.34,.76,.022)*exp(-5.1*r)*exp(-41.*(t-1.)*(t-1.));
 col+=.129*(wet+grain);
 gl_FragColor=vec4(col,1.);
}`
export function sink(world){
 const o=world.add(new T.RingGeometry(.0001,1.61,128,32),world.scene,false,new T.ShaderMaterial({
    uniforms:{time:world.material.uniforms.time,ink:world.material.uniforms.marks},
    vertexShader:vertex,fragmentShader:fragment,side:T.DoubleSide}))
 o.position.copy(P(-.588,.14,-45.416));o.rotation.x=-PI/2
 world.animate(t=>o.visible=t>=2.965&&t<3.542)
}
