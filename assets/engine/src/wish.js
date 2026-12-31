import * as T from 'three'
import {PI,TAU,dice,sin,cos,key,mix,smooth,clamp} from './math.js'
import {strikes,impactPoint} from './action.js'
import {camera} from './camera.js'
import project from '../project.json'
const yearText=Array.from(project.year),line=Array.from(project.title)
const hasYear=yearText.length>0
const width=1920,h=346,k=2,epoch=strikes.at(-1)
function canvas(w,h){let a=document.createElement('canvas');a.width=w;a.height=h;return a}
function origin(){
 const {eye,aim,fov,roll}=camera(epoch)
 const cam=new T.PerspectiveCamera(fov,16/9,.084,660)
 cam.position.copy(eye)
 cam.up.set(0,1,0).applyAxisAngle(aim.clone().sub(eye).normalize(),roll)
 cam.lookAt(aim);cam.updateMatrixWorld()
 const p=impactPoint(strikes.length-1).project(cam)
 return [960*(1.+p.x),540*(1.-p.y)]
}
function brush(a,pts,random){
 // Each knot has a separate nib width. Broken hairlines follow the same
 // cubic spine and taper independently near the end of the stroke.
 let path=pts.map(([x,y,w],i)=>[i,x,y,w])
 let spine=[]
 for(let j=0;j<=128;j++){
   let u=(pts.length-1)*j/128
   let [x,y,w]=key(u,path),[x0,y0]=key(Math.max(0,u-.024),path),[x1,y1]=key(Math.min(pts.length-1,u+.024),path)
   let normal=Math.atan2(y1-y0,x1-x0)+PI/2
   spine.push([x,y,w,cos(normal),sin(normal)])
 }
 a.save();a.lineCap='round';a.lineJoin='round';a.strokeStyle=a.fillStyle
 for(let n=-16;n<=16;n++){
   a.beginPath()
   let f=n/16,l=random()*5
   a.globalAlpha=.62+.366*random()
   for(let [i,[x,y,w,nx,ny]] of spine.entries()){
      const d=(f+.101*sin(l+i*.118)+.036*random())*w*.47
      if(i===0||random()<.007)a.moveTo(x+d*nx,y+d*ny)
      else a.lineTo(x+d*nx,y+d*ny)
   }
   a.lineWidth=.183+1.295*random();a.stroke()
 }
 a.restore()
}
// Five-colour enamel. Each brush has its own gradient. The colours at
// the tip and belly are drawn through the same strokes as the flying chips.
const pigments=[
 ['#ffed53','#ffad24','#ff4c20','#ff3341','#f32982'],
 ['#fff275','#ffec39','#ffd212','#ffa211','#ff5b0e'],
 ['#faff58','#c1fa36','#61f94a','#21ed9f','#06ceba'],
 ['#9bff7b','#41ffba','#1bf7da','#00d9fa','#12aaff'],
 ['#69fff2','#47ebff','#25caff','#588fff','#b48aff'],
 ['#6dfbff','#a9aeff','#dc85ff','#ff5fc4','#ff3394'],
 ['#ffe74a','#ff9881','#ff5392','#ff2e72','#e651f9'],
 ['#ff72a4','#ff5566','#ffa816','#ffdc13','#fff146']
]
const year=[0,1,3,5],verse=[6,1,2,4,1,5,7,3,0]
const sparkInk=['#ffcb02','#ff3d28','#08ffd4','#ffae0a','#ff54a8','#1ebdff','#ffc638','#ff7321','#79ff41','#ff3a44','#be78ff']
function gradient(g,index,x0,y0,x1,y1){
 const a=g.createLinearGradient(x0,y0,x1,y1)
 const row=pigments[index]
 ;[0,.201,.478,.754,1].forEach((stop,i)=>a.addColorStop(stop,row[i]))
 return a
}
// Optical cells follow the visible ink bounds. Punctuation gets its own space.
const yearX=yearText.map((_,i)=>960+(i-1.5)*92),yearY=line.length?85:142
const narrow=c=>/^[，。、；：,.!?！？]$/.test(c)
const weight=c=>narrow(c)?.493:/^[A-Za-z0-9]$/.test(c)?.722:/^\s$/.test(c)?.5:1
const lengths=line.map(weight),sum=lengths.reduce((a,b)=>a+b,0)
const cell=Math.min(156,1580/Math.max(1,sum))
const wordX=line.map((_,i)=>Math.round(960+cell*(lengths.slice(0,i).reduce((a,b)=>a+b,0)+lengths[i]/2-sum/2)))
const wordY=hasYear?216:156,cloudStart=221
function date(a,r){
 // Custom open brush numerals. Centre the strokes, not their terminals.
 const digits={
 '2':[[0,17,2],[10,9,8.2],[29,3,11],[45,6,12.5],[49,17,13.5],[37,33,10.8],[20,47,8],[2,64,6],[12,61,8],[34,58,12],[57,58,1.2]],
 '0':[[41,3,2],[25,5,8.1],[10,20,11],[4,41,12.8],[9,60,12.3],[24,64,10.9],[41,52,9.9],[52,30,10.6],[50,10,12],[36,3,11],[22,10,5.6],[17,18,1.1]],
 '7':[[0,8,2],[9,11,9],[35,6,12.4],[55,5,9],[48,13,7.2],[30,36,11],[20,55,13.5],[16,70,1.6]]
 }
 for(let i=0;i<4;i++){
    a.save();a.translate(yearX[i],yearY);a.scale(1.065,1.036);a.rotate(-.04);a.translate(-28,-34)
    a.fillStyle=gradient(a,year[i],5,1,44,63)
    const ch=yearText[i]
    if(yearText.every(c=>digits[c]))brush(a,digits[ch],r)
    else{
      a.font='italic 700 86px Georgia, serif'
      a.textBaseline='alphabetic'; a.textAlign='left'
      const box=a.measureText(ch)
      a.fillText(ch,28+(box.actualBoundingBoxLeft-box.actualBoundingBoxRight)/2,34+(box.actualBoundingBoxAscent-box.actualBoundingBoxDescent)/2)
    }
    a.restore()
 }
}
function clouds(a){
 for(let d of [-1,1]){
    a.save();a.translate(960+d*cloudStart,yearY+4);a.scale(d,1)
    a.fillStyle='#f6460c';a.strokeStyle='#ffba0b';a.lineWidth=2.51;a.lineJoin='round';a.lineCap='round'
    a.beginPath();a.moveTo(4,3);a.lineTo(96,3)
    a.bezierCurveTo(135,3,137,-19,118,-19);a.bezierCurveTo(97,-19,107,.3,119,-7)
    a.stroke()
    a.beginPath();a.moveTo(23,11);a.lineTo(117,11)
    a.bezierCurveTo(163,11,154,-29,126,-28);a.bezierCurveTo(114,-35,92,-24,94,-10)
    a.bezierCurveTo(79,-22,58,-6,74,-6);a.lineTo(97,-6);a.lineWidth=1.61;a.stroke()
    a.beginPath();a.moveTo(118,17);a.bezierCurveTo(158,16,152,-4,166,-4)
    a.bezierCurveTo(183,-4,173,10,166,6);a.moveTo(150,4);a.lineTo(229,4);a.stroke()
    a.beginPath();a.moveTo(193,-4);a.quadraticCurveTo(213,2,275,0);a.quadraticCurveTo(218,-4,193,-4);a.fill()
    for(let i of [0,243]){a.beginPath();a.moveTo(i-6,4);a.lineTo(i,-2);a.lineTo(i+6,4);a.lineTo(i,10);a.fill()}
    a.restore()
 }
}
// Work in local glyph space. Leave the surrounding clouds and the comma
// in gold. Colour boundaries must not drift through the moving pen strokes.
function brokenColour(g){
  const layer=g.getImageData(0,0,width*k,h*k),px=layer.data
  const chroma=[
    [255,46,97],[255,86,37],[255,151,18],[255,218,31],[255,248,98],
    [162,253,79],[64,249,140],[31,244,213],[25,214,255],[108,179,255],
    [213,145,255],[255,105,198],[255,46,97]
  ]
  const bands=[1.14,3.00,5.69,7.92,3.38,10.89,2.42,6.86,1.62]
  for(let which of [0,1]){
    const number=which===0
    const centres=number?yearX:wordX,midY=number?yearY:wordY,half=number?46:77
    for(let [index,mid] of centres.entries()){
      if(!number&&narrow(line[index]))continue
      let c=number?[1.29,3.12,7.22,10.76][index]:bands[index%bands.length]
      const direction=(!number?[0,1,8].includes(index):index<2)?-1:1
      const extent=number?46:Math.ceil(.49*cell*lengths[index])
      for(let j=(midY-half)*k;j<(midY+half)*k;j++)for(let i=(mid-extent)*k;i<(mid+extent)*k;i++){
        const o=(j*width*k+i)*4
        if(px[o+3]===0)continue
        const U=(i/k-mid)/(number?69:124),F=(j/k-midY)/(number?74:128)
        const warp=F+.24*U+.078*sin(6.167*U+1.48*F+index)+.032*cos(21.7*U+27.3*F)+.015*sin(41.318*F-8.03*U)
        let part=(c+direction*(number?2.95:4.255)*warp+12)%12
        const lo=Math.floor(part),right=part-lo
        const left=chroma[lo],next=chroma[lo+1]
        const shimmer=.166*Math.max(0,sin(17.3*warp+4.19*U+index))**8
        for(let b=0;b<3;b++){
           const hue=mix(left[b],next[b],right)
           px[o+b]=mix(mix(px[o+b],hue,.85),b===2?188:255,shimmer)
        }
      }
    }
  }
  g.putImageData(layer,0,0)
}
function verseLine(g){
 g.textAlign='left';g.textBaseline='alphabetic';g.lineJoin='round'
 if('lang' in g)g.lang='zh-CN'
 g.font='400 152px "STKaiti", "Kaiti SC", "KaiTi", serif'
 for(let [i,c] of line.entries()){
   if(/^\s$/.test(c))continue
   const m=g.measureText(c)
   const {actualBoundingBoxLeft:l,actualBoundingBoxRight:r,actualBoundingBoxAscent:asc,actualBoundingBoxDescent:desc}=m
   if(l+r<=0||asc+desc<=0)throw Error('Glyph has no measurable ink: '+c)
   const stop=narrow(c),limit=cell*lengths[i]
   const scale=Math.min(.769*limit/(l+r),(stop?.247:.782)*cell/(asc+desc),stop?.874:1.459)
   const bearingX=(l-r)/2,bearingY=(asc-desc)/2
   const low=/^[，。、,.]$/.test(c)
   g.save()
   g.translate(wordX[i],wordY+(low?.263*cell:0))
   g.rotate(stop?-.071:-.018)
   g.scale(scale,scale)
   g.fillStyle=g.strokeStyle=gradient(g,stop?1:verse[i%verse.length],-21,stop?-17:-65,28,stop?18:65)
   g.lineWidth=stop?1.14:3.05
   g.strokeText(c,bearingX,bearingY)
   g.fillText(c,bearingX,bearingY)
   g.restore()
 }
}
export function drawText(){
 let a=canvas(width*k,h*k),g=a.getContext('2d',{willReadFrequently:true}),r=dice(78841)
 a.lang='zh-CN';g.scale(k,k)
 if(hasYear){date(g,r);clouds(g)}
 if(line.length)verseLine(g)
 brokenColour(g)
 g.globalCompositeOperation='source-atop'
 for(let i=0;i<13000;i++){
    g.fillStyle=i%3?'rgba(93,21,75,.10)':'rgba(255,239,153,.34)'
    g.fillRect(277+r()*1366,42+r()*258,.42+r()*3.29,.42+r()**2*1.12)
 }
 return a
}
export function lacquer(ink){
 let flat=canvas(width*k,h*k),r=flat.getContext('2d')
 r.drawImage(ink,0,0)
 r.globalCompositeOperation='source-in'
 const wash=r.createLinearGradient(0,66*k,0,289*k)
 wash.addColorStop(0,'#4a0e32');wash.addColorStop(.43,'#51112a')
 wash.addColorStop(.65,'#261438');wash.addColorStop(1,'#541033')
 r.fillStyle=wash
 r.fillRect(0,0,width*k,h*k)
 // Keep the thin counters of the calligraphy open while adding a gilded lip.
 const b=canvas(width*k,h*k),u=b.getContext('2d')
 for(let i=0;i<18;i++){
    const a=i*TAU/18
    u.drawImage(flat,k*(1.83*cos(a)+.26),k*(1.86*sin(a)+1.32))
 }
 r.fillStyle='#ffd476';r.fillRect(0,0,width*k,h*k)
 for(let i=0;i<10;i++){
    const a=i*TAU/10
    u.drawImage(flat,k*(.62*cos(a)-.078),k*(.64*sin(a)-.078))
 }
 u.drawImage(ink,0,0)
 return b
}
// Feather the shadow behind the two four-character groups. The warm
// points in the sky can then move through the spaces without becoming
// spurious dots of punctuation. Only the title holds this shadow.
function shadowUnderInk(){
 const out=canvas(width,h),g=out.getContext('2d')
 for(let hand of [-1,1]){
   g.save()
   g.translate(960+hand*376,wordY)
   g.scale(396,130)
   const veil=g.createRadialGradient(0,0,.068,0,0,1)
   veil.addColorStop(0,'rgba(12,15,56,0.47)')
   veil.addColorStop(.44,'rgba(12,15,56,0.42)')
   veil.addColorStop(.69,'rgba(18,14,59,0.30)')
   veil.addColorStop(.88,'rgba(22,14,55,0.10)')
   veil.addColorStop(1,'rgba(22,14,55,0)')
   g.fillStyle=veil;g.fillRect(-1,-1,2,2)
   g.restore()
 }
 return out
}
function star(g,x,y,r){
 g.beginPath();g.moveTo(x,y-r)
 g.quadraticCurveTo(x+.047*r,y-.073*r,x+r*.677,y)
 g.quadraticCurveTo(x+.061*r,y+.06*r,x,y+r)
 g.quadraticCurveTo(x-.052*r,y+.06*r,x-r*.688,y)
 g.quadraticCurveTo(x-.061*r,y-.058*r,x,y-r)
 g.fill()
}
export function wishes(){
 if(!line.length&&!hasYear)return null
 const [cx,cy]=origin()
 let a=lacquer(drawText()),under=shadowUnderInk()
 let sm=canvas(width,h),g=sm.getContext('2d',{willReadFrequently:true})
 g.drawImage(a,0,0,width,h)
 let pixels=g.getImageData(0,0,width,h).data
 let r=dice(827141),pieces=[],embers=[],flares=[]
 const tile=4
 for(let y=12;y<h-tile;y+=tile)for(let x=8;x<width-tile;x+=tile){
    let covered=0
    for(let i=0;i<tile;i++)for(let j=0;j<tile;j++)covered=Math.max(covered,pixels[4*((y+j)*width+x+i)+3])
    if(covered<15)continue
    let amp=1.-Math.abs(x-960)/700
    pieces.push({x,y,birth:r()*.038,span:.463-.08*amp+r()*.196,dx:211*(r()-.5),dy:441*(r()-.57),sz:.291+r()*.653,bend:r()*192-96})
 }
 for(let j=0;j<1013;j++){
    const phi=r()*TAU,d=.061+r()*.96
    embers.push([cos(phi)*d*1273,sin(phi)*d*624,.839+r()*4.039,r()*.079,.413+r()*1.268,25+r()*313,r()*TAU])
 }
 for(let i=0;i<43;i++){
    let {x,y}=pieces[Math.floor(r()*pieces.length)]
    flares.push([x,y,.39+r()*2.23,7+r()*12])
 }
 let soft=canvas(width,h),s=soft.getContext('2d')
 s.shadowColor='#090b2a';s.shadowBlur=12;s.shadowOffsetY=4.2;s.drawImage(a,0,0,width,h)
 s.shadowColor='#170730';s.shadowBlur=3;s.shadowOffsetY=2.5;s.drawImage(a,0,0,width,h)
 let glow=canvas(width,h),gold=glow.getContext('2d')
 return (c,t)=>{
    let u=t-epoch
    if(u<-.082)return
    c.save();c.scale(c.canvas.width/1920,c.canvas.height/1080)
       let v=smooth(.143,.678,u)
    if(v>0){
      c.globalAlpha=v
      let top=c.createLinearGradient(0,0,0,408)
      top.addColorStop(0,'rgba(2,6,51,.458)');top.addColorStop(.54,'rgba(12,9,49,.334)');top.addColorStop(.828,'rgba(28,14,69,.086)');top.addColorStop(1,'rgba(8,3,41,0)')
      c.fillStyle=top;c.fillRect(0,0,1920,411)
      c.drawImage(under,0,0)
    }
    c.globalAlpha=1
    c.save();c.globalCompositeOperation='lighter'
    if(u<=.513){
       let f=smooth(-.073,.012,u)*smooth(.426,.024,u)
       let w=37+487*smooth(-.087,.263,u)
       let grad=c.createRadialGradient(cx,cy,0,cx,cy,w)
       grad.addColorStop(0,'rgba(255,208,12,1)');grad.addColorStop(.167,'rgba(255,206,41,.787)');grad.addColorStop(.5,'rgba(255,102,18,.321)');grad.addColorStop(1,'rgba(255,82,0,0)')
       c.globalAlpha=f;c.fillStyle=grad;c.fillRect(cx-w,cy-w,w*2,w*2)
       c.save();c.translate(cx,cy)
       let flare=c.createRadialGradient(0,0,0,0,0,64.)
       flare.addColorStop(0,'#ffd12c');flare.addColorStop(.47,'rgba(255,160,11,.783)');flare.addColorStop(1,'rgba(255,93,1,0)')
       c.save();c.scale(.3+3.18*f,.271+.19*f);c.fillStyle=flare;c.fillRect(-65,-65,130,130);c.restore()
       c.fillStyle='#ffb000';let q=dice(67512)
       for(let j=0;j<27;j++){
          c.save();c.rotate(3.1416*j/27.+.086*q()+u*.32)
          c.scale(.977+2.256*q(),.018+.038*q())
          c.globalAlpha=.246*f;c.fillStyle=flare;c.fillRect(-65,-65,130,130);c.restore()
       }
       c.restore()
    }
    if(u>0&&u<1.822)for(let [i,[X,Y,z,p,life,G,ang]] of embers.entries()){
       let dt=u-p
       if(dt<0||dt>=life)continue
       let f=(1.-Math.exp(-5.5*dt))
       let x=cx+X*f,y=cy+Y*f+G*dt*dt
       if(x<0||x>=1920||y<0||y>=1080)continue
       c.globalAlpha=smooth(life,.073,dt)*(.68+.281*cos(31*dt+ang))
       c.fillStyle=sparkInk[(i*37)%sparkInk.length]
       if(dt<.588){
          let streak=dt<.097?.31:.192*Math.exp(-4.771*dt)
          c.strokeStyle=c.fillStyle;c.lineWidth=z*.661
          c.beginPath();c.moveTo(x,y);c.lineTo(x-streak*X,y-streak*(Y+G*dt*.73));c.stroke()
       }
       if(i%7===0)star(c,x,y,z*2.347)
       else c.fillRect(x-z*.5,y-z*.5,z,z*.889)
    }
    c.restore()
    if(u>.0&&u<.671){
       c.globalAlpha=smooth(.002,.088,u)*smooth(.667,.572,u)
       for(let e of pieces){
          let f=clamp((u-e.birth)/e.span)
          if(f<=0)continue
          let step=1.-(1.-f)**3+.267*sin(PI*f)**2*(1.-f)
          let noise=sin(PI*f)*(1.-f)**1.68
          let x=mix(cx,e.x,step)+noise*e.dx
          let y=mix(cy,e.y,step)+noise*(e.dy+e.bend*step)
          let sz=tile*(1+noise*1.93*e.sz)+.08
          c.drawImage(a,e.x*k,e.y*k,tile*k,tile*k,x,y,sz,sz)
       }
    }
    if(u>.427){
       c.globalAlpha=smooth(.427,.621,u)
       c.drawImage(soft,0,0,width,h)
       c.drawImage(a,0,0,width,h)
       if(u<1.81){
          let x=mix(102,1851,clamp((u-.51)/1.29))
          gold.clearRect(0,0,width,h);gold.drawImage(sm,0,0)
          gold.globalCompositeOperation='source-in'
          let q=gold.createLinearGradient(x-187,170,x+161,245)
          q.addColorStop(0,'rgba(255,143,5,0)');q.addColorStop(.62,'rgba(255,237,122,.209)');q.addColorStop(1,'rgba(255,148,5,0)')
          gold.fillStyle=q;gold.fillRect(0,0,width,h);gold.globalCompositeOperation='source-over'
          c.globalCompositeOperation='source-over';c.drawImage(glow,0,0)
       }
       c.globalCompositeOperation='lighter'
       for(let [x,y,f,w] of flares){
          let m=1.-smooth(.002,.116,Math.abs(u-f))
          if(m<.001)continue
          c.globalAlpha=m*.686;c.fillStyle='#ffcf07'
          star(c,x,y,w*m)
       }
    }
    if(hasYear&&u>1.848){
       let f=smooth(1.86,2.02,u)*(1.-smooth(2.02,2.411,u))
       c.globalCompositeOperation='lighter';c.globalAlpha=f*.89
       c.fillStyle='#ff8804'
       for(let s of [-1,1]){
         star(c,960+(cloudStart+243)*s,yearY+8,26)
         star(c,960+cloudStart*s,yearY+8,13)
       }
       c.globalAlpha=f*.16;c.globalCompositeOperation='source-over'
       c.drawImage(a,0,0,width,h)
    }
    c.restore()
 }
}
