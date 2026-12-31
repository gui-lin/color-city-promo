import {P,V,PI,TAU,sin,cos,dice,mix,clamp,smooth,key,axisY,axisZ,blend} from './math.js'
import {Brush,Q} from './craft.js'
import {path,thread,flurry,flash,sparks} from './flow.js'
import {strike} from './spray.js'
// Roof bells and tied vermilion wishes for the cliff scene.
const gold=0xffc45c,red=0xec0014,core=0x8d5024,edge=0xa16427,shadow=0x472310
const mount=P(-.672,5.422,170.211),cue=13.276
const radii=[[0,.059],[.036,.064],[.065,.155],[.103,.175],[.151,.157],[.191,.234],[.255,.288],[.326,.329],
 [.402,.363],[.574,.384],[.699,.386],[.758,.405],[.835,.424],[.896,.46],[.956,.519],[1,.567]]
function outline(u,v,relief=0){
 let a=u*TAU,R=key(v,radii)[0]+relief
 return V(R*sin(a),-.139-1.021*v-.079*v**5*cos(4*a),R*cos(a))
}
function brass(){
 const b=new Brush(-5,74)
 b.hoop(V(0,-.076,0),.098,.029,core,axisZ,74,32)
 b.hoop(V(0,-.031,0),.083,.014,gold,V(1,0,0),75,28)
 b.sheet(69,112,(u,v)=>outline(u,v),core,74)
 b.sheet(22,88,(u,v)=>outline(u,1-v*.773,-.043),shadow,74)
 b.sheet(2,88,(u,v)=>outline(u,1,-.043*v),gold,75)
 for(let [v,r,k] of [[.088,.016,75],[.135,.013,74],[.313,.013,75],[.389,.016,74],[.425,.008,75],[.686,.013,75],[.721,.018,74],[.751,.007,75],[.884,.011,74],[.949,.012,75],[.992,.019,75]]){
     b.rope(u=>outline(u,v,.002),76,r,k===75?gold:edge,k,6)
 }
 for(let i=0;i<16;i++){
   const a=i/16
   b.bead(outline(a,.361,.003),.0192,gold,null,75,10,7)
   b.bead(outline(a,.809,.006),.0185,edge,null,74,8,6)
   b.rope(u=>outline(a+.0625*u,.829+.029*cos(u*TAU),.008),23,.007,gold,75,5)
   b.rope(u=>outline(a+.0625*u,.938-.094*sin(PI*u),.006),19,.007,edge,74,5)
 }
 // Eight low-relief flowers between mouldings.
 for(let i=0;i<8;i++){
    const a=i/8
    for(let j=0;j<5;j++){
       let w=TAU*j/5+.317
       let f=(u,r)=>{
          let R=r*(.058+.029*cos(TAU*u))
          let A=w+.644*sin(TAU*u)
          return outline(a+R*sin(A)/2.427,.555+R*cos(A),.006)
       }
       b.rope(u=>f(u,1),20,.0061,gold,75,5)
    }
    b.bead(outline(a,.555,.008),.024,gold,null,75,12,8)
    for(let sign of [-1,1]){
       b.rope(u=>outline(a+.0625*sign*(.681+.169*cos(u*PI*2.18)),.56+.116*sign*sin(u*PI*1.781+.631),.006),23,.0067,edge,74,5)
    }
 }
 // Wrapped silk at the crown, and a loop left on the clapper.
 for(let i=0;i<6;i++)b.hoop(V(0,-.027*i-.059,0),.068+i*.006,.031,i%2?0xc10807:red,axisY,76,17)
 for(let side of [-1,1]){
    b.rope(u=>V(.256*side*sin(PI*u),-.076+.096*sin(PI*2*u),.146*side*sin(PI*u)),24,.037,red,76,7)
    b.bead([.067*side,-.561,.371],[.018,.028,.011],gold,null,75,10,8)
 }
 return b
}

