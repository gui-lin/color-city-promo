import * as T from 'three'
import {V,P,PI,TAU,dice,smooth,clamp,mix,sin,cos,key,pulse} from './math.js'
import {ember} from './blossom.js'
import {relay} from './relay.js'
import {World,Brush} from './craft.js'
import {sunshine} from './shade.js'
import {pools} from './glass.js'
import {camera} from './camera.js'
import {palette} from './pigment.js'
import {tray} from './lens.js'
import {garden} from './sites.js'
import {script} from './joinery.js'
import {spirit} from './guide.js'
import {porcelain} from './porcelain.js'
import {wishes} from './wish.js'
import {ignite,fireDust,hues} from './pigments.js'
import {strikes,impactPoint} from './action.js'
const sky=[
 [-1,.141,.45,-1,.011,.23,.886,1,.79,.391,1.393,0],
 [2.47,.184,.45,-1,.014,.237,.866,1,.79,.437,1.494,0],
 [4.77,.169,.591,-1,.014,.221,.874,1,.792,.42,1.79,0],
 [5.59,-.29,.491,-1,.005,.322,.874,1,.671,.378,2.875,0],
 [7.78,-.481,.499,-1,.011,.291,.913,1,.73,.37,3.615,0],
 [9.18,-.736,.346,-1,.071,.321,.977,1,.94,.642,4,0],
 [11.37,-.648,.382,-1,.155,.218,.871,1,.635,.316,5.63,0],
 [12.766,-.031,.297,-1,.09,.296,.799,.997,.652,.253,7.021,0],
 [15.653,.545,.362,-1,.071,.394,.951,1,.831,.55,9,0],
 [18.105,.281,.387,-1,.096,.417,.826,1,.879,.693,11,0],
 [19.825,.036,.261,-1,.17,.17,.718,1,.407,.16,14.9,0],
 [20.953,-.243,.365,-1,.31,.081,.734,1,.368,.22,14.9,.61],
 [22.873,-.315,.434,-1,.171,.137,.582,1,.367,.212,16.56,.91],
 [25.227,-.447,.397,-1,.053,.077,.396,1,.348,.236,19.3,1],
 [27.643,-.681,.226,-1,.061,.039,.325,1,.517,.221,19.3,1],
 [30.5,-.692,-.047,-1,.057,.042,.387,1,.513,.241,20.23,1]
]
export async function make(canvas,w,h,edit,q,range=[0,30]){
 canvas.width=w;canvas.height=h
 let ctx=canvas.getContext('2d',{alpha:false}),painter=document.createElement('canvas')
 const l=tray(painter,w,h),colors=palette(l.renderer),u=colors.u
 const pen=script();u.writing.value=pen.texture
 const glaze=porcelain(l),mirror=pools(l,colors,w,h,range)
 const world=new World(l.scene,colors.mat)
 const hero=spirit(new World(l.scene,glaze.mat))
 const spots=garden(world,pen,range)
 ignite(world,spots,range);fireDust(world)
 relay(world,range)
 const dome=world.add(new Brush(50,12).bead(V(),403,0xfff6e1,null,12,64,42))
 dome.renderOrder=-10
 const sunlight=sunshine(l,colors)
 const title=range[1]>27.1?wishes():null
 const hits=strikes.map((t,i)=>[t,impactPoint(i),hues[i]]).filter((_,i)=>i<=6||i>=22)
 const colour=(v,n)=>v.set(((n>>16)&255)/255,((n>>8)&255)/255,(n&255)/255)
 let lastT=-10
 return {l,world,hero,frame(n){
   const t=n/30
   const fast=hits.some(([s])=>t>s-.014&&t<s+.25)||[8.288,9.263,10.774,13.274,17.013,17.243,19.357,21.26,23.89].some(s=>t>s-.029&&t<s+.28)
   const amt=q>=12&&fast?Math.ceil(q*1.47):q
   // Narrow the exposure on fast turns, preserving the sweep at the sides.
   const travel=smooth(7.81,8.297,t)*smooth(25.273,24.803,t)
   const pivot=Math.max(pulse(t,11.39,.897),pulse(t,13.37,.57),pulse(t,14.953,.43),
                 pulse(t,18.231,.68),pulse(t,22.432,.576))
   const shutter=mix(t<.816?.167:fast?.273:.294,.213-.063*pivot,travel)
   l.draw(t,amt,world,colors,camera,0,({sub,view,pose,j})=>{
      const [x,y,z,r,g,b,R,G,B,when,night]=key(sub,sky)
      u.skyZenith.value.set(r,g,b);u.skyBase.value.set(R,G,B);u.sun.value.set(x,y,z)
      u.nightFall.value=clamp(night);u.skyBirth.value=when;u.skyPhase.value=.45+.5*sin(sub*.191)
      dome.position.copy(pose.eye)
      const {st}=hero.play(sub)
      if(sub>18.1&&sub<24.76)u.lightSeed.value.copy(ember(sub))
      if(hero.root.visible)u.rider.value.set(...hero.root.position.toArray(),hero.root.scale.x)
      else u.rider.value.set(0,-600,0,.001)
      let [a,p,hue]=hits.filter(v=>v[0]<=sub+.012).at(-1)||[-8,P(0,0,0),hues[0]]
      colour(u.impactRed.value,hue[0]);colour(u.impactBlue.value,hue[2]);colour(u.impactGold.value,hue[5])
      u.hoof.value.set(...p.toArray(),a)
      let flash=pulse(sub,a+.123,.117)
      if(!j&&hero.root.visible)glaze.shade(sub,hero.root.position,flash)
      glaze.u.time.value=sub
      if(!j){sunlight(sub,pose);mirror(sub,pose)}
   },shutter)
   ctx.drawImage(painter,0,0)

   if(title)title(ctx,t)
   lastT=t
 }}
}
