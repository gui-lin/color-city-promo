import * as T from 'three'
import {P,V,PI,TAU,sin,cos,clamp,key,pulse,smooth,mix} from '../src/math.js'
import {tray} from '../src/lens.js'
import {palette} from '../src/pigment.js'
import {porcelain} from '../src/porcelain.js'
import {World,Brush} from '../src/craft.js'
import {script} from '../src/joinery.js'
import {garden} from '../src/sites.js'
import {comet} from './comet.js'
import {ignite,red} from '../src/pigments.js'
import {relay} from '../src/relay.js'
import {spirit} from '../src/guide.js'
import {sunshine} from '../src/shade.js'
import {camera,run,beats} from './route.js'
import {courtyard} from './courtyard.js'
import {points,fireworks,brushColours} from './fire.js'
import {sink} from './threshold.js'
import {brushed,daylight} from './paint.js'
import {fromClay} from './relief.js'

const colour=(v,n)=>v.set(((n>>16)&255)/255,((n>>8)&255)/255,(n&255)/255)
function impact(u,a,p,hue){
 colour(u.impactRed.value,hue[0]);colour(u.impactBlue.value,hue[2]);colour(u.impactGold.value,hue[5])
 u.hoof.value.set(...p.toArray(),a)
}
export async function make(canvas,w,h,edit,q,limits){
 canvas.width=w;canvas.height=h
 const ctx=canvas.getContext('2d',{alpha:false}),painter=document.createElement('canvas')
 const l=tray(painter,w,h),colors=palette(l.renderer),u=colors.u
 const pen=script();u.writing.value=pen.texture
 const glaze=porcelain(l),world=new World(l.scene,colors.mat),hero=spirit(new World(l.scene,glaze.mat))
 const range=[-.74,.05],spots=garden(world,pen,range)
 ignite(world,spots,range);relay(world,range)
 const motes=new World(l.scene,colors.mat);comet(motes)
 const dome=world.add(new Brush(50,12).bead(V(),403,0xfff6e1,null,12,64,42))
 dome.renderOrder=-10
 const root=world.group(),current={value:0}
 const streetUpdate=world.update.bind(world)
 world.update=(t,s)=>streetUpdate(Math.max(t,-3.75),Math.max(s,-18))
 const now={...u,time:current,hoof:{value:new T.Vector4()},impactRed:{value:V()},impactBlue:{value:V()},impactGold:{value:V()}}
 let mat=new T.ShaderMaterial({uniforms:now,vertexShader:colors.mat.vertexShader,fragmentShader:brushed(colors.mat.fragmentShader),side:T.DoubleSide})
 mat.forceSinglePass=true
 colors.mat.fragmentShader=daylight(colors.mat.fragmentShader)
 const stage=new World(root,mat)
 fromClay(glaze,current)
 await courtyard(stage,u.marks)
 sink(stage);fireworks(stage)
 root.traverse(o=>{if(o.isMesh&&o.material===mat)o.layers.enable(3)})
 const shadows=sunshine(l,colors)
 const limit=(n,a,b)=>Math.min(b,Math.max(a,n))
 const sky=[
    [-1,.141,.45,-1,.011,.23,.886,1,.79,.391,1.393,0],
    [2.47,.184,.45,-1,.014,.237,.866,1,.79,.437,1.494,0],
    [4.77,.169,.591,-1,.014,.221,.874,1,.671,.378,1.79,0]
 ]
 function frame(n){
    const t=n/30
    const hit=beats.some(a=>t>a-.018&&t<a+.267)
    const amt=q>=12&&hit?Math.ceil(q*1.42):q
    const open=mix(hit?.132:t<2.38?.193:.188,.167,smooth(8.837,9.918,t))
    l.draw(t-10,amt,world,colors,x=>camera(x+10),0,({view,sub,j,pose})=>{
       const z=sub+10
       current.value=z
       root.visible=z<9.949
       stage.update(z,pose.s);motes.update(sub,pose.s)
       const [x,y,s,r,g,b,R,G,B,when,night]=key(sub,sky)
       const wash=smooth(4.538,4.939,z)*(1.-smooth(8.33,8.543,z))
       u.skyZenith.value.set(r,g+.118*wash,b);u.skyBase.value.set(R,G,B+.073*wash);u.sun.value.set(x,y,s)
       u.nightFall.value=clamp(night);u.skyBirth.value=mix(when,mix(-5.19,.63,smooth(8.419,8.574,z)),smooth(1.7,3.181,z)*smooth(9.056,8.716,z))
       u.skyPhase.value=.45+.5*sin(sub*.191)
       dome.position.copy(pose.eye)
       run(hero,z)
       if(hero.root.visible)u.rider.value.set(...hero.root.position.toArray(),hero.root.scale.x)
       else u.rider.value.set(0,-600,0,.001)
       impact(u,-8,P(0,0,0),red)
       let hitId=beats.findLastIndex(t=>t<=z+.012)
       let a=beats[hitId]??-8
       impact(now,a,points[hitId]||P(0,0,0),brushColours[hitId]||red)
       const flash=pulse(z,a+.093,.102)
       if(!j&&hero.root.visible)glaze.shade(sub,hero.root.position,flash)
       glaze.u.time.value=sub
       if(!j)shadows(sub,pose)
    },open)
    ctx.drawImage(painter,0,0)

 }
 return {frame,hero,l,world}
}
