import * as T from 'three'
import {clamp,V,P,PI,TAU,sin,cos,key,dice,smooth,mix,hit,axisZ,axisY,axisX,tint,blend} from './math.js'
import {Brush,Q} from './craft.js'
const red=0xf6220f, cinn=0xaa1a0c, maroon=0x5d1317, ink=0x1c2036, navy=0x06375b,
      jade=0x008d83, cyan=0x00b4b2, gold=0xffb21b, sun=0xffdf64, cream=0xffe4b0, blue=0x045999, earth=0xb98056
let r=dice(15357)
export function reset(seed){r=dice(seed)}
export function lantern(world,x,y,z,R,t,hook=1,big=false){
 let root=world.group(), b=new Brush(t,9)
 root.position.copy(P(x,y+hook,z))
 let seg=big?48:20
 function pos(u,v,add=0){
   let a=TAU*u,g=(v-.5)*2.41
   let L=R*(cos(g)**.66*(1+.019*cos(a*12))+add)
   return V(L*cos(a),-hook+R*.98*sin(g),L*sin(a))
 }
 b.sheet(14,seg,(u,v)=>pos(u,v),(u,v)=>blend(0xbb0518,0xff4611,Math.max(0,1-5*(v-.48)**2)),41,t)
 for(let i=0;i<12;i++)b.rope(v=>pos(i/12,v,.006),10,R*.009,0xff8a22,9,4)
 for(let m of [-1,1]){
   let h=-hook+.932*R*m
   b.rod([0,h-.109*R,0],[0,h+.112*R,0],R*.48,gold,18,R*.48,seg)
   b.hoop([0,h,0],R*.479,R*.034,0x882219,axisY,9,seg)
   for(let j=0;j<2;j++)b.hoop([0,-hook+m*R*(.744+.059*j),0],R*(.783-.045*j),R*.015,sun,axisY,9,seg)
 }
 b.rod([0,0,0],[0,-hook+.98*R,0],.031*R,ink,11)
 b.rod([0,-hook-R,0],[0,-hook-R*1.37,0],R*.039,red)
 b.bead([0,-hook-R*1.34,0],R*.132,gold,null,18)
 for(let i=-3;i<=3;i++)b.rod([i*.023*R,-hook-R*1.43,0],[i*.05*R,-hook-R*(1.92+.052*cos(i)),0],.021*R,i%2?red:0xff7011,9,.032*R,5)
 if(big){
  // A gilt 福 cut into strokes on the curved silk.
  const strokes=[[[-.36,.46],[-.25,.35]],[[-.51,.24],[-.19,.24],[-.48,-.084]],[[-.33,.04],[-.33,-.42]],[[-.33,.04],[-.16,-.091]],[[-.051,.4],[.48,.4]],[[-.002,.27],[.422,.27],[.422,.078],[-.002,.078],[-.002,.27]],[[-.057,-.041],[.48,-.041],[.48,-.413],[-.057,-.413],[-.057,-.041]],[[.21,-.07],[.21,-.403]],[[-.06,-.222],[.476,-.222]]]
  for(const l of strokes)for(let j=1;j<l.length;j++){
   function surf(u){
    let a=mix(l[j-1][0],l[j][0],u),b=mix(l[j-1][1],l[j][1],u)
    return V((a*.909+.419*Math.sqrt(1-a*a-b*b))*R,-hook+b*R,(-.419*a+.909*Math.sqrt(1-a*a-b*b))*R).add(V(.027,0,.048))
   }
   b.rope(surf,9,.037*R,0xffea8a,9)
  }
 }
 world.add(b,root,true)
 world.animate(s=>{root.rotation.z=.058*sin(s*2.43+x+z);root.rotation.x=.04*cos(s*2.33+z)})
}
function masonry(b,x,y,z,w,h,c,step=.44){
 b.block(P(x,y+h*.5,z),[w,h,.6],tint(c,.59))
 let n=Math.ceil(h/step),dy=h/n
 for(let i=0;i<n;i++){
   let x1=x-w*.5
   while(x1<x+w*.5-.01){
    let dx=Math.min(x+w*.5-x1,dy*((i%2&&x1===x-w*.5)?1.02:1.75+r()*.67))
    b.block(P(x1+dx*.5,y+(i+.5)*dy,z-.285),[dx-.018,dy-.019,.17+.03*r()],tint(c,.82+r()*.29))
    x1+=dx
   }
 }
}
function roundPass(b,x,y,z,radius,wallTop,depth,color){
 const point=(a,r,dd)=>P(x+cos(a)*r,y+sin(a)*r,z+dd)
 for(let j=0;j<26;j++){
   let a=PI*j/26,c=a+PI/26
   let p=point(a,radius,0),q=point(c,radius,0)
   b.quad(p,q,P(q.x,wallTop,z),P(p.x,wallTop,z),tint(color,.78))
   b.quad(p,q,point(c,radius,depth),point(a,radius,depth),tint(color,.43+.28*r()))
   b.quad(point(a,radius,-.03),point(c-.006,radius,-.03),point(c-.006,radius+.403,-.03),point(a,radius+.403,-.03),tint(cream,.71+.27*r()))
 }
 for(let m of [-1,1]){
   let X=x+m*radius
   for(let i=0;i<5;i++)for(let j=0;j<5;j++)b.block(P(X+m*.16,(i+.5)*y/5,z+(j+.5)*depth/5),[.32,y/5-.014,depth/5-.014],tint(color,.49+.32*r()))
   b.block(P(X+.18*m,y/2,z-.014),[.37,y,.16],cream)
 }
}
// Curved glazed tile ridges, stacked purlins, interlocking bracket sets and finials.
function roof(b,x,y,z,w,d,h,color,lvl=1){
 const mode=lvl>0, tip=mode?.128*w:.041*w
 const point=(u,v,m)=>P(x+u*(w-v*d*.72),y+h*(.23*v+.77*v*v)+tip*(Math.abs(u)**4.5)*(1-v*.69),z+d*(1-v)*m)
 for(const m of [-1,1]){
   b.sheet(9,24,(u,v)=>point(2*u-1,v,m),color,0)
   for(let s of [-1,1]){
     b.sheet(5,7,(u,v)=>point(s,v,u*m),tint(color,.77),0)
     if(mode){
      b.rope(v=>point(s,v,m).add(V(0,.107,0)),12,.089,gold,1)
      for(let i=0;i<4;i++){
        let p=point(s,.066+i*.125,m)
        b.bead(p.clone().add(V(0,.21,0)),[.089,.18,.105],i%2?gold:jade,null,1,6,4)
      }
     }
   }
   let n=Math.ceil(w*(mode?3.77:1.75))
   for(let j=0;j<=n;j++){
     let u=j*2/n-1,cc=mode?(j%4===1?gold:tint(color,1.11+r()*.31)):tint(color,1.21)
     b.rope(v=>point(u,v,m).add(V(0,.054,0)),mode?5:2,mode?.067:.048,cc,mode?1:0,5)
     if(mode)b.bead(point(u,0,m),[.084,.093,.101],j%2?sun:gold,null,1,6,4)
   }
   for(let j=0;j<(mode?3:1);j++)b.rope(u=>point(2*u-1,0,m).add(V(0,-.088-j*.103,-m*j*.079)),21,.092,[maroon,gold,ink][j],0,5)
 }
 for(let s of [-1,1])b.rope(u=>point(s,0,2*u-1),8,.082,gold)
 let len=2*(w-.72*d)
 b.block(P(x,y+h+.064,z),[len,.327,.283],mode?jade:ink)
 b.block(P(x,y+h+.226,z),[len+.13,.083,.343],mode?gold:earth)
 if(!mode)return
 for(let s of [-1,1]){
    let tip=point(s,1,0)
    b.rope(t=>tip.clone().add(V(s*(.41*sin(t*3.62)-.08),t*.93,.032)),11,u=>.173-.087*u,gold,1)
    b.bead(tip.clone().add(V(s*.11,.45,0)),[.252,.264,.17],jade,null,1)
    b.rope(t=>tip.clone().add(V(s*(.56-t*.74),.41+.25*sin(t*PI),.13)),9,.044,cream,9,4)
 }
 let B=Math.round(w*1.55)
 for(let j=0;j<=B;j++){
    let xx=x+(j/B-.5)*w*1.65,hi=y-.51
    b.block(P(xx,hi,z-d*.671),[.26,.49,.44],navy)
    for(let m of [-1,1]){
      b.beam(P(xx,hi-.16,z-d*.65),P(xx+m*.38,hi+.27,z-d*.77),.112,.24,j%2?gold:cyan)
      b.block(P(xx+m*.356,hi+.253,z-d*.79),[.179,.126,.265],gold)
    }
 }
}
function pine(b,x,y,z,H,full=false,late=false){
 const pick=dice(Math.floor(4179+571*x+63*y+1231*z))
 const base=late?0x211439:0x042639,tip=late?0xbd4357:0x0a966f,glow=late?0xf99142:0x99c43f
 const drift=H*(pick()-.5)*.127
 b.rod(P(x,y-.15*H,z),P(x+drift,y+H*.936,z),H*.034,late?0x2a132f:0x352433,0,H*.004,7)
 const n=full?8:6
 for(let i=0;i<n;i++){
   let t=(i+pick()*.32)/n,h=H*(.17+t*.798),w=H*(.237-.158*t)
   const center=P(x+drift*t,y+h,z)
   const dark=blend(base,tip,.22*t+.16*pick())
   b.rock(center,[w*.62,H*.129,w*.66],dark,Q(0,pick()*2,.043+drift*.13),23)
   for(let q=0;q<(full?6:4);q++){
     let a=q*2.4+t*4+.3*pick(),L=w*(.48+.66*pick())
     let c=blend(base,tip,.176+.514*t+.247*pick())
     let pos=center.clone().add(V(cos(a)*L*.62,(pick()-.32)*H*.083,sin(a)*L*.66))
     b.rock(pos,[L*.691,H*(.036+.033*pick()),L*.51],c,Q(.33*pick(),-a,.27*pick()-.13),23)
     let frost=pos.clone().add(V(.18*L*cos(a),H*.051,.33*L*sin(a)))
     b.rock(frost,[L*.465,H*.021,L*.39],blend(c,glow,.066+pick()*.38),Q(.142,-a,.16*pick()),23)
   }
 }
}
function plum(b,x,y,z,m,H=1){
 let root=P(x,y,z)
 function shoot(p,dir,len,rad,level){
   let u=p.clone().addScaledVector(dir,len*.63)
   let tip=u.clone().addScaledVector(dir,len*.36).add(V(.123*len*(r()-.5),len*.073,.31*len*(r()-.5)))
   b.rod(p,u,rad,0x573130,3,rad*.81,6);b.rod(u,tip,rad*.81,0x622631,3,rad*.62,5)
   if(level>0){
      for(let j of [-1,1]){
       let next=dir.clone().applyAxisAngle(axisZ,(.23+r()*.59)*j).add(V(0,.096,(r()-.5)*1.1)).normalize()
       shoot(j<0?u:tip,next,len*(.61+.24*r()),rad*.57,level-1)
      }
   }else{
     for(let j=0;j<6;j++){
       let a=p.clone().lerp(tip,r()).add(V((r()-.5)*.39,(r()-.5)*.42,(r()-.5)*.51))
       let k=H*(.052+.098*r())
       b.rock(a,[k,k*.78,k],j%3===0?0xffadb0:j%3===1?0xd30925:0xfe4231,null,9)
       if(j%2===0)b.rock(a.clone().add(V(.012,.032,k*.81)),k*.378,gold,null,9)
     }
   }
 }
 for(let i=0;i<3;i++)shoot(root,V((.54*r()+.065)*m,1,r()-.5).normalize(),(1.73+.92*r())*H,.141*H,4)
}
export {masonry,roundPass,roof,pine,plum}

