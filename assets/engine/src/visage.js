import * as T from 'three'
import {V,PI,TAU,sin,cos,dice,mix,clamp,smooth,key,tint,blend,axisX,axisY,axisZ,pulse} from './math.js'
import {Q,Brush} from './craft.js'
import {skin,metal,fibre,silk,enamel,lining,horn,tear,velvet,scale,ember,
 black,indigo,abyss,reef,teal,moss,gem,mint,bronze,fire,gold,nectar,light,
 amber,vermilion,lacquer,rose,ivory,snow,fog,sable,newB,sortColor,spline,at,col,
 section,draw,stroke,blade,sliver,vessel,flare,mirror,cloud,facet} from './form.js'

// Raised antler coronet. The tines follow the main beam, changing plane towards each tip.
function antler(b,s){
 const m=arr=>mirror(arr,s)
 const main=m([[-.142,.373,.223],[-.176,.508,.267],[-.302,.676,.342],[-.399,.855,.371],[-.604,.988,.396],[-.792,1.132,.484],[-.818,1.295,.557],[-.759,1.461,.581]])
 const beams=[
   [main,.122],
   [m([[-.221,.59,.299],[-.143,.704,.31],[.031,.846,.347],[.096,.977,.382],[.092,1.161,.397]]),.067],
   [m([[-.399,.847,.372],[-.401,1.025,.429],[-.306,1.212,.461],[-.257,1.397,.481]]),.066],
   [m([[-.743,1.105,.458],[-.886,1.17,.564],[-1.068,1.179,.687],[-1.219,1.252,.737]]),.054],
   [m([[-.801,1.22,.535],[-.73,1.389,.456],[-.642,1.47,.47],[-.594,1.587,.498]]),.034],
   [m([[-.081,.751,.321],[.067,.787,.351],[.187,.856,.38],[.22,.912,.397]]),.034]
 ]
 for(let [i,[path,w]] of beams.entries()){
    let R=t=>w*(1-.961*Math.pow(t,i===0?.917:1.345))*(1+.11*sin(PI*5*t))
    let c=(a,t)=>tint(sortColor([[0,i?gold:bronze],[.26,fire],[.66,nectar],[1,ivory]],t),.967+.078*sin(a*TAU*9+.3*t))
    let n=i?32:54
    const {point,bases}=draw(b,path,R,t=>R(t)*.889,c,horn,n,24,axisZ,(u,v)=>1+.057*cos(TAU*7*u+v+.71)+.037*sin(TAU*4*u-v))
    for(let j=0;j<(i?4:9);j++){
       let p=Array.from({length:n+1},(_,k)=>point(j/(i?4:9)+.007*cos(6*k/n),k/n,1.006))
       stroke(b,p,t=>R(t)*.066,j%3===1?0x884022:light,metal,n,5,axisY)
    }
    if(i===0)for(let j=0;j<6;j++){
       let k=2+j*1.69
       let base=bases[Math.round(k)]
       b.hoop(base.c,R(k/n)*1.019,j===0||j===4?.017:.008,j%3===1?0x964623:gold,base.e,metal,26)
    }
 }
}
function ear(b,s){
 const p=(u,t,h=0)=>{
   let a=PI*(u-.5),n=.151*(.37+.91*sin(PI*t)**.733)*(1-t**5)
   return V(-.198-.483*t+.073*sin(t*PI)+n*.381*sin(a)+h,.16+.374*t+.037*sin(t*PI)+n*cos(.17)*sin(a),s*(.266+.497*t+.043*sin(PI*t)-.527*n*sin(a)-.076*cos(a)*sin(PI*t)))
 }
 b.sheet(31,16,(u,v)=>p(u,v),(u,t)=>Math.abs(u-.5)>.374?gold:blend(0x571425,0xf57b4c,Math.pow(Math.abs(u-.5)*2,.98)),velvet)
 b.sheet(31,16,(u,v)=>p(u,v,-.093*sin(v*PI)*sin(u*PI)),(u,t)=>blend(abyss,gem,u),skin)
 for(let i of [0,1])stroke(b,u=>p(i,u),u=>.031*(1-.96*u),i?gold:ivory,metal,33,9)
 for(let i=0;i<7;i++)stroke(b,u=>p(.119+i*.061+.176*u,.12+.569*u+.031*cos(i),.014),u=>.014*(1-u),i%2?ivory:0xefab65,fibre,14,6)
}
function eye(b,s){
 // Hand-drawn canthi on a convex, slanted socket. Both eyes look forward.
 const center=V(.244,.069,s*.327)
 const out=V(.711,.073,.706*s).normalize(),across=V(-.701,0,.714*s).normalize()
 const p=(x,y,d=0)=>center.clone().addScaledVector(across,x).addScaledVector(axisY,y+.489*x).addScaledVector(out,d-1.217*x*x-.54*y*y)
 const edge=(x,t,extra=0)=>p(x*.213,(t>.5?.095:-.072)*Math.pow(Math.max(0,1.-x*x),.83),.036+extra)
 b.sheet(22,51,(u,v)=>{
    const x=u*2-1
    return p(.246*x,(.233*v-.102)*Math.pow(Math.max(0,1-x*x),.773),.029)
 },indigo,lining)
 const sclera=(u,v)=>{
   let x=2*u-1
   let height=Math.pow(Math.max(0,1-x*x),.768)
   let dx=x*.193,dy=height*(.158*v-.071)
   return p(dx,dy,.038+.026*(1.-x*x)*sin(v*PI))
 }
 b.sheet(39,93,sclera,(u,v)=>{
   let x=2*u-1,y=(1-x*x)**.768*(.158*v-.071)+.489*x*.193
   let dx=(.193*x+.032)/.076,dy=(y+.008)/.089
   let R=Math.hypot(dx,dy),A=Math.atan2(dy,dx)
   let pupil=Math.hypot(1.81*dx,1.143*dy)
   let c=R<1.19?sortColor([[0,black],[.56,0xffaf0d],[.78,0xffe867],[.954,0xff9000],[1.08,0x7e2005],[1.16,0x301223]],R):0xffde95
   if(R>1.19)c=blend(c,0xbf3605,smooth(.031,.861,Math.abs(x))*.657)
   c=tint(c,.97+.073*cos(A*27)+.068*cos(A*61))
   if(pupil<.849)c=0x100c19
   if(v>.699)c=tint(c,1-smooth(.699,.99,v)*.66)
   if(Math.hypot(dx+.196,dy-.273)<.163)c=snow
   return c
 },tear)
 for(let i of [-1,1]){
    let pts=Array.from({length:34},(_,j)=>edge(-1+j*2/33,i,.005))
    stroke(b,pts,t=>(i>0?.037:.021)*(.36+.726*sin(t*PI)**.34),i>0?0x080917:0x350724,lining,33,10,axisY)
    if(i===-1)stroke(b,pts.map(q=>q.clone().add(V(.001,-.026,.011*s))),t=>.017*sin(t*PI)**.7,nectar,metal,33,7,axisY)
 }
 // Gleam under the brow and a raised pointed outer corner.
 b.bead(p(-.048,.043,.069),.011,snow,null,ember,13,9)
 sliver(b,mirror([[.179,.164,.454],[.062,.199,.479],[-.043,.231,.456],[-.198,.273,.442]],s),.027,.033,indigo,lining)
}
function eyebrow(b,s){
 const m=ps=>mirror(ps,s)
 const shapes=[
   [[.445,.069,.166],[.376,.121,.253],[.293,.182,.321],[.139,.264,.406],[-.054,.313,.433],[-.258,.372,.422],[-.392,.487,.474]],
   [[.362,.154,.282],[.245,.241,.326],[.16,.314,.357],[.13,.384,.388],[.019,.456,.433],[-.107,.49,.451]],
   [[.185,.233,.398],[.065,.254,.459],[-.036,.244,.472],[-.208,.296,.489],[-.348,.363,.557]],
   [[.282,.212,.352],[.17,.261,.398],[.085,.34,.413],[-.083,.389,.476],[-.208,.461,.487]]
 ]
 for(let [i,pts] of shapes.entries()){
    let base=[.077,.049,.037,.041][i]
    const f=(u,t)=>sortColor([[0,i?gold:bronze],[.323,i===2?light:gold],[.735,i%2===0?nectar:ivory],[1,ivory]],t)
    const {point}=draw(b,m(pts),blade(base,.351),blade(.806*base,.273),f,i===0?metal:fibre,33,22)
    for(let k=0;k<7;k++){
       let p=Array.from({length:34},(_,n)=>point((s>0?.25:.75)+(k-3)*.063,n/33,1.039))
       stroke(b,p,t=>.0045*(.328+.694*sin(PI*t))*(1.-t**3),k%3?light:fire,metal,33,5)
    }
 }
}

