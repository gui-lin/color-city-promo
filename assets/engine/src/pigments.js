import * as T from 'three'
import {PI,TAU,V,P,clamp,sin,cos,key,smooth,dice,pulse,tint,blend,axisY} from './math.js'
import {Brush,Q} from './craft.js'
import {strike,blossomRain} from './spray.js'
import {drops} from './drops.js'
import {home} from './lantern.js'
import {impactPoint,strikes,rootPose,stride} from './action.js'
export const red=[0xff4900,0xd80922,0xff2a05,0xff8200,0xffdf0a,0xff1200,0xfe2161,0xfff299]
export const lapis=[0x074cdb,0x09acff,0xffaf20,0xde0d33,0xff7c0a,0xffd700,0x00efbf,0xffeb87]
export const gilt=[0xffdf3b,0xf59603,0x00bfab,0xff5204,0xffd512,0xf50047,0xffba19,0xfff9ac]
export const azure=[0x05187c,0x00f9de,0x0975ff,0x6d2fd0,0x04ccfe,0x05df9d,0xffbb0f,0xb3fff9]
export const plum=[0xf60046,0xff3436,0xed4ca5,0xffc305,0xfa0602,0xff7468,0x7c18bd,0xfff387]
export const green=[0x13bf6e,0x9ada06,0x04d2d3,0x00998f,0x1080fe,0xffbe00,0x7fee92,0xfcf4a1]
export const glaze=[0x05a570,0x01e7ad,0xffc604,0x097dff,0xe83002,0x96d708,0x00ae8c,0xfcd237,0x0074cd]
export const hues=[red,lapis,glaze,gilt,red,gilt,plum,gilt,red,plum,azure,azure,gilt,green,azure,green,azure,gilt,red,plum,red,gilt,lapis,gilt]
export function ignite(world,spots,range){
 const [a,b]=range
 if(a<5.8&&spots)blossomRain(world,spots)
 for(let i=0;i<strikes.length;i++){
    if(i===2||(i>6 && i<22))continue
    const t=strikes[i]
    if(t>b+.07||t<a-2.16)continue
    let p=impactPoint(i)
    if(!i){
       // A paw on the carved lid. The plume starts where it touches the lantern.
       drops(world,V(home.x-.297,home.y+.788,home.z+.125),t-.009,6.724,red,130893,1.294,true)
       strike(world,V(home.x-.316,home.y+.734,home.z+.214),t-.012,6.482,red,78161,{amount:1.62,scale:1.123,duration:1.005,force:[0,.028,.069],gravity:.833,phase:-.36,major:8})
       continue
    }
    let r=[0,6.135,6.13,3.1,7.38,6.49,4.644,3.867,8.688,6.483,5.866,8.116,7.327,5.33,7.593,5.261,7.663,4.741,7.235,5.873,6.675,3.598,13.66,8.86][i]
    let big=[1,4,8,11,14,18,22].includes(i)
    let low=[3,6,7,9,10,13,15,17,19,21].includes(i)
    const scale=low?.827:big?1.093:.969
    const dur=low?.754:big?1.023:.89
    const cs=hues[i]
    if(i<23)drops(world,p,t-.004,r*(big?.964:.941),cs,14852+359*i,big?1.42:low?.512:1.11,i===7||i===10||i===9||i===6)
    const force=[.146*sin(i*5.73),low?.057:.013,.11]
    strike(world,p,t-.014,r,cs,19847+196*i,{amount:big?1.21:low?.48:.94,scale,duration:dur,major:big?8:low?5:7,mode:big?2:1,gravity:.849,deep:.924,force,phase:.89*i})
    if(big||i===2||i===16||i===20){
       for(let j of [-1,1]){
          let b=strike(world,p,t+.005,r*1.416,[...cs.slice(2),cs[0]],65791+311*i+4*j,{major:3,mode:1,scale:.71,amount:.421,gravity:1.45,duration:dur*.874,deep:.657,force:[.484*j,.238,.422],phase:.64*i+j})
          b.scale.set(.648,.5,1.12)
       }
    }
 }
}
// Individual flecks trail behind the gold mane. No persistent line across a shot.
export function fireDust(world){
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
    if(t>27.48||t>8.463&&t<24.021){root.visible=false;return}
    root.visible=true
    for(let [o,phase,life,x,y,k] of parts){
       let age=(12.+t/life+phase)%1
       let st=stride(t-life*age),{point,yaw,size}=rootPose(st)
       const d=V(-1.641,st.height+.56+.324*sin(17.*phase+4*t),0).multiplyScalar(size).applyAxisAngle(axisY,yaw)
       o.position.copy(point).add(d)
       o.position.x+=age*x;o.position.y+=age*y-.36*age*age
       o.rotation.set(t*1.83+phase*6.2,age*TAU+3*x,phase*4.681+4.726*t)
       o.scale.setScalar(k*(.97-.844*age)*smooth(27.42,27.27,t))
    }
 })
}
