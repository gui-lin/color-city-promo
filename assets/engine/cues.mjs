// Derive the four sample regions from the current object's positions and camera.
import * as T from 'three'
import {cfg,at,stageTime,accents,total} from './clock.mjs'
import {camera} from './overture/route.js'
import {points} from './overture/fire.js'

function locate(a,i) {
 const frame=at(a)
 const time=frame/cfg.fps
 const {eye,aim,fov,roll}=camera(stageTime(time))
 const cam=new T.PerspectiveCamera(fov,16/9,.084,660)
 cam.position.copy(eye)
 cam.up.set(0,1,0).applyAxisAngle(aim.clone().sub(eye).normalize(),roll)
 cam.lookAt(aim)
 cam.updateMatrixWorld()
 const p=points[2+i].clone().project(cam)
 if(!(Math.abs(p.x)<1&&Math.abs(p.y)<1&&p.z<1&&p.z>-1))throw Error('落点已离开画面，请检查机位和坐标。')
 return {frame,time,uv:[(1+p.x)/2,(1-p.y)/2]}
}
console.log(JSON.stringify({fps:cfg.fps,total,beats:accents.map(locate)},null,2))
