import {V,PI,TAU,sin,cos,dice,tint,blend,clamp,mix,axisZ,axisY} from './math.js'
import {Q} from './craft.js'
export const jade=[0x044740,0x31aa62,0xbada37],yellow=[0xb54800,0xffbc01,0xfff276]
export const peach=[0x900046,0xff236a,0xffbc86], plum=[0x750439,0xe81048,0xffc2de]
export function tree(b,r,x,y,z,H,pal=jade,N=8,thin=1){
 const c=0x4d2320,a0=r()*TAU
 const cv=V(.064*H*cos(a0),0,.067*H*sin(a0))
 let origin=V(x,y,z),base=origin.clone().addScaledVector(cv,.84);base.y+=.312*H
 const end=origin.clone().addScaledVector(cv,1.414);end.y+=.69*H
 b.rod(origin,base,.044*H,c,0,.028*H);b.rod(base,end,.031*H,c,0,.016*H)
 for(let i=0;i<N;i++){
   let u=(i+.68)/N, ang=a0+i*2.39996
   let start=base.clone().lerp(end,u),d=(.18+.125*r())*H*(1.-.72*u*u)*thin
   const l=V(d*cos(ang),H*.165,d*sin(ang)),tip=start.clone().add(l)
   const el=start.clone().addScaledVector(l,.5);el.y-=H*.048
   b.rod(start,el,H*.017,c,0,H*.009,5);b.rod(el,tip,H*.01,c,0,H*.0026,5)
   const size=(.12+.067*r())*H
   for(let k=0;k<3;k++){
     let p=tip.clone().add(V((r()-.5)*size*.94*thin,.13*size+(r()-.5)*size,(r()-.5)*size*.99*thin))
     let tone=.174+.476*u+.289*r()
     let color=blend(pal[0],pal[1],tone)
     b.rock(p,[size*.842*thin,size*.718,size*.892*thin],color,Q(.45*r(),r()*3,r()-.49),23,(k===0&&H>4.4)?1:0)
     const N2=N<5?3:N>9?19:9
     for(let n=0;n<N2;n++){
       let a=r()*TAU,f=r(),sc=size*(.116+.219*r()),d=sin(f*PI)*size*thin*.851
       const q=p.clone().add(V(cos(a)*d,size*(.73*cos(f*PI)+.129),d*sin(a)))
       let hue=blend(pal[1],pal[2],clamp(.46+.38*u+.469*r()-f))
       b.rock(q,[sc*1.19,sc*.51,sc*.78],r()<.267?color:hue,Q(2*r(),3*r(),.97*r()-.44),23)
     }
   }
 }
}
export function hedge(b,r,x,y,z,h,pal=jade,L=1){
 for(let k=0;k<5;k++){
    const p=V(x+(r()-.5)*h*L,y+h*(.147+.313*r()),z+(r()-.5)*h)
    b.rock(p,[h*.499*L,.43*h,.43*h],blend(pal[0],pal[1],.23+.713*r()),Q(r()-.4,3*r(),0),23)
    for(let j=0;j<7;j++){
       const p2=p.clone().add(V((r()-.5)*h*L,h*.43*r(),(r()-.5)*h))
       b.rock(p2,[h*.134*L,.104*h,.18*h],blend(pal[1],pal[2],r()),Q(r(),r(),r()),23)
    }
 }
}
// Deeper relief and small, varied window groups reflect the residential
// buildings behind the square. The seed stays local to each block.
export function city(b,r,x,z,H,W,D,night=.0){
 let p=dice(113157+Math.round(x*217+z*99)),rear=z<-30
 let base=blend(0x684a6b,0xe78c69,p()*.837),tile=blend(0x232b6a,0x512b65,p())
 let glass=blend(0x071943,0x15479c,p()),cream=0xf9c892
 let count=Math.round(H/(rear?1.381:1.029)),cols=Math.max(4,Math.floor(W/(rear?1.08:.784)))
 let rad=W/cols,story=H/count,jamb=rad*.115
 let top=H+(.7*p()-.35),front=z+D*.498
 b.block([x,top*.487,z],[W,top*.98,D],base)
 b.block([x,top-.214,z],[W*1.022,.232,D*1.038],tile)
 b.block([x,top+.204,z],[W*(.36+p()*.35),.524,D*.791],base)
 b.block([x,top+.497,z],[W*.337,.211,D*.334],tile)
 if(!rear){
    for(let k=0;k<8;k++){
       const a=x+(p()-.5)*W*.87,d=z+(p()-.5)*D*.739
       b.block([a,top+.396,d],[.481,.419,.33],k%3===0?0xffdda8:0x5b4677)
    }
    if(p()>.532){
       b.rod([x,top+.38,z],[x,top+1.226,z],.051,0x494151)
       b.bead([x,top+1.24,z],.062,0xe34149,null,45)
    }
 }
 for(let i=0;i<count-1;i++){
    let y=(i+.724)*top/count
    b.block([x,y,z],[W*1.026,.518*story,D*1.027],glass)
    for(let j=0;j<cols;j++){
        const c=x-W*.5+rad*(.5+j),f=front+.093
        const hot=p(),col=hot>.823?0xffce7d:hot>.599?0xff951a:hot>.51?0xd1f1ff:hot>.414?0x3085d1:0x173a6f
        b.block([c,y,f],[.642*rad,.52*story,.106],col,null,hot>.507?45:1)
        if(!rear&&j%2===1){
           b.block([c,y-.253*story,f+.116],[.87*rad,.118*story,.371],base)
           b.block([c,y-.09*story,f+.263],[.837*rad,.068*story,.04],tile)
           for(let k of [-1,1])b.rod([c+.334*rad*k,y-.23*story,f+.263],[c+.334*rad*k,y-.07*story,f+.263],.027,cream,4,.02,4)
        }
    }
    if(i%4===1||i===count-2)b.block([x,y+.353*story,front+.043],[W+.286,.091,.32],i===count-2?0xffbb32:base,null,i===count-2?45:4)
 }
 for(let j=0;j<=cols;j++){
    let c=x-W*.5+W*j/cols
    b.block([c,top*.481,z],[jamb,top*.961,D*1.059],j%3===1?0xf4b4ae:base)
    if(!rear&&j%4===1)b.block([c,top*.481,front+.23],[.051,top*.993,.071],p()>.41?0xff7942:0x9ca8ff,null,45)
 }
}
