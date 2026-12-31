import * as T from 'three'
import {V,PI,TAU,sin,cos,dice,mix,clamp,smooth,key,tint,blend,axisX,axisY,axisZ,pulse} from './math.js'
import {Q,Brush} from './craft.js'
import {skin,metal,fibre,silk,enamel,lining,horn,tear,velvet,scale,ember,
 black,indigo,abyss,reef,teal,moss,gem,mint,bronze,fire,gold,nectar,light,
 amber,vermilion,lacquer,rose,ivory,snow,fog,sable,newB,sortColor,spline,at,col,
 section,draw,stroke,blade,sliver,vessel,flare,mirror,cloud,facet} from './form.js'

// Each raised lamella follows the moving surface. The thin leading seam
// is cut across that surface, with a narrow bevel underneath the rim.
function mail(b,surf,u,v,h,w,palette,detail=1){
 let map=(a,t)=>{
   let e=2*a-1
   let x=u+(.61-t+.392*e*e*(.33+.67*t))*h
   let y=v+e*w*(.87+.133*sin(PI*t))
   let z=.008+(.018*(1-e*e)*sin(t*PI)**.789+.011*t**3+.007*t)
   return surf(x,y,z)
 }
 b.sheet(6,7,map,(a,t)=>{
   let e=2*a-1
   let f=(.37+.533*Math.pow(sin(t*PI*.729),1.5))*(1-.317*e*e)
   return sortColor(palette,f)
 },scale)
 const color=detail>1?nectar:palette.at(-1)[1]
 if(detail){
    let p=a=>map(a,.979)
    stroke(b,p,t=>(.003+.0043*sin(PI*t))*(detail>1?1.216:.773),color,detail>1?metal:skin,7,4,axisX)
 }
 if(detail>1)sliver(b,[map(.369,.734),map(.441,.814),map(.54,.844),map(.646,.738)],.005,.004,light,metal,axisX,7)
}
const palettes=[
 [[0,0x040f24],[.52,0x00293c],[.865,0x047a73],[1,0x36c6aa]],
 [[0,0x00183a],[.43,0x004152],[.8,0x05836c],[1,0x55dcb0]],
 [[0,0x052837],[.56,0x008365],[.88,0x27bb86],[1,0x77d9a1]],
 [[0,0x0b2930],[.412,0x36705e],[.814,0xa6a659],[1,0xffdd84]],
 [[0,0x532224],[.393,0xa94c13],[.796,0xffb629],[1,0xfff0a8]]
]
const ribs=[[-1.358,.06,.024,.023],[-1.299,.247,-.166,.181],[-1.175,.437,-.26,.329],[-.977,.531,-.344,.431],[-.764,.56,-.361,.47],[-.516,.499,-.383,.423],[-.235,.455,-.407,.396],[.01,.452,-.466,.409],[.286,.519,-.532,.44],[.563,.585,-.596,.479],[.863,.665,-.573,.488],[1.063,.604,-.443,.423],[1.266,.435,-.247,.287],[1.353,.202,-.081,.188],[1.402,.096,.06,.044]]
export function torso(){
 const b=newB(),r=dice(33663)
 const body=vessel(b,134,ribs,(x,a,p)=>blend(0x002534,0x0b554f,.5+.42*cos(a)),skin,68,1)
 for(let s of [-1,1]){
   const f=(x,a,d=0)=>body(x,a*s,d)
   for(let j=0;j<10;j++){
      const a=.069+j*.233
      let h=.227
      for(let i=0;i<11;i++){
         let x=-1.117+h*i+.109*(j%2)
         if(x>1.179||x< -1.213)continue
         let pal=j===9?3:j<2?0:r()>.648?2:1
         let level=(j<2&&i%3===1)||(j===8&&i%2===1)||j===9?2:1
         mail(b,f,x,a,h*1.235,.178,palettes[pal],level)
      }
   }
   // Along the keel: overlapping pale throat-to-belly plates.
   for(let i=0;i<14;i++){
     let x=.996-i*.161
     let map=(a,v)=>f(x-.171*v-.041*sin(PI*a*.5),2.225+.923*a,.021+.019*sin(v*PI))
     b.sheet(6,13,map,(a,v)=>blend(0xb58347,0xffe3af,.187+.603*v+.17*sin(a*PI)),skin)
     stroke(b,u=>map(u,.954),.008,light,metal,14,5,axisX)
   }
   // Flowing gold cicada borders and hip whorl.
   let through=(p,c,w)=>stroke(b,p.map(([x,a])=>f(x,a,.055)),t=>w*(.183+.819*sin(PI*t)**.54),c,metal,31,8)
   through([[-1.246,1.16],[-1.019,.754],[-.717,.638],[-.421,.713],[-.126,.547],[.078,.182]],light,.018)
   through([[-.79,.71],[-.665,.896],[-.488,.925],[-.374,.784],[-.493,.736],[-.542,.838]],gold,.014)
   through([[.657,2.157],[.358,1.963],[.33,1.694],[.197,1.671],[.114,1.813],[.267,1.933],[.474,1.764],[.495,1.478],[.702,1.197]],gold,.015)
 }
 for(let i=0;i<12;i++){
    let x=1.076-.188*i,p=body(x,0,.018)
    let y=p.y,h=.093+.042*cos(6*x)
    let pts=[[x+.13,y-.06,0],[x+.071,y+.023,0],[x-.06,y+.057,0],[x-.166,y+h,0]]
    sliver(b,pts,.048,.077,i%3===1?[[0,bronze],[1,nectar]]:[[0,reef],[.535,teal],[1,light]],i%3===1?metal:skin)
 }
 return b
}
export function neck(){
 const b=newB(),r=dice(61246)
 function face(t,a,d=0){
   let width=.44-.124*t+.111*Math.sin(PI*t)-.022*sin(2*PI*t)
   let depth=.511-.18*t+.088*sin(PI*t)
   return V((depth+d)*cos(a)+.019*sin(PI*t),t,(width+d)*sin(a))
 }
 b.sheet(36,61,(u,t)=>face(t,u*TAU),(u,t)=>blend(reef,abyss,.573+.396*sin(2*PI*u)),skin)
 for(let s of [-1,1]){
   let f=(t,a,d=0)=>face(t,a*s,d)
   for(let j=0;j<8;j++){
      for(let i=0;i<6;i++){
        let a=.64+.286*j,t=.099+.158*i+(j%2)*.071
        mail(b,f,t,a,.191,.199,palettes[j===0?3:j===7?0:r()>.61?1:2],j===0?2:1)
      }
   }
   for(let i=0;i<10;i++){
     let h=i*.093
     let F=(a,v)=>f(.1+h+v*.107-.061*(1.-a*a),a*.801,.028+.018*sin(PI*v))
     b.sheet(6,20,F,(a,u)=>blend(0x9b6943,0xffe4ad,.73*sin(u*PI*.84)),velvet)
     stroke(b,a=>F(a,.13),.009,nectar,metal,17,5,axisX)
   }
 }
 // The collar is fitted to the neck, with a large drop centred on the breast.
 let pt=(u,s,d=.069)=>face(.315+s-.101*cos(TAU*u),TAU*u,d)
 b.sheet(6,93,(u,v)=>pt(u,.176*v),0x99031c,silk)
 for(let h of [0,.049,.151,.193])stroke(b,u=>pt(u,h,.078),h===0||h===.193?.031:.014,h<.129?gold:light,metal,91,9,axisY)
 for(let i=0;i<28;i++){
    let pos=pt(i/28,.091,.091)
    b.bead(pos,[.042,.048,.042],i%2?light:gold,null,metal,11,8)
 }
 return b
}
export function talisman(){
 let b=newB()
 for(let [x,w,c] of [[0,.214,bronze],[.017,.176,indigo],[.035,.136,gold]]){
    b.rod([x,0,0],[x+.029,0,0],w,c,c===indigo?skin:metal,w,16)
 }
 b.hoop([.044,0,0],.204,.019,nectar,axisX,metal,44)
 for(let s of [-1,1])for(let i=0;i<4;i++){
    let a=(i+.61)*.736
    b.bead([.062,.167*cos(a),s*.167*sin(a)],.028,light,null,metal,13,8)
 }
 facet(b,V(.073,0,0),[.065,.153,.123],18,0xefa50b,metal)
 facet(b,V(.091,0,0),[.078,.127,.092],22,vermilion,enamel)
 b.hoop([.026,-.251,0],.064,.017,gold,axisX,metal,17)
 b.bead([.048,-.326,0],[.082,.089,.082],0xe21209,null,silk)
 b.hoop([.044,-.376,0],.073,.014,light,axisY,metal,16)
 let r=dice(392)
 for(let i=0;i<23;i++){
    let a=i*TAU/23
    let p=V(.041+.051*cos(a),-.37,.062*sin(a))
    let q=p.clone().add(V(-.048+.086*cos(a),-.369-.131*r(),.062*sin(a)))
    b.time=400+i*2
    stroke(b,[p,p.clone().lerp(q,.5).add(V(.041,.037,.0)),q],.012,i%6===0?gold:i%3?0xe70027:0xff3713,silk,9,5)
 }
 return b
}


