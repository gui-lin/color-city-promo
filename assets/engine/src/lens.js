import * as T from 'three'
import {V,axisX,axisY,axisZ,sin,cos,TAU,dice} from './math.js'
const vertexShader=`varying vec2 tex;void main(){tex=uv;gl_Position=vec4(position.xy,0.,1.);}`
const deepOutlines=` // In deep water the distant horizon and the seabed disappear into the same blue.
 // Keep outlines for nearby subjects, including the fins, as they cross the haze.
 if(submerged>0.){
   float nearest=min(J,min(min(l.y,r.y),min(t.y,d.y)));
   edge*=1.-submerged*smoothstep(25.,59.,nearest);
 }
`
const makeOptics=water=>`
varying vec2 tex;
uniform sampler2D pic,ink,dep;
uniform vec2 px, ofs;
uniform float w,epoch,penWidth,${water?'submerged':'focus'};
float z(vec2 p){
 float r=texture2D(dep,p).r;
 return (.084*660.)/(660.-r*(660.-.084));
}
float lum(vec3 c){return dot(c,vec3(.237,.637,.126));}
vec2 tap(vec2 p){
 return vec2(lum(texture2D(pic,p).rgb),z(p));
}
void main() {
 vec2 m=tex+ofs*px;
 vec2 rt=vec2(m.x*1.77778,m.y);
 vec4 a=texture2D(ink,rt*1.87);
 vec4 b=texture2D(ink,rt*6.1);
 vec2 rnd=vec2((a.r-.5)+.37*(b.g-.5),(b.r-.5)+.33*(a.g-.5));
 float isHero=1.-step(.00151,abs(texture2D(pic,tex).a-.941176471));
 vec2 u=tex+px*rnd*mix(1.55,.009,isHero);
 vec2 sx=vec2(px.x,0.)*penWidth,sy=vec2(0.,px.y)*penWidth;
 vec4 data=texture2D(pic,u);
 vec3 c=data.rgb;
 float amt=data.w;
 float J=z(u);
 float bias=max(.014,min(.17,2.*fwidth(J)/J));
 float Y=lum(c);
 vec2 l=tap(u-sx),r=tap(u+sx),t=tap(u+sy),d=tap(u-sy);
 vec2 f=abs(l-r)+abs(t-d);
 float model=smoothstep(.023,.16,f.y/J);
 float e=smoothstep(.082,.52,f.x);
 vec2 g=tap(u-2.12*sx+1.25*sy),h=tap(u+2.12*sx-1.25*sy);
 float stroke=max(model,e*.93);
 float shadow=smoothstep(.06,.26,(abs(g.y-h.y))/J);
 float guide=max(shadow,smoothstep(.15,.59,abs(g.x-h.x)));
 vec2 diag=mat2(.60,.80,-.80,.60)*(rt+rnd*.0011);
 float hatch=texture2D(ink,diag*.86).b;
 float hair=texture2D(ink,diag*.50).b;
 float rough=(b.a-.5);
 float cover=clamp(1.-Y,0.,1.);
 float density=smoothstep(.035,.42,cover);
 float h0=(1.-hatch)*.72+(1.-hair)*.51;
 float score=1.-smoothstep(.47,.72,Y);
 float tick=(1.-texture2D(ink,mat2(.77,.639,-.639,.77)*rt*.78).b)*score;
 float wH=mix(.006,.459,density);
 float inkValue=.994-.532*cover-.066*cover*score-wH*(h0-.216)-.123*tick;
 float noise=.02*rough+.044*(a.r-.5);
 vec3 sketch=mix(vec3(.126,.109,.158),vec3(.993,.988,.978),smoothstep(-.17,1.045,inkValue)) + noise;
 float edge=clamp(stroke*(.78+(.5-a.a)*.36)+guide*.29,0.,1.);
 edge*=1.-.62*smoothstep(26.,138.,J);
${water?deepOutlines:''} sketch=mix(sketch,vec3(.154,.134,.174)+.22*(a.r-.42),edge*.86);
 vec3 paint=mix(c,vec3(.067,.042,.123)+c*.52,min(.61,edge*.55));
 paint+=.03*rough+.021*(b.r-.5);
 vec3 rgb=mix(sketch,paint,amt);
 if(isHero>.5)rgb=c*(1.042-.089*edge);
 gl_FragColor=vec4(clamp(rgb,0.,1.)*w,1.);
}
`
const resolve=`
varying vec2 tex;
uniform sampler2D im,marks;
uniform float surfTime;
void main(){
 vec3 c=texture2D(im,tex).rgb;
 float grain=texture2D(marks,tex*vec2(1.777,1.)*1.073).a-.5;
 if(surfTime>15.58&&surfTime<24.63){
    float up=step(20.,surfTime);
    float age=surfTime-mix(15.99,23.957,up);
    vec2 v=(tex-.5)*vec2(1.777,1.);
    vec2 dir=normalize(v+vec2(.00013,.00012));
    vec2 uv=vec2(.633*atan(dir.x,dir.y),length(v)-age*.86);
    vec4 a=texture2D(marks,uv*.481);
    vec4 b=texture2D(marks,uv*1.416);
    float scatter=.68*a.r+.19*b.r+.287*a.g;
    float cover=1.-smoothstep(.014,.266,abs(age-.073*(scatter-.54)-.043*(tex.y-.5)));
    vec3 mist=mix(vec3(.123,.62,.839),vec3(.938,.984,1.),smoothstep(-.046,1.081,scatter));
    c=mix(c,mist,cover*mix(.314,.553,up)*(.771+.33*scatter));
 }
 float d=dot(tex-.5,tex-.5);
 c*=1.012-.115*d;
 c=clamp((c-.5)*1.038+.5+.024*grain,0.,1.);
 gl_FragColor=vec4(c,1.);
}
`
export function tray(canvas,w,h,blackStage=false,water=false){
 const optics=makeOptics(water)
 let renderer=new T.WebGLRenderer({canvas,antialias:false,depth:true,alpha:false,preserveDrawingBuffer:true,powerPreference:'high-performance'})
 renderer.setSize(w,h,false);renderer.autoClear=false
 let gl=renderer.getContext(),dbg=gl.getExtension('WEBGL_debug_renderer_info')
 console.log('renderer',dbg&&gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL))
 const view=new T.PerspectiveCamera(70,w/h,.084,660.)
 const scene=new T.Scene()
 const screen=new T.OrthographicCamera(-1,1,1,-1,.1,2)
 const frame=new T.WebGLRenderTarget(w,h,{depthBuffer:true,minFilter:T.NearestFilter,magFilter:T.NearestFilter})
 frame.depthTexture=new T.DepthTexture(w,h,T.UnsignedIntType)
 const sum=new T.WebGLRenderTarget(w,h,{depthBuffer:false,type:T.HalfFloatType})
 function quad(shader,uniforms,blend=false){
    let o=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({vertexShader,fragmentShader:shader,uniforms,transparent:blend,depthTest:false,depthWrite:false,blending:blend?T.AdditiveBlending:T.NoBlending}))
    o.frustumCulled=false;return o
 }
 const tone={pic:{value:frame.texture},ink:{value:null},dep:{value:frame.depthTexture},px:{value:new T.Vector2(1/w,1/h)},w:{value:0},penWidth:{value:Math.max(.98,1.359*w/1920.)},ofs:{value:new T.Vector2()},submerged:{value:0.}}
 const pen=quad(blackStage?optics.replace('float J=z(u);','float J=z(u); if(J>654.){gl_FragColor=vec4(0.,0.,0.,1.);return;}'):optics,tone,true)
 const last=quad(resolve,{im:{value:sum.texture},marks:tone.ink,surfTime:{value:-4}})
 function pass(target,q){renderer.setRenderTarget(target);renderer.render(q,screen)}
 function draw(t,count,world,colors,camera,mode=0,cb=null,shutter=.42){
    renderer.setRenderTarget(sum);renderer.setClearColor(0,0);renderer.clear()
    tone.w.value=1/count;tone.ink.value=colors.u.marks.value
    for(let j=0;j<count;j++){
      let sub=t+shutter*((j+.5)/count-.5)/30
      let pose=camera(sub)
      let {eye,aim,fov,roll,s}=pose
      view.position.copy(eye);view.up.set(0,1,0).applyAxisAngle(aim.clone().sub(eye).normalize(),roll)
      view.lookAt(aim);view.fov=fov
      let dx=count>1?(j*.7548776662+.1)%1-.5:0.,dy=count>1?(j*.56984029+.42)%1-.5:0.
      if(count>1)view.setViewOffset(w,h,dx,dy,w,h)
      else view.clearViewOffset()
      view.updateProjectionMatrix()
      colors.u.time.value=sub;colors.u.pass.value=mode
      world.update(sub,s)
      if(cb)cb({view,scene,world,colors,sub,j,pose})
      tone.ofs.value.set(dx,-dy)
      const depth=colors.u.episode.value===1?Math.max(0,Math.min(1,-eye.y/1.05)):0
      tone.submerged.value=depth*depth*(3-2*depth)
      renderer.setRenderTarget(frame);renderer.setClearColor(0xfefcf7,0);renderer.clear()
      renderer.render(scene,view)
      pass(sum,pen)
    }
    last.material.uniforms.surfTime.value=colors.u.episode.value===1?t:-4
    pass(null,last);gl.finish()
 }
 return {renderer,view,scene,frame,draw,gl}
}