function muzzle(b,s){
 const m=ps=>mirror(ps,s)
 // Horseshoe nostrils cut across the broad upper muzzle.
 const N=V(.654,.549,s*.519).normalize(),A=V(-.612,.791,s*-.075).normalize(),D=V().crossVectors(N,A).normalize()
 const p=V(.851,-.028,s*.182)
 const ring=(u,f=1,d=0)=>{
    let a=u*TAU
    return p.clone().addScaledVector(A,.049*cos(a)*f).addScaledVector(D,.072*sin(a)*f).addScaledVector(N,d-.011*cos(2*a)*f)
 }
 b.sheet(9,36,(u,v)=>ring(u,v,.009-.007*v),(u,v)=>blend(0x020612,indigo,v),lining)
 stroke(b,u=>ring(u),u=>.014+.009*sin(TAU*u),0x124650,skin,44,11,axisY)
 stroke(b,u=>ring(u*.679-.181,1.35,-.009),u=>.008*sin(u*PI)**.5,0x84c29b,metal,29,8)
 // Broad upper lip and the trailing curls at its corner.
 draw(b,m([[.889,-.171,-.012],[.883,-.173,.064],[.808,-.183,.187],[.721,-.168,.272],[.621,-.177,.244],[.518,-.148,.214],[.428,-.141,.222],[.329,-.135,.279],[.211,-.174,.358],[.112,-.181,.384]]),t=>.037+.011*cos(t*TAU),.036,[[0,0xfcb541],[.345,light],[.82,nectar],[1,bronze]],metal,39,14,axisY)
 for(let i=0;i<3;i++){
    let x=.624-.087*i
    b.bead([x,-.107-.011*(i%2),s*(.227-.033*i)],[.027,.018,.024],nectar,null,metal,10,8)
 }
 // Pearl fangs and a row of tapering smaller teeth.
 draw(b,m([[.666,-.173,.219],[.659,-.227,.218],[.638,-.291,.213],[.599,-.318,.203],[.552,-.344,.19]]),t=>.049*(1.-.982*t**1.4),t=>.031*(1-t*.998),[[0,0xc88549],[.42,ivory],[1,snow]],velvet,18,12)
 for(let i=0;i<5;i++){
    let x=.528-.045*i,z=.202+.014*i
    draw(b,m([[x,-.152,z],[x-.004,-.201,z],[x-.024,-.228,z]]),t=>.023*(1-t**2),t=>.022*(1-t**2),ivory,velvet,9,9)
 }
}
const ochre=0xd46e16
function ruff(b,s){
 const m=x=>mirror(x,s)
 // Stylised whisker pads, fin-like gold cheek guards, upturned temple.
 const shapes=[
    [[.291,-.077,.332],[.104,-.124,.437],[-.068,-.101,.477],[-.25,-.014,.497],[-.44,.094,.553]],
    [[.132,-.071,.439],[-.069,.039,.466],[-.219,.066,.461],[-.404,.163,.462],[-.53,.261,.474]],
    [[.085,-.152,.408],[-.052,-.191,.427],[-.247,-.144,.459],[-.476,-.137,.483],[-.638,-.032,.549]]
 ]
 for(let [i,pts] of shapes.entries()){
   const {point}=draw(b,m(pts),blade(.123-i*.024,.181),blade(.057),[[0,abyss],[.421,i===0?teal:reef],[.79,moss],[1,mint]],scale,33,17)
   for(let j of [-1,1]){
     let a=(s>0?.25:.75)+j*.167
     let ps=Array.from({length:34},(_,l)=>point(a,l/33,1.073))
     stroke(b,ps,t=>.013*(1.-t*t)*sin(PI*t)**.37,j>0?gold:light,metal,33,6)
   }
 }
 for(let i=0;i<4;i++){
    let x=-.023-.089*i
    let y=-.093+.032*i-.031*Math.sin(i*1.5)
    let z=.479+.012*i
    sliver(b,m([[x+.091,y-.009,z-.023],[x,y,z],[x-.081,y+.049,z],[x-.111,y+.096,z+.011]]),.017,.011,light,metal)
 }
}
function diadem(b){
 for(let s of [-1,1]){
    const m=x=>mirror(x,s)
    sliver(b,m([[.481,.083,.017],[.387,.223,.098],[.274,.347,.145],[.131,.426,.179],[-.057,.458,.208],[-.178,.526,.212]]),.067,.041,[[0,fire],[.57,gold],[1,light]],metal)
    stroke(b,m([[.455,.147,.036],[.379,.253,.075],[.262,.363,.112],[.118,.448,.07],[.052,.501,.037]]),blade(.018),ivory,metal,27,7)
    sliver(b,m([[.391,.176,.024],[.383,.259,.066],[.312,.346,.113],[.189,.437,.063],[.123,.465,.008]]),.027,.014,nectar,metal,axisY)
 }
 // Forehead jewel and median golden nose bridge.

 let sphere=new T.Quaternion().setFromEuler(new T.Euler(0,0,.793))
 let t=newB()
 facet(t,V(),[.059,.147,.066],24,0xe90009,enamel)
 facet(t,V(-.017,0,0),[.033,.182,.086],24,gold,metal)
 for(let i=0;i<t.N;i++){
    let v=V().fromArray(t.pos,i*3).applyQuaternion(sphere).add(V(.327,.303,0))
    v.toArray(t.pos,i*3)
 }
 const offset=b.N
 for(let prop of ['pos','nor','dye','ink'])for(let val of t[prop])b[prop].push(val)
 for(let j of t.ids)b.ids.push(offset+j)
 sliver(b,[[.329,.205,0],[.447,.126,0],[.537,.089,0],[.683,.088,0],[.757,.071,0]],.036,.045,[[0,gold],[1,light]],metal)
}
export function dragon(){
 const b=newB()
 vessel(b,84,[
 [-.539,.061,.024,.019],[-.49,.207,-.119,.205],[-.381,.326,-.227,.325],[-.209,.406,-.28,.411],[-.056,.427,-.287,.435],
 [.098,.387,-.244,.416],[.225,.311,-.169,.366],[.332,.224,-.143,.277],[.434,.128,-.154,.217],[.516,.07,-.173,.186],
 [.62,.057,-.19,.217],[.722,.082,-.213,.256],[.806,.068,-.201,.253],[.866,.031,-.182,.188],[.896,-.036,-.135,.098],[.912,-.077,-.084,.012]
 ],(x,a,p)=>{
    let color=sortColor([[0,reef],[.75,moss],[1.53,teal],[1.96,reef],[2.63,abyss],[3.14,indigo]],Math.abs(Math.acos(cos(a))))
    color=blend(color,0x082939,smooth(.627,.778,x))
    return tint(color,.944+.083*sin(x*18+2*a))
 },skin,84,.93,(p,x,a)=>{
   // Recede under the eyebrows, round the cheekbone.
   let eye=pulse(p.y,.087,.141)*pulse(x,.22,.169)
   p.z*=1-.16*eye
 })
 // Tapered, shaded mouth cavity.
 vessel(b,36,[[.032,-.199,-.213,.055],[.193,-.139,-.284,.316],[.383,-.135,-.316,.23],[.59,-.139,-.324,.158],[.764,-.175,-.294,.172],[.83,-.191,-.228,.091]],(x,a,p)=>blend(0x240320,0x6a0019,smooth(-.222,-.318,p.y)),lining,32)
 for(let s of [-1,1]){
    antler(b,s);ear(b,s);ruff(b,s);muzzle(b,s);eye(b,s);eyebrow(b,s)
 }
 b.bead([.878,-.173,.0],[.049,.047,.071],0xfec149,null,metal,25,16)
 for(let j=-2;j<=2;j++){
    let x=.81-.021*Math.abs(j)
    b.bead([x,-.208,.05*j],[.036,.031-.004*Math.abs(j),.027],ivory,Q(0,0,-.21),velvet,14,10)
 }
 diadem(b)
 return b
}
export function lower(){
 let b=newB()
 vessel(b,51,[[-.174,-.187,-.201,.058],[-.019,-.133,-.297,.247],[.131,-.148,-.336,.333],[.295,-.216,-.363,.258],[.49,-.271,-.386,.216],[.697,-.283,-.371,.217],[.771,-.263,-.328,.159],[.804,-.28,-.304,.049]],(x,a,p)=>blend(abyss,teal,.53+.393*sin(a*2.1+.61)),skin,46)
 b.bead([.523,-.268,0],[.199,.042,.181],0xbf1632,Q(0,0,-.032),lining,29,14)
 for(let s of [-1,1]){
    let m=p=>mirror(p,s)
    stroke(b,m([[.799,-.276,-.011],[.796,-.276,.047],[.722,-.269,.164],[.606,-.27,.206],[.415,-.244,.218],[.318,-.21,.249],[.213,-.174,.316]]),t=>.027-.011*t,light,metal,36,10,axisY)
    sliver(b,m([[.728,-.324,.081],[.625,-.358,.151],[.373,-.347,.235],[.232,-.283,.294],[.057,-.276,.352]]),.033,.023,ivory,fibre)
    draw(b,m([[.446,-.266,.203],[.433,-.223,.213],[.393,-.187,.215]]),t=>.033*(1.-t),t=>.018*(1-t),light,velvet,11,9)
 }
 return b
}
