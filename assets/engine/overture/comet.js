import {V,PI,TAU,axisY,dice,cos,sin,smooth} from "../src/math.js"
import {Brush} from "../src/craft.js"
import {stride} from "../src/action.js"
import {animal} from "./route.js"
// Individual flecks trail behind the gold mane. No persistent line across a shot.
export function comet(world){
 const root=world.group(),rand=dice(1847)
 let b=new Brush(-4,16)
 for(let k=0;k<5;k++){
    let a=TAU*k/5
    b.quad(V(0,.0,0),V(.023*cos(a-.59),.019*sin(a-.59),.011),V(.061*cos(a),.058*sin(a),.004),V(.023*cos(a+.59),.019*sin(a+.59),.011),k%2?0xffc21e:0xffef68,16)
 }
 const gems=[b.geometry(),new Brush(-4,4).rock(V(),.036,0xffb808).geometry(),new Brush(-4,4).rock(V(),.028,0x01edbb).geometry(),new Brush(-4,4).rock(V(),.025,0xff5314).geometry()]
 let parts=[]
 for(let i=0;i<117;i++)parts.push([world.add(gems[i%4],root),rand(),.061+rand()*.275,(rand()-.5)*1.12,(rand()-.5)*.74,.162+.671*rand()])
 world.animate(t=>{
    if(t< -8.487){root.visible=false;return}
    root.visible=true
    for(let [o,phase,life,x,y,k] of parts){
       let age=(192.+t/life+phase)%1
       const {point,yaw,size,phase:phi}=animal(t+10-life*age); const st=stride(phi)
       const d=V(-1.641,st.height+.56+.324*sin(17.*phase+4*t),0).multiplyScalar(size).applyAxisAngle(axisY,yaw)
       o.position.copy(point).add(d)
       o.position.x+=age*x;o.position.y+=age*y-.36*age*age
       o.rotation.set(t*1.83+phase*6.2,age*TAU+3*x,phase*4.681+4.726*t)
       o.scale.setScalar(k*(.97-.844*age)*smooth(-8.48,-8.253,t)*(1.+.92*smooth(-.629,-.969,t)))
    }
 })
}
