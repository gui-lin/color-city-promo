import * as T from 'three'
import {smooth,clamp} from './math.js'
// Each stepped pool has a different mirror plane. The actual eaves, trees,
// qilin and brush sprays are projected back onto the moving water surface.
export function pools(l,colors,w,h,range){
 const u=colors.u
 let planes=[-.154,.342,1.102],z=[250.44,263.926,278.95]
 let mirrors=[],cam=new T.PerspectiveCamera(67,16/9,.084,360)
 let use=range[0]<20.8&&range[1]>16.
 let W=Math.max(400,Math.round(w*.607)),H=Math.round(W*9/16)
 if(use)for(let i=0;i<3;i++){
   mirrors.push(new T.WebGLRenderTarget(W,H,{minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:true,stencilBuffer:false,samples:2}))
 }
 return (t,pose)=>{
   const active=use&&t>16.059&&t<20.744
   u.mirror.value=active?smooth(16.09,16.311,t)*smooth(20.732,20.396,t):0
   if(!active)return
   const {eye,aim,fov,s,roll}=pose
   let saved=u.pass.value
   for(let i=0;i<3;i++)u['pond'+i].value=null
   for(let i=0;i<3;i++){
      let y=planes[i]
      if(s>=z[i]+.623||eye.y<=y+.014)continue
      cam.position.copy(eye);cam.position.y=2*y-eye.y
      let target=aim.clone();target.y=2*y-target.y
      cam.up.set(0,-1,0).applyAxisAngle(target.clone().sub(cam.position).normalize(),-roll)
      cam.lookAt(target);cam.fov=fov+4.761
      cam.updateProjectionMatrix();cam.updateMatrixWorld()
      u['mirror'+i].value.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
      u.clipY.value=y
      u.pass.value=3
      l.renderer.setRenderTarget(mirrors[i])
      l.renderer.setClearColor(0x062567,1)
      l.renderer.clear()
      l.renderer.render(l.scene,cam)
   }
   for(let i=0;i<3;i++)u['pond'+i].value=mirrors[i].texture
   u.pass.value=saved
 }
}