function bell(world,position,scale,echo=0){
 const host=world.group(),body=world.group(host),tongue=world.group(host)
 host.position.copy(position);host.scale.setScalar(scale)
 world.add(brass(),body,true)
 let b=new Brush(-5,74)
 b.rod([0,-.219,0],[0,-1.338,0],.018,shadow,74,.025,9)
 b.bead([0,-1.277,0],[.102,.131,.102],edge,null,74,18,11)
 b.hoop([0,-1.303,0],.102,.011,gold,axisY,75,20)
 b.hoop([0,-1.418,0],.048,.012,gold,axisZ,75,12)
 b.bead([0,-1.459,0],[.062,.048,.051],red,null,76,11,8)
 world.add(b,tongue,true)
 const streamers=[]
 for(let i of [-1,1]){
    let knot=world.group(tongue)
    knot.position.y=-1.426
    let cut=new Brush(-5,76)
    let tip=(u,v)=>V((u-.5)*.138+i*(.04+.127*v+.243*v*v),-.731*v-.063*u*v,.143*sin(v*4.67)+.139*i*v+(u-.5)*v*.163)
    cut.sheet(22,7,tip,i===-1?red:0xcf0b14,76)
    for(let d of [.07,.93])cut.rope(v=>tip(d,v),20,.0047,gold,75,5)
    streamers.push(knot)
    world.add(cut,knot,true)
 }
 world.animate((t,s)=>{
    host.visible=t>9.85&&t<14.75
    if(!host.visible)return
    let age=Math.max(0,t-cue-.013*Math.abs(echo))
    const main=(echo===0?1:.44)
    const a=-.722*main*sin(age*7.869)*Math.exp(-age*2.08)
    const m=.054*sin(3.09*t+2.47*echo)
    body.rotation.set(.061*sin(t*2.656+echo)+.233*a,-.211+.238*sin(2.16*t+echo),a+m,'ZXY')
    tongue.rotation.set(.043*cos(3.67*t)+.134*a,.33*sin(3.941*t),a*.669+m-.127*sin(15.54*age)*main)
    for(let [i,q] of streamers.entries()){
       q.rotation.set(.147*sin(t*7.616+.953*i)+a*.586,.471*cos(t*4.619+i)-.207,.188*sin(t*6.319+i*1.269)-.61*a)
    }
 })
}
export function mountainBell(world){
 bell(world,mount,1)
 // Flanking bells on the first suspension line.
 for(let d of [-1,1]){
   let x=1.533*d
   bell(world,P(x,5.509,170.319),d===1?.547:.413,d)
   bell(world,P(x*1.471,5.659,170.379),.379,d*2)
 }
 const impact=P(-.312,4.313,170.029)
 flash(world,impact,cue,.491,2785,211,0xffd93f)
 // Hot flecks sweep off the rim at the instant of contact.
 const r=dice(9633),p=[]
 for(let k=0;k<375;k++){
    let a=r()*TAU,R=.471,t=cue+r()*.064
    let d=V(cos(a),.14+r()*.265,sin(a))
    let at=P(-.712,4.316,170.197).addScaledVector(d,R)
    let v=d.multiplyScalar(2.57+3.33*r())
    p.push([t,.252+.372*r(),at,v,3.268,.061*r()+.012,k%2?0xffd341:0xff9119])
 }
 sparks(world,p)
 for(let i of [0,1]){
   let arc=t=>{
     let q=(t-cue-.056*i)/.267,a=-2.611+q*TAU*.891
     let R=.568+q*(.627+.169*i)
     return P(-.691+R*sin(a),4.183+.125*cos(a)+.326*q-.052*i,170.211-R*cos(a))
   }
   thread(world,arc,cue+.056*i,cue+.056*i+.267,{width:i?.006:.014,life:.228,freedom:.221,tone:i?0xff6d03:0xffbe16,count:163})
 }
}

export const silkPath=path([
 [13.253,-.469,4.211,169.879],
 [13.393,-.314,3.93,169.345],
 [13.558,.591,3.993,170.99],
 [13.743,1.361,3.071,175.348],
 [13.977,.89,2.313,179.36],
 [14.264,-1.872,2.371,186.67],
 [14.56,-1.584,4.167,193.971],
 [14.821,1.416,2.578,199.274],
 [15.183,2.318,3.089,206.58],
 [15.543,-1.599,5.726,211.636],
 [15.809,-1.826,6.464,216.69],
 [16.137,2.972,5.321,221.578],
 [16.386,3.113,2.567,228.493],
 [16.583,.19,1.534,233.021],
 [16.78,-2.135,1.091,236.824],
 [16.896,-.703,.676,238.109],
 [17.003,.313,.037,236.789]])
export function silk(world){
 let width=t=>.037+.528*smooth(13.307,14.35,t)+.248*smooth(15.327,16.229,t)-.762*smooth(16.36,17.003,t)
 thread(world,silkPath,13.253,17.003,{life:.781,style:2,tone:0xe60019,width,count:546,twist:.531})
 for(let i of [-1,1]){
    const w=t=>width(t)*.212
    thread(world,silkPath,13.278,17.002,{life:.863,style:2,side:t=>i*width(t)*1.122,width:w,tone:i>0?0xff4312:0xe10010,count:446,twist:i*1.464})
    thread(world,silkPath,13.376,17.002,{life:.814,style:1,side:t=>i*width(t)*1.22,width:t=>.014+.047*width(t),tone:0xffc226,count:372,twist:i*.931})
 }
 flurry(world,silkPath,13.36,17.004,{seed:680,amount:2041,size:.104,life:.679,radius:.152,rate:2.461,gravity:1.629,glow:.371})
}
