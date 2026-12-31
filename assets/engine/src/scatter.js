import {V,P,TAU,PI,dice,cos,sin} from './math.js'
import {impactPoint} from './action.js'
import {glaze} from './pigments.js'
import {strike} from './spray.js'
import {drops} from './drops.js'
import {sparks,flash} from './flow.js'

// The camera, motion of each guide and score are unchanged. These fountains
// grow from their contact points in the same space as the scenery.
const enamel=[0xffbd02,0x00c4bb,0xf32c09,0x088ddf,0xffdd19,0x00cbb7,0xee1350,0xfe8311,0x1560b8,0xffe033]
const cinnabar=[0xff9e04,0xef0c21,0xf42c01,0xffba07,0x00c3bd,0xff4248,0xffd32e,0xf21b06,0xffaf15,0x01aabc]
const jade=[0x00ddce,0x0667ef,0x1cd9fa,0xffc00c,0x008982,0x0979d3,0xfe4f33,0x00dcbc,0xffb328,0x18c6ee,0x097bcd]
const lacquer=[0xfb2501,0xffb619,0xee113b,0xff5e00,0xffd23c,0xe80c10,0xff9221,0xf61706,0xffc700,0xff2626]
function fan(world,p,start,r,palette,seed,strokes,opts={}){
  const {w=1,life=.82,fall=.7,count=1.,force=[0,.04,.13],scale=[1,1,1],turn=[0,0,0],drop=0,air=true,depth=1}=opts
  const o=strike(world,p,start,r,palette,seed,{mode:3,fan:strokes,major:strokes.length,force,
          deep:depth,amount:count,scale:w,duration:life,gravity:fall})
  o.scale.set(...scale)
  o.rotation.set(...turn)
  if(drop)drops(world,p,start+.017,r*.932,palette,seed+2163,drop,air)
  return o
}
function arch(world){
  const p=impactPoint(2)
  // The third touchdown is at 82 percent of picture height. Throw up and
  // out, past both sides of the lens, before the camera reaches the gate.
  fan(world,p,3.266,11.73,glaze,18126,[
   [8,1.34,.22,-.017],[28,1.16,.21,-.136],[40,.827,.37,.272],[58,1.089,.327,-.122],
   [109,1.124,.197,.188],[128,1.153,.376,.144],[143,1.27,.221,.117],[166,1.312,.393,-.061],
   [19,1.25,.554,.118],[152,1.142,.61,-.142]
  ],{w:1.37,life:.923,fall:.693,count:1.371,force:[.036,.218,.149],drop:1.647,air:false})
  fan(world,p,3.308,9.89,[0x00bcc1,0x0a93e5,0xffb814,0xdbff12,0x008882],63882,
    [[14,1.32,.1,.094],[57,1.,.122,.118],[118,.992,.191,-.11],[160,1.332,.035,.044]],
    {w:.891,life:.887,fall:.561,count:.61,force:[0,.22,-.498]})
}
function closerBeats(world) {
  // Give each intervening step a brief, lower answer. The eye can still
  // pass through the opening, follow the qilin and see the roof inscription.
  const feet=impactPoint(3)
  fan(world,feet,4.269,6.74,[0xffb800,0xff6013,0x04bea9,0xffcb07,0xffa10a,0xe71f01,0x00c8c8],6187,
     [[6,1.218,.07,.042],[25,1.291,.195,-.227],[56,.913,.332,-.31],
      [122,.936,.125,.248],[151,1.078,.092,.111],[168,1.214,.287,-.06]],
     {w:1.015,count:.62,life:.548,fall:.737,force:[.009,.054,.123],drop:.487,air:false})
  const leap=impactPoint(5)
  fan(world,leap,6.772,6.11,[0x02c4ba,0x08d4ba,0xffb501,0x01af94,0x00accc,0xff8a01,0xffcf15],31477,
     [[6,1.116,.173,.11],[26,1.322,.194,.144],[52,1.03,.265,-.273],
        [126,.927,.302,.236],[152,1.432,.36,-.119],[171,1.684,.307,-.11]],
     {w:1.168,count:.678,life:.614,fall:.672,force:[-.043,.158,.214],drop:.445,air:false})
  const roof=impactPoint(6)
  fan(world,roof,7.769,6.47,[0xd60c5e,0xf51962,0xff932b,0xfd003e,0xeb1585,0xfa3956,0xf53a2c,0xffda21],812308,
     [[9,1.512,-.015,.037],[26,1.248,.24,-.201],[42,1.109,.141,-.297],
        [118,.968,.33,.322],[144,1.132,.351,-.163],[170,1.375,.146,-.084]],
     {w:1.016,count:.62,life:.579,fall:.817,force:[.046,.197,.171],drop:.42})
}
function spire(world){
  // A larger counter-fan at the first contact below the pagoda. The
  // revolving gold line remains readable as it catches each successive roof.
  const p=P(-7.91,5.677,135.374)
  fan(world,p,9.261,19.44,enamel,787111,[
    [6,1.6,.31,-.08],[24,1.414,.26,-.19],[48,1.12,.42,.08],[58,.934,.17,.24],
    [87,.759,.397,.049],[122,1.03,.2,.021],[145,1.12,.45,.233],[168,1.477,.062,.01],
    [193,1.223,.511,-.04],[-11,1.442,.743,.211]
  ],{w:1.436,life:.943,fall:.796,count:1.25,force:[-.09,.114,.259],turn:[0,.319,0],drop:1.32})
  flash(world,p,9.281,2.322,1537,206)
  // The second arc spills down on either side of the lens as it clears the spire.
  fan(world,P(-10.7,20.462,142.53),10.801,10.821,
    [0x0bada3,0xff9716,0xf81430,0x009ae2,0xffbd00,0x10c9ab,0xff421a],
    673811,[[190,1.148,.04,.286],[215,.937,.344,.13],[244,.89,.626,-.057],
       [308,.906,.164,.068],[334,1.097,.268,.18],[9,1.161,.344,-.091]],
    {w:.85,count:.692,life:.814,fall:.587,turn:[0,.578,.013],force:[0,.113,.18],drop:.919})
}
function atBell(world){
  // The chime swings away to the left. The burst starts behind the lip and
  // opens around its silhouette, then leaves the right side to the silk.
  const p=P(-.485,4.338,170.493)
  fan(world,p,13.263,2.982,cinnabar,242938,[
     [12,1.421,-.19,.154],[44,.977,.047,.238],[68,.961,.27,-.053],[121,1.136,.138,-.194],
     [162,1.303,.16,-.143],[206,1.17,.29,.197],[241,.821,.05,-.194],[298,1.125,-.38,.131],
     [338,1.463,-.22,-.268]
  ],{w:1.62,life:.622,fall:.34,count:1.416,scale:[1.15,.95,.72],force:[.096,.03,-.209],drop:1.13})
}
function atWater(world){
  // Flat radial discharge across the first pool. Petals rise through the
  // clear middle of the spiral before the little light flies away.
  const p=P(.313,.036,236.789)
  const spokes=[]
  for(let i=0;i<13;i++)spokes.push([i*360/13+5.4*sin(3.7*i),1.109+.226*cos(2.12*i),.018+.046*sin(1.7*i),.19+.093*sin(2.142*i)])
  fan(world,p,16.997,7.699,jade,122473,spokes,
    {w:1.27,life:.786,fall:.046,count:1.43,force:[0,.023,.065],turn:[-PI/2,0,0],scale:[1,1,.617]})
  const warm=[0xfc1841,0xffb403,0xfd4902,0xf81926,0xffbb0a,0xff7114,0xff0a47,0xfed01a]
  fan(world,P(.313,.164,236.789),17.153,5.737,warm,79368,spokes.filter((_,i)=>i%2===0).map(([a,b,c,d])=>[a+14,b*.96,.032,-d]),
    {w:1.177,life:.649,fall:.141,count:.792,force:[.03,0,.09],turn:[-PI/2,0,0],scale:[1,1,.55]})
  // A broken V on either side of the moving water curtain. Stay below the
  // top of the waterfall and keep the lamp's path through the centre open.
  for(let d of [-1,1]){
     const q=P(.148+d*.433,1.875,275.517)
     fan(world,q,19.391+.022*d,9.3,d>0?jade:[...jade.slice(4),...jade.slice(0,4)],791223+d,
       [[11,1.124,.311,.141],[22,1.162,.052,-.013],[37+6*d,1.139,.21,.149],[52+7*d,1.128,.371,.046],[74+3*d,1.08,.16,-.224]],
       {w:1.16,life:.943,fall:.908,count:.59,force:[.329,.184,.487],scale:[d,.982,1],drop:.44,air:false})
  }
}
function lanterns(world){
  const p=P(-.024,5.776,296.712)
  // A warm inverted fan catches the first lantern at the top of frame.
  fan(world,p,21.248,6.137,lacquer,55829,[
    [159,1.226,.176,.206],[183,1.265,.223,.049],[206,1.051,.34,-.142],
    [229,.732,.093,.385],[259,.696,-.131,.37],[302,.779,.288,-.223],
    [321,1.219,-.04,.078],[351,1.323,.114,-.092],[15,1.107,.161,.041]
   ],{w:1.146,count:.917,life:.696,fall:.918,force:[0,-.071,.146],drop:.862})
  const list=[],rn=dice(61893)
  for(let i=0;i<600;i++){
     const v=V(15.*(rn()-.5),2.171-5.61*rn(),3.17*(rn()-.623))
     list.push([21.261+.221*rn(),.367+.782*rn(),p,v,2.04,.027+.142*rn()**2,i%3?0xffd427:0xff6011])
  }
  sparks(world,list)
}
export function scatter(world,[a,b]){
   if(a<5.663 && b>3.239)arch(world)
   if(a<9.04 && b>4.18)closerBeats(world)
   if(a<12.71 && b>9.218)spire(world)
   if(a<14.62 && b>13.22)atBell(world)
   if(a<21.379 && b>16.929)atWater(world)
   if(a<22.793 && b>21.17)lanterns(world)
}
