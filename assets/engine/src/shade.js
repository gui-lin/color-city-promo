import * as T from 'three'
import {P,V,smooth} from './math.js'
// Directional occlusion is recorded once per output frame. The light grid is
// snapped in its own coordinates to avoid crawling outlines on the roofs.
export function sunshine(l,colors){
 const {renderer,scene}=l
 const W=2048,span=61.44
 const target=new T.WebGLRenderTarget(W,W,{depthBuffer:true,minFilter:T.NearestFilter,magFilter:T.NearestFilter})
 target.depthTexture=new T.DepthTexture(W,W,T.UnsignedIntType)
 const depth=new T.ShaderMaterial({
    uniforms:{time:colors.u.time},
    side:T.DoubleSide,
    vertexShader:`attribute vec4 brush;
    uniform float time;
    void main(){
      float k=brush.w;
      if(abs(k-8.)<.25||abs(k-9.)<.25||abs(k-12.)<.25||abs(k-49.)<.25||abs(k-29.)<.25||abs(k-30.)<.25||abs(k-45.)<.25){
         gl_Position=vec4(2.,2.,2.,1.);
         return;
      }
      vec4 p=modelMatrix*vec4(position,1.);
      if(abs(k-5.)<.45||abs(k-24.)<.45){
        vec3 wind=p.xyz;
        p.x+=.078*sin(time*2.15+p.y*1.77+p.z*1.34+p.x*.61)+.063*cos(.77*time+p.z*.82);
        p.y+=.042*sin(3.27*time+wind.x+wind.z);
      }
      gl_Position=projectionMatrix*viewMatrix*p;
    }`,
    fragmentShader:'void main(){gl_FragColor=vec4(1.);}'
 })
 let light=new T.OrthographicCamera(-span*.5,span*.5,span*.5,-span*.5,.43,154.03)
 const direction=V(-.864,1.23,.678).normalize()
 const right=V(0,1,0).cross(direction).normalize(),up=direction.clone().cross(right).normalize()
 scene.traverse(o=>{
   if(o.isMesh&&(o.material===colors.mat||o.layers.isEnabled(2)))o.layers.enable(3)
 })
 light.layers.set(3)
 const u=colors.u
 u.shadeDepth.value=target.depthTexture
 return (t,pose)=>{
    let center=P(.0,4.649,14.663+pose.s)
    for(let axis of [right,up]){
       let v=center.dot(axis)
       center.addScaledVector(axis,Math.round(v*W/span)*(span/W)-v)
    }
    light.position.copy(center).addScaledVector(direction,84.19)
    light.lookAt(center);light.updateMatrixWorld()
    u.shadeMatrix.value.multiplyMatrices(light.projectionMatrix,light.matrixWorldInverse)
    renderer.setRenderTarget(target);renderer.setClearColor(0,0);renderer.clear()
    scene.overrideMaterial=depth;renderer.render(scene,light);scene.overrideMaterial=null
 }
}
