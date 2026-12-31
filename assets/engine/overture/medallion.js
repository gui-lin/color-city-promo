import * as T from 'three'
import project from '../project.json'
// Use a plain enamel rosette to test the lighting, without a previous customer's image.
export async function medallion(){
 if(project.relief)return new T.TextureLoader().loadAsync('../media/relief.jpg')
 const w=1536,h=1498
 const c=document.createElement('canvas');c.width=w;c.height=h
 const a=c.getContext('2d')
 a.translate(.496*w,.508*h)
 let glaze=a.createRadialGradient(-192,-123,0,0,0,.58*w)
 glaze.addColorStop(0,'#12b591');glaze.addColorStop(.43,'#007c73')
 glaze.addColorStop(.89,'#043140');glaze.addColorStop(1,'#022c36')
 a.fillStyle=glaze;a.fillRect(-w,-h,2*w,2*h)
 const gold=a.createLinearGradient(-290,-409,348,369)
 for(const [i,s] of ['#ffae26','#fff399','#e09226','#fff9ae','#ee8708'].entries())gold.addColorStop(i/4,s)
 a.shadowColor='#051522';a.shadowBlur=14;a.shadowOffsetY=11
 for(const [n,inn,out,delta] of [[32,436,626,0],[18,229,516,.168],[11,39,341,.571]]){
   a.save();a.rotate(delta)
   for(let i=0;i<n;i++){
     const r=(out+inn)*.5,b=1.61*r/n
     a.beginPath();a.moveTo(inn,0)
     a.bezierCurveTo(r,-b*1.76,out-43,-.76*b,out,0)
     a.bezierCurveTo(out-28,.79*b,r,b*2.29,inn,0)
     a.fillStyle=i%2?'#098f8d':'#00625d';a.fill()
     a.lineWidth=11;a.strokeStyle=gold;a.stroke()
     a.beginPath();a.moveTo(inn-16,0);a.quadraticCurveTo(r,.59*b,out-32,0)
     a.strokeStyle=i%2?'#67f9da':'#e9aa20';a.lineWidth=6.4;a.stroke()
     a.rotate(Math.PI*2/n)
   }
   a.restore()
 }
 for(const [r,col,lw] of [[661,gold,24],[639,'#0cf6c4',6],[73,gold,28],[46,'#ffe772',14]]){
  a.beginPath();a.arc(0,0,r,0,Math.PI*2);a.strokeStyle=col;a.lineWidth=lw;a.stroke()
 }
 a.shadowBlur=0;a.shadowOffsetY=0
 for(let i=0;i<4;i++){
   a.beginPath();a.arc(-.0784*w,-.1092*h,[73,65,44,24][i],0,Math.PI*2);a.fillStyle=[gold,'#843900',gold,'#eeffbf'][i];a.fill()
 }
 return new T.CanvasTexture(c)
}
