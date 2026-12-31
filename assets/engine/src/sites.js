import * as T from 'three'
import {World,Brush} from './craft.js'
import {PI,TAU,P,V,dice,cos,sin,clamp,smooth,key,mix,tint,blend} from './math.js'
import {avenue} from './dynasty.js'
import {streetLife,arbor,flora,puff} from './florist.js'
import {heroLamp} from './lantern.js'
import {spire} from './spire.js'
import {hill,escarpment} from './hill.js'
import {mountains,ridge} from './mountains.js'
import {plaza} from './plaza.js'
import {fort} from './fort.js'
import {festival} from './lights.js'
import {gorge} from './water.js'
import {arch} from './arch.js'
import {temple} from './temple.js'
import {reset} from './joinery.js'
import {red,gilt,lapis,azure,green,plum} from './pigments.js'
import {strike} from './spray.js'
// All models live together, not in separately dissolving scenes. Front and
// background can therefore occupy different phases of a colour explosion.
export function garden(world,pen,range){
 const [a,b]=range
 let spots
 function install(name,draw,seed,near,far,x,y,s,time,opts={}){
    if(a>far||b<near)return null
    reset(seed)
    const host=world.group()
    host.position.copy(P(x,y,s))
    const local=new World(host,world.material)
    const body=new Brush()
    draw(local,body,pen)
    if(body.N)local.add(body,host,true)
    host.name=name
    host.updateMatrixWorld(true)
    let vertices=0
    let v=V()
    host.traverse(o=>{
      if(!o.isMesh||o.material!==world.material)return
      const geo=o.geometry,pos=geo.attributes.position,dt=geo.attributes.brush
      for(let i=0;i<pos.count;i++){
        v.fromBufferAttribute(pos,i).applyMatrix4(o.matrixWorld)
        const k=dt.getW(i)
        const kind=k===9?4:k===23?5:k
        const h=time(v.x,v.y,-v.z,kind,dt.getZ(i))
        dt.setZ(i,h);dt.setW(i,kind)
      }
      vertices+=pos.count
    })
    console.log(name,vertices)
    world.animate((t,cameraS)=>{
       host.visible=t>near&&t<far
       if(host.visible)local.update(t,cameraS)
    })
    return host
 }
 if(a<5.71){
    avenue(world)
    heroLamp(world)
    spots=streetLife(world)
 }
 const d=Math.hypot
 install('gateway',arch,3532,-4,5.784,0,0,58,(x,y,s,k)=>{
    if(s<48.6)return 2.516+.079*(s-40)+.026*Math.abs(x)+.026*y
    const ds=d(x*.979,y*.876,(s-58.)*.827)
    const time=3.193+.048*ds+.062*sin(x*.84+y*.471)+.034*cos(s*2.9+x*1.131)
    if(s>61.2)return 3.352+.093*(s-60.3)+.069*Math.abs(x)+.031*y
    return k===63?3.574+.016*Math.abs(x):time
 })
 install('eaves',temple,21176,-5,9.448,0,0,98,(x,y,s,k)=>{
    const ds=d(1.136*(x+1.411),y*.819,s-74.086)
    const ground=5.187+ds*.042-.134*sin(.611*x+.52*s)-.049*cos(.731*s)
    const eave=5.283+.033*d(x-1.11,.941*y,s-82.1)+.041*sin(2.93*y+2.16*x)
    return k===70||y<.62?ground:Math.min(ground+.173,eave+.171+.079*sin(s+x))
 })
 if(a<4.71&&b>2.693){
     for(let i of [-1,1])strike(world,P(i*3.158,8.72,57.85),3.601+.094*i,4.57,[0xffdb29,0xff6702,0x02a98f,0x21ecee,0xff3313],6745+623*i,{major:5,amount:.667,scale:.99,duration:1.13,mode:1,force:[i*.44,.038,.239],gravity:.857})
 }
 if(a<8.968&&b>4.57){
    for(let i of [-1,1]){
       strike(world,P(i*13.66,6.069,92.28),6.035+i*.151,5.111,i<0?red:plum,9412+51*i,{major:5,amount:.63,duration:1.35,mode:1,force:[i*-.747,.103,.726],gravity:1.228})
       strike(world,P(i*4.553,9.661,97.43),6.717+i*.094,6.682,gilt,48212+i*2,{major:4,amount:.738,duration:1.24,mode:1,scale:1,gravity:1.181,force:[i*.73,.3,.06]})
    }
 }
 install('tower',spire,62119,3.4,14.61,0,0,140,(x,y,s,k,original)=>{
    if(s<117)return 7.98+.055*(s-101)+.023*d(x-1,y-6)+.131*sin(.4*x+.6*s)
    const leaf=k===5||k===6
    let r=d(x+10.70,s-142.53)
    if(r<4.161 && y>2.6 && !leaf){
       return 9.285+.077*Math.max(0.,y-2.661)+.022*sin(2.38*y+1.31*x-.78*s)
    }
    let ang=Math.atan2(s-142.53,x+10.7)
    return Math.min(9.219+.0271*r+.073*cos(ang*5.04+.33*r)+.064*cos(x*.45+1.61*s)+.023*y,9.142+.047*d(x+5.64, .689*y,s-119.713))
 })
 install('cliff',(w,b,p)=>{hill(w,b);escarpment(w,b)},99323,6.53,19.91,0,0,198,(x,y,s,k)=>{
    if(s<173.1)return 11.17+.048*(s-152.4)+.057*sin(x*.701)+.018*Math.abs(y)
    // The mountains already have local colour. Gold catches the chimed cliff.
   return 10.311+.028*d(x-1.2,.632*y,s-165.5)+.07*sin(x+.235*s)
 })
 for(let [j,[x,y,s,dx,dy,dz,e]] of [
    [-31,25,127,21,6,16,4.69],[23,32,137,21,4.28,9,4.372],[-48,32,168,20,6,15,5.39],[26.6,29.8,172,19,6,11,6.08],
    [-17.,6.31,161.37,9.23,2.578,7.83,9.301],[15.97,5.94,162.72,9.24,2.014,6.63,9.484],
    [35,-1.38,198,16,3.197,11,11.342],[-37,12,229,17,4.1,12,11.751],[37.72,23.181,232.13,19,4.85,9.742,12.294]
 ].entries()){
    if(b>2.7&&a<18.6){let g=puff(world,P(x,y,s),V(dx,dy,dz),555017+j*617,e);world.animate(t=>{g.visible=t>=2.7&&t<=18.6})}
 }
 install('ridge',mountains,6654,4.322,24.3,0,0,0,(x,y,s,k)=>{
   if(k===25)return 7.88+.018*(s-120)+.011*Math.abs(x)
   if(s<179.)return 8.78+.028*d(x*.53,y*.65,s-122.)
   if(y>15.66||Math.abs(x)>21.48)return 9.076+.023*d(x*.49,y*.55,s-139.)
   if(s>230)return 11.428+.031*d(x*.88,y,s-217)
   return 10.432+.021*d(x,y,s-165)+.109*sin(.511*x-.857*y)
 })
 install('stairs',ridge,9823,6.343,15.61,0,0,0,(x,y,s,k)=>10.938+.013*(s-161.2)+.05*sin(x+y))
 install('gorge',gorge,1055,7.169,21.997,0,0,0,(x,y,s,k)=>{
    // The pool is blue before the ribbon touches it.
    return 11.206+.021*d((x-.26)*.8,y,(s-211)*.9)+.065*sin(x*.511-s*.384)
 })
 install('fort',fort,63405,14.312,27.481,0,0,331.5,(x,y,s,k)=>{
   return 16.731+.032*(s-281.)+.051*Math.sin(2*x)
 })
 if(b>17.1){
    festival(world,range)
 }
 install('garden',plaza,772906,17.751,30.99,0,0,390,(x,y,s,k)=>{
    return 20.001+.0315*(s-341.)+.071*cos(x+y)
 })
 return spots
}
