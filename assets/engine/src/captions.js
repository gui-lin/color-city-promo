import {sin,smooth,dice} from './math.js'
import project from '../project.json'

// Captions are drawn after optical sampling, in output-clock seconds.
export function caption(c,t){
 const card=project.cards.find(({start,end})=>t>=start&&t<end)
 if(!card)return
 const {start,end,place}=card,city=Array.from(project.city),label=Array.from(place)
 const r=dice(34119),fade=Math.min(.21,.22*(end-start))
 const alpha=smooth(start,start+fade,t)*(1-smooth(end-fade,end,t))
 const pitch=Math.min(70,1500/Math.max(1,label.length)),w=pitch*label.length
 c.save();c.scale(c.canvas.width/1920,c.canvas.height/1080)
 c.translate(109-23*(1-alpha),932+6*(1-alpha));c.textAlign='center';c.textBaseline='middle'
 const grad=c.createLinearGradient(-35,0,w+134,0)
 for(let [stop,hue] of [[0,'#09132500'],[.18,'#101837'],[.78,'#110f2c'],[1,'#18102e00']])grad.addColorStop(stop,hue)
 c.strokeStyle=grad
 for(let i=0;i<66;i++){
    let h=-44+88*r(),x=24*r()-39
    c.globalAlpha=alpha*(.049+.194*r())
    c.beginPath();c.moveTo(x,h)
    c.bezierCurveTo(w*.36,h-.24*h*r(),w*.73,h-10*r(),w+84+76*r(),h-6)
    c.lineWidth=2+8*r();c.stroke()
 }
 c.globalAlpha=alpha
 const step=Math.min(32,104/Math.max(1,city.length)),sealHeight=step*city.length+13
 if(city.length){
    c.fillStyle='#be140c';c.strokeStyle='#ffda94';c.lineWidth=1.8
    c.beginPath();c.roundRect(-1,-sealHeight/2,39,sealHeight,4);c.fill();c.stroke()
    c.fillStyle='#fff0d0';c.font=(step+.5)+'px "STKaiti",KaiTi,serif'
    city.forEach((ch,i)=>c.fillText(ch,18,(i-(city.length-1)/2)*step))
 }
 c.shadowColor='#190826';c.shadowBlur=7;c.shadowOffsetY=2
 c.font=Math.floor(pitch*1.03)+'px "STXingkai","STKaiti",KaiTi,serif'
 c.fillStyle='#fffefd';c.strokeStyle='#201831bf';c.lineWidth=1.65
 label.forEach((ch,i)=>{
   c.save();c.translate((city.length?53:0)+pitch*(.5+i),2-1.8*sin(i*.86));c.rotate(-.054+.026*sin(i))
   c.strokeText(ch,0,0,pitch*.962);c.fillText(ch,0,0,pitch*.962);c.restore()
 })
 c.restore()
}