// Leg volumes use a local downward axis, scaled between solved joints.
// Distinct shoulder, stifle, hock, pastern and hoof prevent the puppet look of ball joints.
export function limb(type,rear){
 const b=newB(),r=dice(9168+Number(rear)*87+type)
 const shapes=[
 rear?[[-.562,.018,.026,-.039],[-.437,.241,.121,-.089],[-.146,.351,.228,-.088],[.211,.327,.237,-.021],[.525,.265,.208,.022],[.93,.158,.143,.042],[1.148,.11,.114,.006],[1.258,.011,.017,0]]:
 [[-.489,.063,.038,0],[-.348,.224,.136,.011],[-.133,.326,.193,.019],[.19,.311,.201,.075],[.471,.247,.194,.079],[.821,.176,.151,.046],[1.08,.133,.134,.013],[1.226,.016,.02,.0]],
 [[-.151,.045,.044,.01],[-.059,.133,.136,.017],[.102,.172,.159,.004],[.282,.164,.139,.013],[.621,.113,.106,-.016],[.877,.09,.098,-.01],[1.04,.099,.097,.01],[1.128,.014,.009,.011]],
 [[-.206,.021,.031,.0],[-.083,.107,.107,0],[.088,.117,.115,.002],[.284,.096,.083,-.011],[.614,.071,.073,-.004],[.895,.09,.084,.0],[1.01,.103,.089,.002],[1.114,.047,.051,.002],[1.168,.014,.016,0]]]
 let shape=shapes[type],a0=shape[0][0],a1=shape.at(-1)[0]
 function p(t,a,d=0){
    let [x,z,c]=key(t,shape)
    return V(c+cos(a)*(x+d),-t,sin(a)*(z+d))
 }
 const tone=type===0?[[0,abyss],[.264,teal],[.56,moss],[1,reef]]:type===1?[[0,reef],[.19,teal],[.842,abyss],[1,indigo]]:[[0,abyss],[.783,0x12213b],[1,lacquer]]
 b.sheet(42,33,(u,v)=>p(mix(a0,a1,v),u*TAU),(u,v)=>tint(sortColor(tone,v),.918+.111*cos(TAU*u*3)),skin)
 if(!type){
   for(let s of [-1,1]){
      const f=(u,v,d)=>p(-u,v*s,d)
      for(let j=0;j<8;j++)for(let i=0;i<6;i++){
         let a=.119+.416*j,t=.713-i*.187+.086*(j%2)
         mail(b,f,-t,a,.258,.307,palettes[(i===0||j===0)?3:j>=6?0:j%4===0?1:2],j===0||j===7?2:1)
      }
      stroke(b,t=>p(.681-.713*t,s*(.633+t*1.638+.141*cos(6*t)),.042),t=>.016*sin(t*PI)**.584,gold,metal,33,7)
   }
 }else if(type===1){
    for(let s of [-1,1])for(let i=0;i<4;i++){
      let path=[p(.191+i*.112,.491*s,.021),p(.211+i*.112,1.539*s,.026),p(.141+i*.122,2.487*s,.021),p(.071+i*.096,2.911*s,.046)]
      sliver(b,path,.027,.019,i===0?light:i===1?gold:gem,i===0||i===1?metal:scale,axisY,16)
    }
 }else{
    for(let t of [.05,.227,.673,.851,.94])stroke(b,u=>p(t,u*TAU,.009),t>.63?.017:.011,t<.651?gold:light,metal,20,8,axisY)
    b.sheet(9,32,(u,v)=>p(.677+.236*v,u*TAU,.011),blend(fire,nectar,.34),metal)
    b.sheet(6,32,(u,v)=>p(.731+.059*v,u*TAU,.02),0xb3001a,silk)
    for(let i=0;i<5;i++){
       let x=(-2+i)/4
       let pts=[[-.08,-.111,.134*x],[-.147,-.013,.16*x],[-.23,.107-.035*i,.248*x],[-.346+.027*i,.093+.22*r(),.23*x]]
       draw(b,pts,blade(.041),blade(.036),[[0,teal],[.511,i%3===0?gold:ivory],[1,snow]],fibre,17,11)
    }
 }
 return b
}
export function shoe(){
 const b=newB()
 for(let s of [-1,1]){
    function toe(a,v,d=.0){
       let x=.079+.084*(1-v)
       return V(x+(.118+.051*(1-v)+d)*cos(a),.017+v*.167,s*(.064+.013*(1-v))+(.059+.014*(1-v)+d)*sin(a))
    }
    b.sheet(11,34,(u,v)=>toe(TAU*u,v),(u,v)=>sortColor([[0,0x201123],[.15,0x5b2616],[.27,0xc86820],[.74,0xffc145],[1,0x812c13]],v),horn)
    for(let j of [.154,.792])stroke(b,u=>toe(TAU*u,j,.001),.008,light,metal,26,6,axisY)
    b.bead([.153,.019,s*.077],[.172,.015,.069],0x46231b,null,lining,18,8)
 }
 b.bead([.04,.172,0],[.152,.083,.142],indigo,null,skin)
 b.hoop([.043,.157,0],.151,.018,nectar,axisY,metal,33)
 b.hoop([.042,.199,0],.13,.016,gold,axisY,metal,29)
 for(let j=0;j<7;j++){
    let d=(j-3)/3
    const ps=[[-.021,.179,d*.083],[-.097,.217,d*.152],[-.178,.242+.047*cos(j),d*.201],[-.282+.104*d,.264+.088*sin(j*3.41),d*.198]]
    draw(b,ps,blade(.041),blade(.039),[[0,bronze],[.32,j%3===1?gold:fog],[1,ivory]],fibre,13,7)
 }
 return b
}
