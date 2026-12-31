import {P,V,PI,TAU,key,pulse,clamp,sin,cos,mix,smooth,axisY} from '../src/math.js'
import {camera as original} from '../src/camera.js'
import {stride,rootPose,foot} from '../src/action.js'
// All positions use the S-axis of the existing street. S increases towards
// the arch. First track backwards, bank around the jumping qilin and send
// the camera through a real, circular opening in the screen.
export const wallX=-8.4,wallS=-49.2,wallY=3.72,diameter=4.775
export const eyePoint=P(wallX+.209,wallY+.0997*diameter,wallS-.083*diameter)
export const drums=[
 // beat    X      height    S      size
 [3.781,  3.469,   1.872, -42.544, .985],
 [4.281, -3.264,   3.354, -39.462, .862],
 [4.781,  2.69,    4.286, -34.92,  .975]
]
export const beats=[1.252,1.774,3.281,...drums.map(d=>d[0]),7.276,9.573]
const lens=[
//  t     x     h       s         aimX   h      s       VFoV    bank
 [-.21,-7.008,4.067,-50.061,     -8.15,4.16,-49.59,41.76,-.067],
 [0,   -6.877,4.131,-49.99,      -8.15,4.192,-49.61,42.87,-.045],
 [.24, -6.647,4.198,-49.812,     -8.16,4.204,-49.606,43.1,-.021],
 [.517,-6.13,4.316,-49.613,       -8.18,4.161,-49.587,44.52,.008],
 [.823,-5.021,4.378,-49.365,     -8.19,4.046,-49.471,46.65,.018],
 [1.04,-4.074,4.325,-49.253,   -8.22,3.896,-49.328,48.04,.014],
 [1.255,-3.054,4.184,-49.224,  -8.23,3.746,-49.201,49.61,.002],
 [1.51,-1.52,3.918,-49.366,  -8.23,3.717,-49.209,52.45,-.006],
 [1.774,.031,3.58,-49.712, -8.11,3.619,-49.286,54.59,-.013],
 [2.14,2.47,3.039,-50.245,  -7.498,3.788,-49.482,55.3,-.023],
 [2.496,4.79,2.454,-51.09, -6.434,3.823,-49.113,56.9,-.018],
 [2.876,6.23,2.29,-52.558, -3.846,2.746,-47.88,58.3,.027],
 [3.131,6.365,2.733,-52.586,-1.086,1.344,-45.948,56.12,.045],
 [3.28,6.009,2.849,-52.352,-.699,1.236,-45.379,54.86,.034],
 [3.663,5.379,2.597,-51.956,.05,2.895,-42.636,60.67,.067],
 [4.067,3.237,3.397,-49.662,-.186,3.931,-39.661,61.61,-.056],
 [4.511,.399,4.729,-46.426,-.071,4.208,-36.402,62.121,.046],
 [4.898,-1.224,5.889,-42.945,.947,4.172,-34.032,62.36,.093],
 [5.28,-1.481,5.467,-40.113,.598,4.697,-31.35,63.43,.019],
 [5.582,-.739,4.37,-37.998,.936,4.729,-29.723,63.32,-.067],
 [6.04,.618,3.084,-33.826,.814,4.142,-24.643,67.118,.033],
 [6.527,1.613,3.684,-29.94,-.506,3.806,-19.442,66.174,.056],
 [6.929,1.459,3.246,-26.827,-.75,3.073,-16.816,62.27,.058],
 [7.28,.774,2.236,-24.356,-.196,2.529,-14.686,60.17,.021],
 [7.69,.03,1.891,-21.147,.156,2.79,-12.306,64.371,-.051],
 [8.079,-.502,2.112,-17.52,.269,3.217,-7.816,69.127,-.054],
 [8.48,-.422,2.873,-13.35,.558,3.249,-1.294,70.514,.033],
 [8.865,-.368,3.067,-9.012,-.344,2.96,4.559,67.03,.049],
 [9.176,-1.002,2.861,-5.434,-1.271,2.45,8.146,64.1,.016],
 [9.411,-1.458,2.431,-3.142,-.78,2.371,11.31,62.621,-.009],
 [9.55,-1.42,2.33,-1.98,.062,2.889,15.2,62,-.022],
 [10,-.93,2.439,1.615,.307,2.972,15.3,62,-.026]
]
export function camera(t){
 if(t>=9.661)return original(t-10)
 const [x,h,s,tx,ty,ts,f,roll]=key(t,lens)
 let j=0
 for(let [ix,a] of beats.entries()){
    let u=t-a
    if(u<=0||ix===7)continue
    j+=(ix===0?.36:ix===1?.65:ix===3||ix===4?.766:1.16)*Math.exp(-7.67*u)*sin(24.61*u)
 }
 let eye=P(x,h+.057*j*cos(27*t),s),aim=P(tx,ty,ts)
 let v=original(t-10),z=smooth(9.55,9.661,t)
 return {eye:eye.lerp(v.eye,z),aim:aim.lerp(v.aim,z),s:mix(s,v.s,z),fov:mix(f+4.05*j,v.fov,z),roll:mix(roll+.016*j*cos(32*t),v.roll,z)}
}
// Four beats on stone and three leather skins, followed by a leap to the
// moon door. The last contact inherits the original movement and camera.
const travel=[
 [1.012,-8.065,-49.31,.507,-91],
 [1.30,-8.054,-49.318,.512,-90],
 [1.57,-7.987,-49.37,.528,-85],
 [1.774,-7.803,-49.481,.539,-70],
 [2.076,-6.714,-49.854,.518,-26],
 [2.36,-5.391,-49.596,.507,24],
 [2.666,-3.501,-48.314,.516,55],
 [2.868,-2.032,-46.945,.482,46],
 [3.119,-.655,-45.456,.413,44],
 [3.203,-.588,-45.416,.381,42],
 [3.28,-.588,-45.416,.407,34],
 [3.404,.362,-44.874,.468,24],
 [3.631,2.627,-43.345,.449,34],
 [3.745,3.365,-42.799,.438,86],
 [3.781,3.469,-42.544,.451,115],
 [3.887,2.484,-41.954,.444,146],
 [4.104,-1.398,-40.664,.442,151],
 [4.238,-3.126,-39.793,.457,102],
 [4.281,-3.264,-39.462,.45,71],
 [4.386,-2.566,-38.609,.461,31],
 [4.62,1.095,-36.391,.462,26],
 [4.727,2.444,-35.397,.451,53],
 [4.781,2.69,-34.92,.466,81],
 [4.921,2.534,-33.959,.449,131],
 [5.167,1.25,-32.16,.442,149],
 [5.622,-.31,-28.489,.451,110],
 [6.028,.828,-25.234,.48,46],
 [6.409,1.026,-22.148,.512,139],
 [6.859,-1.766,-18.467,.496,152],
 [7.076,-1.561,-16.64,.503,64],
 [7.276,-.656,-15.059,.496,43],
 [7.594,.866,-12.245,.467,42],
 [7.993,1.728,-8.284,.469,77],
 [8.361,.887,-4.257,.451,129],
 [8.917,-1.651,1.267,.427,151],
 [9.325,-4.315,5.456,.35,147],
 [9.573,-5.989,7.415,.325,19],
 [9.808,-5.48,8.275,.331,8],
 [10,-4.44,9.25,.34,7]
]
const leaps=[
 [1.774,2.513,1.44],[3.281,.089,.622],[3.781,1.872,.619],[4.281,3.354,.535],[4.781,4.286,.766],
 [7.276,.244,1.64],[9.573,.032,.793]
]
export function animal(t){
 if(t>=9.573)return {...rootPose(stride(t-10)),phase:t-10}
 let [x,s,size,dir]=key(t,travel)
 let i=0
 while(i<leaps.length-2 && t>=leaps[i+1][0])i++
 let [start,from,lift]=leaps[i],[end,to]=leaps[i+1]
 let u=clamp((t-start)/(end-start))
 let phase=-1.72+u*1.293
 let y=mix(from,to,smooth(.034,.902,u))+lift*sin(PI*smooth(.005,.96,u))**1.07
 let yaw=dir*PI/180
 if(t>4.781 && t<7.276){
   y=mix(from,to,smooth(.0,.938,u))+.416*sin(PI*u)-.373*pulse(t,5.845,.411)*sin(PI*u)
 }
 if(t<1.774){
    phase=-.427-(1.774-t)*.206
    y=from+.049*(1.-smooth(1.396,1.742,t))+.109*pulse(t,1.455,.136)
 }
 const point=P(x,y,s)
 // Pitch about the ribcage. Nose, crown, hooves and tail cross the
 // stone plane individually. For three frames the whole guide is below it.
 let pitch=0
 if(t>=2.46&&t<=3.608){
    const [center,tilt]=key(t,[
       [2.449,4.553,.0],[2.661,3.767,-.109],[2.898,2.421,-.703],
       [3.014,1.173,-1.117],[3.092,-.011,-1.34],[3.193,-1.962,-1.479],
       [3.241,-2.237,.202],[3.284,-1.453,.686],[3.354,.49,.63],
       [3.446,1.959,.283],[3.569,3.424,.024],[3.611,3.659,0]])
    const m=smooth(2.46,2.674,t)*smooth(3.604,3.462,t)
    pitch=tilt*m
    const localHeight=stride(phase).height*size
    const base=V(0,localHeight,0).applyAxisAngle(V(0,0,1),pitch).applyAxisAngle(axisY,yaw)
    point.lerp(P(x,center,s).sub(base),m)
 }
 if(t>9.28){
   const e=smooth(9.364,9.572,t),m=smooth(9.53,9.573,t)
   let v=rootPose(stride(t-10))
   point.lerp(v.point,m);size=mix(size,v.size,e)
   phase=mix(phase,t-10,smooth(9.284,9.538,t))
 }
 return {point,yaw,size,phase,pitch}
}
export function anchorPoint(t){
 const {point,phase,yaw,size}=animal(t)
 const f=foot(stride(phase),false,1)
 return V(f.x+.114,f.y+.085,f.z).multiplyScalar(size).applyAxisAngle(axisY,yaw).add(point)
}
export function run(hero,t){
 const {point,phase,yaw,size,pitch=0}=animal(t)
 hero.root.visible=t>1.204
 if(!hero.root.visible)return
 const {st}=hero.play(phase)
 hero.root.position.copy(point);hero.root.rotation.set(0,yaw,pitch,"YXZ")
 const emerge=smooth(1.298,1.811,t)
 hero.root.scale.set(size,size,size*(.215+.785*emerge))
 // Head, eyes and the ends of the mane lead the turn out of the fired clay.
 const turn=smooth(1.39,1.94,t)*(1.-smooth(2.047,2.53,t))
 hero.face.rotation.y+=.596*turn+.12*sin(3.854*t)*smooth(1.31,2.15,t)*smooth(9.573,9.201,t)
 hero.face.rotation.z+=.139*pulse(t,1.613,.183)
 hero.tail.rotation.y+=.184*sin(4.927*t)*smooth(1.63,2.57,t)*smooth(9.57,9.03,t)
 hero.root.updateMatrixWorld(true)
}