const chalk=0xffebc3,rng=dice(17362)
function script(text=''){
 let s=document.createElement('canvas');s.width=2048;s.height=1024
 let g=s.getContext('2d'),chars=Array.from(new Set([...text])).join('')
 g.font='145px "STXingkai", "STKaiti", "KaiTi", serif'
 g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff'
 for(let [j,c] of Array.from(chars).entries())g.fillText(c,(j%12+.5)*170,(Math.floor(j/12)+.55)*170)
 const texture=new T.CanvasTexture(s);texture.anisotropy=8
 function line(b,x,y,z,text,sz,col,vertical=false,leading=1.05){
   for(let [i,c] of Array.from(text).entries()){
     let j=chars.indexOf(c); if(j<0)throw Error('missing '+c)
     let l=(i-(text.length-1)*.5)*sz*leading
     b.sheet(1,1,(u,v)=>V(x+(vertical?0:l)+(u-.5)*sz,y-(vertical?l:0)+(v-.5)*sz,z),col,49)
     for(let k=b.N-4;k<b.N;k++){let a=b.ink;a[k*4]=(a[k*4]+j%12)*170/2048;a[k*4+1]=1-(1-a[k*4+1]+Math.floor(j/12))*170/1024}
   }
 }
 return {texture,line}
}
function grove(b,x,y,z,h,pal,count=9){
 let m=x>0?-1:1
 const end=V(x+h*.084*m,y+h*.62,z)
 b.rod(V(x,y,z),end,h*.055,0x46213b,0,.024*h)
 for(let j=0;j<count;j++){
  let u=(j+.67)/count, a=u*17.1,dx=h*(.108+.286*rng())*(.57+.49*cos(a))*m
  let start=V(x+u*h*.087*m,y+h*(.19+.409*u),z),elbow=V(x+dx*.54,y+h*(.282+.451*u),z+.12*h*sin(a))
  let tip=V(x+dx,y+h*(.394+.538*u),z+.22*h*sin(a))
  b.rod(start,elbow,.021*h,0x48202f,0,.015*h,5);b.rod(elbow,tip,.016*h,0x5b2421,0,.005*h,5)
  for(let k=0;k<5;k++){
   let center=tip.clone().add(V((rng()-.5)*h*.291,(rng()-.5)*h*.206,(rng()-.5)*h*.3))
   let shade=clamp(.079+.47*u+rng()*.386)
   b.rock(center,[h*.105,h*.059,h*.12],blend(pal[0],pal[1],shade),Q(0,rng(),rng()-.5),23,0)
   for(let o=0;o<19;o++){
     let p=center.clone().add(V((rng()-.5)*h*.252,(rng()-.41)*h*.142,(rng()-.5)*h*.252))
     let c=rng()>.63?blend(pal[1],pal[2],rng()):blend(pal[0],pal[1],rng())
     let dx=(.014+.044*rng())*h
     b.rock(p,[dx,.41*dx,.68*dx],c,Q(rng()*2,rng()*3,rng()*2),23)
   }
  }
 }
}
const maple=[0x670323,0xf30c15,0xff8534],gingko=[0xba4c00,0xffbf03,0xfff263],green=[0x042f3b,0x048053,0xdff81b],cherry=[0xac0454,0xff4796,0xffe8ce]
function rail(b,x,z1,z2,step=2.8,yy=0,cr=0xecd6b7){
 const N=Math.ceil((z2-z1)/step)
 for(let j=0;j<=N;j++){
   const z=z1+(z2-z1)*j/N
   b.block(V(x,yy+.55,z),[.29,1.1,.29],cr)
   b.block(V(x,yy+1.106,z),[.379,.158,.379],cr)
   b.bead(V(x,yy+1.32,z),[.171,.209,.171],chalk,null,0,8,6)
   if(j<N){
     const end=z1+(z2-z1)*(j+1)/N
     for(let [y,s] of [[.195,.212],[.63,.092],[.854,.147]])b.beam(V(x,yy+y,z),V(x,yy+y,end),s,s,cr)
     for(let k=1;k<=5;k++)b.rod(V(x,yy+.22,mix(z,end,k/6)),V(x,yy+.69,mix(z,end,k/6)),.048,cr,0,.058,5)
   }
 }
}

export {grove,script,rail,gingko,maple,cherry,green}
