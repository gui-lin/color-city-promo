import * as T from 'three'
import {P,V,TAU,PI,sin,cos,dice,blend,clamp,pulse,smooth,mix} from '../src/math.js'
import {strike} from '../src/spray.js'
import {drops} from '../src/drops.js'
import {wallX,wallS,wallY,anchorPoint,eyePoint,beats,drums} from './route.js'
const kiln=[0xffc21a,0x01e4b8,0xff9306,0xffef5e,0xffc205,0x049662,0xff760b,0x15dfbd,0x098de1,0xffff87,0xffde19,0x118f7e]
const shards=[0x02d6bf,0xffba00,0x076aff,0xffe344,0x0ee5b3,0x00a856,0xff9000,0x09c6cb,0x03db98,0xffd21b]
const spring=[0xfa2411,0xffb40c,0xff0b49,0x0741d5,0xff7424,0xffd907,0x0dded3,0xea0356,0xf63707,0x6a0ba7,0xff5876,0xffbb24,0xed0231,0xffef95]
const drum=[0xe80517,0xff5800,0xffb800,0xf31c07,0xb80e4f,0xffbc05,0xff2702,0x08bde1,0xff4a05,0xff9506,0xffda0a,0xe50131,0xf51408,0xff6212]
const moon=[0x0844da,0x06decd,0xffc400,0xfd120c,0x07e8bb,0x0077fc,0xff9401,0xef0925,0xff7802,0xe70c49,0x0099ec,0xffdf21,0xff1411,0x04d2d1,0x0c65e1,0xffa51e]
const blossom=[0x0746ee,0x16bafa,0xffb800,0xee0937,0xec0471,0xff2c27,0xcc19ab,0x7726dc,0x0accec,0xff9c0e,0xf60d5a,0xffda3d]
export const brushColours=[kiln,shards,spring,drum,blossom,drum,moon,drum]
export const points=[eyePoint.clone().add(V(.123,0,0)),P(wallX+.526,wallY-.32,wallS),P(-.588,.135,-45.416),...drums.map(([a,x,h,s])=>P(x,h+.052,s)),...beats.slice(6).map(anchorPoint)]
function fan(world,p,t,R,pal,seed,fan,{w=1,count=1,duration=.85,fall=.66,depth=1,yaw=0,force=[0,.09,.19],scale=[1,1,1]}={}){
 const o=strike(world,p,t,R,pal,seed,{mode:3,fan,major:fan.length,deep:depth,amount:count,scale:w,duration,gravity:fall,force})
 o.scale.set(...scale);o.rotation.y=yaw
 return o
}
// Turn the brush vectors around the drum normal. The heads outrun
// the tails, so the pigment peels away in the shape of a peony.
function peony(world,skin,t,radius,pal,seed,n,energy,w,count,delay=0,life=.884,axis=[-.263,.409,.887],depth=1){
 const r=dice(seed),layout=[]
 for(let i=0;i<n;i++){
    const a=(i+.19*r())*360/n
    layout.push([a,.83+.442*r(),.207+.43*r(),(r()-.45)*1.02])
 }
 const strokes=fan(world,skin,t+delay,radius,pal,seed*3,layout,{w,count,duration:life,fall:.57,depth,force:[0,.176,depth<0?-.952:.166]})
 strokes.quaternion.setFromUnitVectors(V(0,0,1),V(...axis).normalize())
 const mat=strokes.material
 mat.uniforms.twirl={value:energy}
 mat.vertexShader=mat.vertexShader.replace('uniform float epoch;', 'uniform float epoch,twirl;').replace(
   'vec3 D=dir.xyz;',`vec3 D=dir.xyz;
    float orbit=twirl*(1.-exp(-2.87*s))*(.69+.63*splash.x)+.17*k*sin(7.16*s);
    vec2 p=D.xy;
    D.xy=vec2(p.x*cos(orbit)-p.y*sin(orbit),p.x*sin(orbit)+p.y*cos(orbit));
    D.z*=.91+.47*sin(s*9.81+splash.y*5.393);`)
 mat.needsUpdate=true
 return strokes
}
// Fragments of glazed clay and folded gold leaf. A back, a wall and a
// different front colour read as a real, turning sliver in flight.
const vertex=`
attribute vec4 fly,spec;
attribute vec3 col;
uniform float time,at,extent,vertical,life;
varying vec3 C,N,W;
mat3 roll(float a,vec3 v){
 float c=cos(a),s=sin(a),f=1.-c;
 return mat3(c+v.x*v.x*f,v.y*v.x*f+v.z*s,v.z*v.x*f-v.y*s,
 v.x*v.y*f-v.z*s,c+v.y*v.y*f,v.z*v.y*f+v.x*s,
 v.x*v.z*f+v.y*s,v.y*v.z*f-v.x*s,c+v.z*v.z*f);
}
void main(){
 float u=(time-at-spec.w)/life;
 if(u<0.||u>1.0){gl_Position=vec4(3.,3.,3.,1.);return;}
 vec3 ad=normalize(spec.xyz);
 mat3 spin=roll(u*(5.+31.*spec.y)+9.*spec.x,ad);
 float drag=1.-exp(-3.4*u);
 vec3 k=fly.xyz*drag;
 k.y+=vertical*u-.651*u*u;
 vec3 q=(modelMatrix*vec4(k*extent,1.)).xyz;
 float keep=smoothstep(.002,.037,u)*(1.-smoothstep(.58,1.,u));
 float rad=keep*fly.w*extent*smoothstep(.416,2.78,length(cameraPosition-q));
 mat3 A=mat3(modelMatrix)*spin;
 W=q+A*(position*vec3(1.+spec.y,1.4,.24))*rad;
 C=col;
 N=normalize(A*normal);
 gl_Position=projectionMatrix*viewMatrix*vec4(W,1.);
}`
const fragment=`
varying vec3 C,N,W;
void main(){
 vec3 n=normalize(N),v=normalize(cameraPosition-W);
 vec3 L=normalize(vec3(-.4,.71,.58));
 vec3 c=mix(C,C*vec3(1.42,.831,.504)+vec3(.102,.003,.0),smoothstep(.1,.83,n.z));
 c*=.86+.28*dot(n,L);
 c+=vec3(.933,.68,.14)*pow(max(0.,dot(n,normalize(v+L))),7.);
 gl_FragColor=vec4(c,1.);
}`
function chips(world,center,at,extent,pal,seed,n,yaw,life,vertical){
 const r=dice(seed),model=new T.IcosahedronGeometry(1,0),g=new T.InstancedBufferGeometry()
 g.setAttribute('position',model.attributes.position);g.setAttribute('normal',model.attributes.normal)
 let fly=[],spec=[],cols=[]
 for(let i=0;i<n;i++){
    let a=r()*TAU,v=.16+r()**.72*1.13,hue=pal[(r()*pal.length)|0]
    if(yaw===0)a=PI*(r()*.986+.007)
    let z=yaw===0?(r()-.509)*1.93:r()*.84
    fly.push(v*cos(a),v*sin(a),z,.0011+.0176*r()**3.38)
    spec.push(2*r()-1,r(),2*r()-1,.116*r()**1.7)
    cols.push((hue>>16)/255,((hue>>8)&255)/255,(hue&255)/255)
 }
 for(let [name,v,m] of [['fly',fly,4],['spec',spec,4],['col',cols,3]])g.setAttribute(name,new T.InstancedBufferAttribute(new Float32Array(v),m))
 g.instanceCount=n
 const uniforms={at:{value:at},extent:{value:extent},time:world.material.uniforms.time,life:{value:life},vertical:{value:vertical}}
 let o=world.add(g,world.scene,false,new T.ShaderMaterial({uniforms,vertexShader:vertex,fragmentShader:fragment}))
 o.position.copy(center);o.rotation.y=yaw;o.frustumCulled=false
 world.animate(t=>o.visible=t>=at&&t<=at+life+.139)
}
function wheel(n,s,depth=.29){
 const r=dice(s)
 return Array.from({length:n},(_,i)=>[(i+.59*r())*(360/n),.83+.511*r(),depth*(.27+.73*r()),(r()-.5)*.72])
}
// Shed strokes travel away from the moon frame. Preserve the open centre
// for the small creature, the distant alley and its single red lantern.
function outward(o,D){
 const g=o.geometry,I=g.index.array,jets=g.attributes.dir
 const keep=[]
 for(let j=0;j<I.length;j+=3){
    const i=I[j]
    if(jets.getX(i)*D.x+jets.getY(i)*D.y<0.)continue
    keep.push(i,I[j+1],I[j+2])
 }
 g.setIndex(keep)
}
export function fireworks(world){
 let [p,h,start,first,second,third,door,last]=points
 // A fast fan across the curved glaze then a larger eruption from the frame.
 fan(world,p,1.235,2.967,kiln,31221,wheel(17,366, .203),{w:1.319,count:1.397,duration:.531,fall:.137,yaw:PI/2,force:[.014,0,.043]})
 chips(world,p,1.246,3.853,kiln,5831,231,PI/2,.794,.015)
 drops(world,p,1.233,3.199,kiln,3078,1.099,true)
 fan(world,h,1.759,7.097,shards,3591,wheel(19,245,.054),{w:1.337,count:1.636,duration:.803,fall:.226,yaw:PI/2,force:[0,.091,.002],depth:.61})
 chips(world,h,1.756,7.41,kiln,1853,466,PI/2,1.082,.108)
 drops(world,h,1.761,6.831,shards,891,1.489,true)
 // The stone stamp throws the large vermilion-and-blue sheaf behind the emerging guide.
 const wings=[[1,1.45,.26,.104],[9,1.26,.474,.201],[23,1.61,.16,.023],[31,1.44,.538,.036],[46,1.21,.099,.283],[56,1.12,.59,.364],[71,.873,.12,.296],[105,1.04,.46,-.324],[119,1.25,.036,-.249],[134,1.22,.51,-.224],[144,1.501,.196,-.087],[157,1.37,.433,-.145],[167,1.45,.075,-.118],[176,1.263,.31,-.061]]
 // First syllable. Fast, wide contact, clearing the centre in time for
 // the rebound. The three skins answer on the next three half-second notes.
 fan(world,start,3.264,8.291,spring,47293,wings,{w:1.321,count:1.807,duration:.446,fall:.874,yaw:.683,depth:-.65,force:[0,.238,-.039]})
 // Two fast foreground strokes frame the silhouette, away from its path.
 fan(world,start,3.269,9.25,[0xff9716,0xf20a3c,0xffba01,0x045acc,0xff3120],21939,[
    [181,1.441,.561,.022],[172,1.324,.624,-.038],[159,1.511,.338,-.027],
    [2,1.516,.546,.084],[13,1.37,.431,.089],[24,1.446,.684,.119]
 ],{w:1.287,count:.298,duration:.372,fall:.31,depth:1.044,yaw:.679,force:[0,.083,.233]})
 drops(world,start,3.269,7.616,spring,189,1.826)
 chips(world,start,3.279,8.312,spring,59841,358,0,.751,.313)
 // First jump, a red-and-gold whirl on the right.
 peony(world,first,3.766,6.223,drum,82194,14,1.806,1.496,1.518,0,.495,[.111,.089,.976],-1.053)
 const r=fan(world,first,3.783,6.97,drum,18293,[[8,1.178,.476,.26],[20,1.31,.418,.107],[49,1.238,.487,.175],[342,1.396,.613,.311]],{w:1.346,count:.235,duration:.387,fall:.27,yaw:.091,force:[.31,.116,.312]})
 outward(r,V(1,0,0))
 drops(world,first,3.777,5.162,drum,18101,1.032,true)
 chips(world,first,3.781,5.112,drum,84811,248,0,.791,.14)
 // Second jump, slashing sapphires and hot pink into the left branches.
 fan(world,second,4.265,6.815,blossom,64584,[[2,1.157,.538,.101],[28,.976,.092,.131],[71,.94,.315,.161],[106,1.47,.331,.242],[118,1.724,.17,.101],[135,1.461,.096,-.091],[154,1.328,.58,.04],[165,1.496,.123,-.241],[182,1.009,.414,.081],[205,1.312,.464,.073],[229,1.058,.152,-.031],[270,.937,.108,.12],[294,1.447,.232,-.17],[329,.88,.299,.103]],{w:1.392,count:1.391,duration:.493,fall:.514,yaw:.252,depth:-.986,force:[-.169,.128,-.995]})
 const b=fan(world,second,4.271,7.58,blossom,66471,[[189,1.251,.434,-.084],[164,1.341,.569,-.111],[146,1.029,.443,-.197],[214,1.378,.612,-.224]],{w:1.211,count:.269,duration:.433,fall:.37,yaw:.326,force:[-.227,.221,.333]})
 outward(b,V(-1,0,0))
 drops(world,second,4.274,5.347,blossom,35166,1.327,true)
 chips(world,second,4.281,5.217,blossom,90337,291,0,.717,.058)
 // The held vowel opens the full vermilion sky. These are not evenly spaced fades.
 peony(world,third,4.764,9.641,drum,31863,18,-1.971,1.638,2.246,0,.907,[-.356,.182,.967])
 peony(world,third,4.764,8.394,[0xffb600,0xffcd15,0xff4e07,0x02d4bf,0xff3d12,0xffb500,0xfd3318,0xf00441,0xffd211,0xff9718,0xe81411,0xff4a0a],3762,12,-2.833,.872,1.24,.046,.75,[-.392,.113,.917])
 drops(world,third,4.777,9.23,drum,313771,2.42,true)
 chips(world,third,4.78,9.539,drum,84233,467,0,1.289,.197)
 // Let the outer edge of the fourth burst unfurl above the alley.
 // The extra paint is carried by the same drum. No new contact or impact.
 const fanUp=fan(world,third,4.889,12.083,[0xf61428,0xffad04,0x03b1dc,0xffdc23,0xf00116,0xffbd17,0x07b5bc,0xff240a],89318,[
   [8,1.394,.684,.194],[17,1.348,.539,.191],[31,1.236,.568,.421],[48,1.14,.641,.197],
   [122,1.439,.714,-.203],[135,1.32,.472,-.207],[153,1.252,.458,-.194],[163,1.444,.411,-.168]
 ],{w:1.308,count:.431,duration:1.087,fall:.325,depth:-1.186,yaw:.084,force:[0,.232,-.278]})
 outward(fanUp,V(0,1,0))
 // Threshold shot. A burst at the hoof physically runs around the opening
 // and fans out at the edges as the camera goes through.
 const petals=[[1,1.56,.561,-.081],[9,1.584,.211,.157],[23,1.317,.576,.144],[32,1.413,.572,.042],[49,1.13,.447,.127],[66,1.106,.263,.067],
   [109,1.121,.436,-.127],[134,1.403,.556,-.146],[148,1.194,.157,-.161],[158,1.329,.51,-.047],[172,1.517,.303,-.12],[179,1.74,.63,-.071]]
 fan(world,door,7.259,8.522,moon,94973,petals,{w:1.399,count:2.069,duration:.702,fall:.718,force:[0,.157,.098]})
 const crown=P(0,3.046,-12.739)
 for(let j=0;j<16;j++){
    let a=(j+.113)*TAU/16,ang=a*180/PI
    let lobe=fan(world,crown.clone().add(V(3.26*cos(a),3.26*sin(a),.13)),7.318+.126*(1.+sin(a)),6.363,
       [...moon.slice(j),...moon.slice(0,j)],31855+j*593,[[ang,1.141,.558,.377],[ang+8.1,1.269,.417,.118],[ang-7.6,1.237,.726,.231]],
       {w:1.22,count:.107,duration:.857,fall:.59,force:[.172*cos(a),.224*sin(a),.618]})
    outward(lobe,V(cos(a),sin(a),0))
 }

 drops(world,door,7.265,9.65,moon,14921,2.649)
 chips(world,door,7.278,9.287,moon,67121,415,0,1.379,.274)
 for(let k of [-1,1]){
   const out=P(k*3.25,3.277,-12.967),angles=[3,24,39,62,-18,-34,10]
   const stage=angles.map((a,i)=>[k===1?a:180-a,1.15+.37*sin(i*1.713),.429+.358*cos(i*2),k*.158])
   const sprays=fan(world,out,7.461,6.657,k>0?moon:drum,8142+781*k,stage,{w:.973,count:.532,duration:.847,fall:.718,force:[.26*k,.23,.56]})
   outward(sprays,V(k,0,0))
 }
 // A quick heel spark dies out before the approved street shot.
 fan(world,last,9.553,2.148,[0xeb0c13,0xffbc0a,0xff6813,0xffcd05,0xff3017],82134,[[4,1.493,.311],[15,1.168,.51],[48,1.137,.21],[122,1.07,.212],[149,1.221,.113],[171,1.503,.29]],{w:1.004,count:.417,duration:.271,fall:.77,force:[-.05,.155,0]})
}
