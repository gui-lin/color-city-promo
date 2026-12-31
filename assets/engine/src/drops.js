import * as T from 'three'
import {V,TAU,cos,sin,dice,blend} from './math.js'
// Compact heads and threads of paint detach from the main jets. Flight has a
// ballistic vertical component, drag and a diminishing stretch along velocity.
const vertex=`
attribute vec4 launch;
attribute vec4 clock;
attribute vec3 color0;
uniform float time,epoch,rad;
varying vec3 tint,N,W;
void main(){
 float age=(time-epoch-clock.x)/clock.y;
 if(age<0.||age>1.){gl_Position=vec4(2.,2.,2.,1.);return;}
 float a=age;
 float live=smoothstep(.0,.041,a)*(1.-smoothstep(.62,1.,a));
 float g=clock.w;
 vec3 rise=vec3(0.,g*a*a,0.);
 vec3 d=launch.xyz;
 float drag=exp(-3.23*a);
 vec3 wp=rad*(d*(1.-drag)-rise);
 vec3 f=normalize(3.23*drag*d-vec3(0.,2.*g*a,0.));
 vec3 x=normalize(cross(f,vec3(.215,1.,-.11)));
 vec3 y=normalize(cross(f,x));
 float R=launch.w*rad;
 vec3 point=(modelMatrix*vec4(wp,1.)).xyz;
 vec3 r=cameraPosition-point;
 float close=length(r);
 float scale=R*live*smoothstep(.48,3.11,close);
 float stretch=1.+clock.z*drag;
 float throat=.88+.211*position.z-.191*position.z*position.z;
 vec3 local=position*vec3(throat,throat,stretch);
 mat3 axis=mat3(x,y,f);
 point+=scale*axis*local;
 W=point;
 N=axis*(normal*vec3(1.,1.,1./stretch));
 tint=color0;
 gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);
}`
const fragment=`
varying vec3 N,W,tint;
void main(){
 vec3 V=normalize(cameraPosition-W);
 vec3 n=normalize(N);
 vec3 L=normalize(vec3(-.616,.842,.427));
 vec3 H=normalize(V+L);
 float f=dot(L,n);
 float rim=pow(1.-clamp(dot(n,V),0.,1.),2.);
 float shine=pow(max(0.,dot(n,H)),19.);
 vec3 c=tint*(1.02+.278*f)+rim*vec3(.04,.127,.136);
 c+=vec3(1.,.991,.87)*(.69*shine+.093*max(.0,f));
 gl_FragColor=vec4(c,1.);
}`
export function drops(world,p,start,radius,palette,seed,power=1,air=false){
 const pr=dice(seed),sphere=new T.SphereGeometry(1,9,6)
 const g=new T.InstancedBufferGeometry()
 g.index=sphere.index
 g.setAttribute('position',sphere.attributes.position)
 g.setAttribute('normal',sphere.attributes.normal)
 const c=[],l=[],s=[],n=Math.round(399*power),count=17+(seed%4)
 const bunch=[]
 for(let j=0;j<count;j++){
    const a=(j+pr())*TAU/count
    let lift=air?(pr()-.5)*1.49:.082+pr()**1.734*.83
    bunch.push([a,lift,palette[j%palette.length],.461+pr()*.866])
 }
 for(let i=0;i<n;i++){
    const [A,e,col,mag]=bunch[i%count],q=A+.338*(pr()-.5),h=e+.328*(pr()-.36)
    const m=mag*(.62+.711*pr()),hue=blend(col,palette[Math.floor(pr()*palette.length)],pr()*.346)
    const size=.00281+.0112*pr()**3.64
    const dur=.426+pr()*.512
    const stretch=1.23+pr()**2*6.179
    c.push((hue>>16)/255,((hue>>8)&255)/255,(hue&255)/255)
    l.push(m*cos(q),m*h,.876*m*sin(q),size)
    s.push(pr()**1.73*.123,dur,stretch,.269+.494*pr()+.347*dur)
 }
 for(let [id,a,size] of [['color0',c,3],['launch',l,4],['clock',s,4]])g.setAttribute(id,new T.InstancedBufferAttribute(new Float32Array(a),size))
 g.instanceCount=n
 const mat=new T.ShaderMaterial({uniforms:{time:world.material.uniforms.time,epoch:{value:start},rad:{value:radius}},vertexShader:vertex,fragmentShader:fragment})
 const body=world.add(g,world.scene,false,mat)
 body.frustumCulled=false
 body.position.copy(p)
 world.animate(t=>body.visible=t>=start&&t<start+1.17)
}
