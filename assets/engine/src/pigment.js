import * as T from 'three'
import {tintFront} from './tintfront.js'
import {sin,cos,PI,TAU,dice,V,clamp} from './math.js'
// Make pigment out of individual tapered curved strokes. Scratch three or four
// bristle grooves through each stroke while the pigment is still wet.
function surfaces(renderer) {
 const r=dice(89821),N=1024
 const tile=()=>{let m=document.createElement('canvas');m.width=N;m.height=N;return m.getContext('2d',{willReadFrequently:true})}
 const data=new Uint8Array(N*N*4)
 const push=(c,k)=>{let m=c.getImageData(0,0,N,N).data;for(let i=0;i<N*N;i++)data[4*i+k]=m[4*i]}
 const white=(c,t)=>{c.fillStyle='rgb('+t+','+t+','+t+')';c.fillRect(0,0,N,N)}
 for(let channel=0;channel<3;channel++){
   let c=tile();white(c,channel===1?158:128)
   function stroke(len,radius,x0,y0,ang,hue,alpha,bow,thin){
     let reach=len+radius
     for(let x of (x0<reach?[x0,x0+N]:x0>N-reach?[x0,x0-N]:[x0])){
       for(let y of (y0<reach?[y0,y0+N]:y0>N-reach?[y0,y0-N]:[y0])){
          c.save();c.translate(x,y);c.rotate(ang)
          c.globalAlpha=alpha
          let col='rgb('+hue+','+hue+','+hue+')'
          c.fillStyle=c.strokeStyle=col
          c.beginPath();c.moveTo(-len*.49,radius*.35)
          c.bezierCurveTo(-len*.36,radius*1.36+bow,len*.22,radius*.71+bow,len*.47,radius*.38)
          c.lineTo(len*.52,-radius*.17)
          c.bezierCurveTo(len*.29,-radius*1.23+bow,-len*.28,-radius*.76+bow,-len*.51,-radius*.43)
          c.closePath();c.fill()
          if(!thin){
             for(let k=0;k<5;k++){
               const u=-.93+k*.436,dy=u*radius
               c.strokeStyle=k===0?'#353535':k===4?'#ffffff':k%2?'#121212':'#ffffff'
               c.globalAlpha=k%2?.19:.29;c.lineWidth=(.62+.24*(k%3))*Math.min(radius*.5,1.63)
               c.beginPath();c.moveTo(-len*(.54+.06*cos(k)),.73*dy)
               c.bezierCurveTo(-.23*len,dy*1.23+bow,len*.23,dy*.81+bow,len*(.46+.07*sin(k)),dy*.5)
               c.stroke()
             }
          }
          c.restore()
       }
     }
   }
   if(channel===0){
     for(let size of [112,53,24,12,5]){
        for(let i=0;i<2.4e6/(size*size);i++){
           let x=r()*N,y=r()*N,t=Math.floor(r()*256)
           c.globalAlpha=.24+.61*size/112;c.fillStyle='rgb('+t+',0,0)'
           c.beginPath();c.ellipse(x,y,size*(.41+r()*.41),size*(.17+.36*r()),TAU*r(),0,TAU);c.fill()
        }
     }
   } else if(channel===1){
    for(let [size,count] of [[145,620],[70,2250],[39,3900]]){
      for(let j=0;j<count;j++){
       let x=r()*N,y=r()*N,len=size*(.51+r()*.81),val=Math.floor(14+r()*242)
       let ang=(r()-.5)*.81+.38*sin(x*.00613592)*cos(y*.0122718)
       stroke(len,len*(.023+r()*.109),x,y,ang,val,.59+r()*.4,(r()-.5)*len*.191,false)
      }
    }
   } else {
     white(c,245)
     for(let i=0;i<18700;i++){
       let x=r()*N,y=r()*N
       let ang=(r()-.5)*.09+.028*sin(x*.00614)*sin(y*.0184)
       stroke(13+r()**2*120,.32+r()*.91,x,y,ang,Math.floor(163*r()),.32+r()*.56,(r()-.5)*2.6,true)
     }
   }
   push(c,channel)
 }
 for(let i=0;i<N*N;i++)data[4*i+3]=Math.floor(r()*256)
 let s=new T.DataTexture(data,N,N,T.RGBAFormat)
 s.wrapS=s.wrapT=T.RepeatWrapping;s.magFilter=T.LinearFilter;s.minFilter=T.LinearMipmapLinearFilter
 s.generateMipmaps=true;s.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());s.needsUpdate=true
 return s
}
const VS=`
attribute vec3 pigment;
attribute vec4 brush;
varying vec3 C,P,N,L;
varying vec4 J;
uniform float time,pass,episode;
uniform vec3 sun;
void main(){
 vec4 p=modelMatrix*vec4(position,1.);
 vec3 n=normalize(mat3(modelMatrix)*normal);
 float k=brush.w;
 if(abs(k-5.)<.45||abs(k-24.)<.45){
   vec3 wind=p.xyz;
   p.x+=.078*sin(time*2.15+p.y*1.77+p.z*1.34+p.x*.61)+.063*cos(.77*time+p.z*.82);
   p.y+=.042*sin(3.27*time+wind.x+wind.z);
 }
 if(abs(k-8.)<.4){
   vec2 v=p.xz;
   float d=length(v-vec2(.313,-236.789));
   float age=time-17.003;
   float dd=abs(d-8.1*max(0.,age));
   float cap=.177*exp(-dd*dd*.853)*smoothstep(0.,.069,age);
   cap+=.061*sin(7.46*d-21.1*age)*smoothstep(.0,.031,age)*smoothstep(7.48,.71,d)*smoothstep(2.4,.48,age);
   float a=sin(.81*v.y+.48*v.x+time*2.21)+.31*cos(1.855*v.y-.41*v.x+1.11*time);
   float h=.126*a+.104*cos(v.x*1.04-.56*v.y-1.52*time)+.157*sin(.45*v.y+.16*v.x+1.38*time);
   if(episode>.5)h=1.47*h+.42*sin(v.y*.28-1.7*time+.031*v.x);
   p.y+=.364*h+cap*.621;
 }
 if(abs(k-56.)<.4){
    p.y+=.063*sin(time*10.87+position.x*4.768+position.y*14.783)+.046*cos(position.z*7.6+time*7.671);
    p.x+=.027*cos(position.x*21.+time*4.732);
 }
 if(abs(k-71.)<.4){
     float a=brush.x,d=brush.y;
     float u=-7.63*a+time*5.113+.67*d;
     p.z+=a*(.174*sin(u)+.069*cos(u*1.63-.719*d));
     p.y+=a*(.064*sin(u-.241)+.058*sin(.461*u+3.61*d));
     p.x+=.025*a*cos(u*2.131+d);
 }
 if(abs(k-54.)<.4){
     p.x+=.252*brush.y*sin(time*6.252+brush.y*3.24+position.x);
     p.z+=.267*brush.y*cos(time*5.751+brush.y*4.13);
 }
 if(abs(k-29.)<.4){
    p.z+=.186*sin(3.71*p.x+time*7.4+.83*p.y)+.082*cos(p.x*7.83-time*8.31+p.y*.61);
 }
 P=p.xyz;N=n;C=pigment;J=brush;L=position;
 gl_Position=projectionMatrix*viewMatrix*p;
}
`
export const source=`
precision highp float;
uniform float time,episode,pass,skyPhase;
uniform sampler2D marks, archArt, hallArt, writing;
uniform sampler2D pond0,pond1,pond2;
uniform mat4 mirror0,mirror1,mirror2;
uniform float mirror, clipY;
uniform sampler2D shadeDepth;
uniform mat4 shadeMatrix;
uniform vec4 rider;
uniform float paperWeight;
uniform vec4 hoof;
uniform vec3 lightSeed;
uniform vec3 impactRed,impactBlue,impactGold;
uniform vec3 sun,skyZenith,skyBase;
uniform float skyBirth,humidity,colorCycle,nightFall;
uniform vec4 centers[4];
varying vec3 C,P,N,L;
varying vec4 J;
float hash(vec2 p){
 vec3 p3=fract(vec3(p.xyx)*.1031);
 p3+=dot(p3,p3.yzx+33.33);
 return fract((p3.x+p3.y)*p3.z);
}
float smoothN(vec2 p){
 vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);
}
float sat(float x){return clamp(x,0.,1.);}
float sq(float x){return x*x;}
float value(vec3 c){return dot(c,vec3(.256,.61,.134));}
mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
vec3 warmth=vec3(1.,.925,.74);
const vec3 paper=vec3(.984,.975,.958);
const vec3 graphite=vec3(.187,.166,.213);
const vec3 pale=vec3(.965,.959,.94);
float star(vec2 pt,float size,float angle){
    float ray=atan(pt.y,pt.x)-angle;
    float turn=6.2831853/5.;
    float u=abs(mod(ray+.5*turn,turn)-.5*turn);
    float edge=size*.30901699/max(.301,cos(1.256637-u));
    return smoothstep(.047,-.047,length(pt)-edge);
 }
float dry(vec2 p){return texture2D(marks,p).g-.5;}
void main(){
 float k=J.w;
 int kind=int(k+.5);
 if(pass>2.5&&(kind==8||(kind!=12&&P.y<clipY-.06)))discard;
 vec2 uv=J.xy;
 vec3 c=C;
 float dt=time-J.z;
 vec3 ray=P-cameraPosition;
 float D=length(ray);
 vec3 R=ray/D;
 vec3 n=normalize(N);
 if(dot(n,R)>0.)n=-n;
 vec3 an=abs(n);
 vec2 m=an.y>.614?P.xz:(an.z>an.x?P.xy:P.zy);
 vec2 pos=m+.211*vec2(P.y+P.x,P.z+P.x);
 float random=smoothN(P.xz*2.23+P.y*1.6);
 vec4 b=texture2D(marks,rot(.82)*m*.205+vec2(.024*random,.0));
 vec4 coarse=texture2D(marks,pos*.11);
 float v=smoothN(pos*.67);
 float wander=(v-.5)*.92+(random-.5)*.45+(b.r-.5)*.54;
 float grain=b.a-.5;
 float light=dot(n,normalize(vec3(-.63,.85,.47)));
 float side=sat(n.y*.45+.6);
 float exposure=.73+.25*max(0.,light)+.12*side;
 vec3 shade=mix(vec3(.80,.85,1.06),vec3(1.11,1.,.88),.5+.48*light);
 vec3 painted=c*shade*exposure;
 float pencil=sat(.476+.566*value(c)+.083*light+.029*side);
 float textureStrength=.33;
 float front=dt+.116*wander+.088*(b.g-.48);
 float fade=smoothstep(41.,116.,D);
 float rim=1.;
 float silhouette=0.;
 float fog=1.;
 if(kind==12){
    // A sky with wind-curled dabs, punctuated by big incompletely outlined clouds.
    vec2 g=vec2(atan(R.x,-R.z),asin(clamp(R.y,-.9999,.9999)));
    vec3 dir=normalize(sun);
    float h=length(R-dir);
    float wave=sin(g.x*4.87+1.37*g.y)*.092+cos(g.y*11.2+8.*g.x)*.013;
    vec2 A=g+vec2(.036*cos(g.y*4.87+1.19*g.x),wave);
    vec2 B=rot(.62)*A;
    float str=dry(B*1.46)+dry(B*3.81)*.53;
    float m=smoothN(g*7.)+.46*smoothN(g*17.);
    float ay=R.y+.009*str;
    painted=mix(skyBase,skyZenith,smoothstep(-.02,.58,ay+.17*(m-.78)));
    painted=mix(painted,vec3(1.,.29,.24),.18*skyPhase*smoothstep(.51,.02,ay)*(.7+str));
    painted+=vec3(.21,.25,.27)*str;
    painted=mix(painted,vec3(1.,.91,.52),exp(-2.51*h)*.77);
    painted=mix(painted,vec3(1.,.99,.89),smoothstep(.080,.072,h+.006*str));
    pencil=.963-.155*smoothstep(-.17,.36,R.y)-.119*smoothstep(.36,1.02,R.y)+.025*m;
    float p=6.8*h+.57*sin(g.x*8.+g.y*4.16)+.48*str-.58*(m-.5);
    front=time-skyBirth-p*.158;
    fade=0.;fog=0.;textureStrength=.0;
    if(episode>1.5)front=1.;
    if(nightFall>.0001){
       float gala=smoothstep(24.31,29.81,time);
       vec2 coord=vec2(g.x,g.y);
       vec2 swirl=coord;
       vec2 ctr=vec2(atan(dir.x,-dir.z),asin(dir.y));
       vec2 moon=coord-ctr;
       vec2 st=swirl-ctr;
       float u=length(st);
       float tilt=.092*time;
       st=rot(2.07*exp(-u*1.823)+.273*sin(9.731*u+.29*time))*st;
       float surge=dry(st*vec2(.91,1.46)+.5)+.76*dry(st*3.22+.61);
       vec2 stuff=vec2(atan(st.x+1.e-4,st.y)*.411+tilt,u+.013*surge);
       float grain=dry(stuff*vec2(1.14,2.35))+.72*dry(stuff*4.17)+.32*dry(stuff*8.33);
       float v0=smoothN(.36+st*5.9)+.43*smoothN(st*12.73);
       vec3 velvet=mix(vec3(.016,.021,.183),vec3(.027,.22,.57),sat(v0*.83+.28*grain));
       velvet+=vec3(.007,.135,.267)*pow(.49+.47*cos(18.*u+2.1*v0+grain),2.);
       velvet+=vec3(.148,.235,.264)*grain+.094*surge;
       velvet=mix(velvet,vec3(.982,.284,.308)+vec3(.261,.286,.129)*grain,smoothstep(.31,-.16,coord.y+.026*surge-.042*v0+.262*gala));
       velvet=mix(velvet,vec3(1.,.631,.28)+.189*grain,smoothstep(.031,-.21,coord.y+.057*grain+.233*gala));
       for(int m=0;m<2;m++){
          vec2 c=coord*vec2(27.+float(m)*53.)-2.7;
          float random=hash(floor(c));
          vec2 dot2=fract(c)-(vec2(hash(floor(c)+.6),hash(floor(c)+.17))*.69+.13);
          float glow=smoothstep(.14,.0,length(dot2))+.61*smoothstep(.055,.0,length(dot2*vec2(.54,3.7)))+.61*smoothstep(.045,.0,length(dot2*vec2(3.7,.41)));
          float amp=.64+.33*sin(time*3.78+random*211.);
          velvet+=vec3(1.,.84,.49)*amp*glow*smoothstep(.71,.98,random);
       }
       velvet*=mix(vec3(1.),vec3(.781,.839,1.04),.813*gala);
       float disc=length(R-dir)*mix(1.,2.183,smoothstep(23.871,27.906,time));
       float value=disc+.0057*surge;
       velvet+=vec3(.506,.235,.038)*exp(-4.317*disc)+vec3(.511,.385,.033)*exp(-19.*abs(.157-value));
       vec3 orb=vec3(1.,.825,.354)+vec3(.09,.19,.21)*sin(17.*moon.y+.751+grain)+.062*grain;
       orb+=vec3(.09,.12,.245)*smoothstep(.142,.117,value);
       velvet=mix(velvet,orb,smoothstep(.163,.156,value));
       float blueHour=smoothstep(19.057,20.119,time)*(1.-smoothstep(21.49,22.563,time));
       vec3 blueTint=velvet*vec3(.258,.534,.839)+vec3(.053,.087,.209);
       blueTint+=vec3(.489,.446,.292)*smoothstep(.171,.143,value);
       velvet=mix(velvet,blueTint,blueHour);
       float ring=nightFall*2.1-(.53*u+.1)+.193*surge+.11*grain;
       painted=mix(painted,velvet,smoothstep(.0,.27,ring));
       painted+=vec3(.091,.071,.0)*smoothstep(.199,.031,abs(ring-.081));
       front=mix(front,1.,smoothstep(.02,.291,nightFall));
    }
 } else if(kind==9){
    vec2 stream=vec2(P.x*.062-P.z*.027,(P.y-.174*P.x+.107*P.z)*.185);
    float cotton=smoothN(stream+.14*sin(stream.yx*4.51))+.55*smoothN(stream*2.87)+.37*dry(stream*.61)+.24*dry(stream*1.731);
    float scatter=1.-abs(dot(R,n));
    if(scatter+.242*(cotton-.77)>.94)discard;
    float fill=sat(.46+.31*n.y+.21*light+.46*(cotton-.53)+.057*scatter);
    pencil=.927+.067*fill+.065*(cotton-.51)-.075*scatter;
    vec3 vapor=mix(vec3(.568,.64,.904),mix(C,vec3(1.,.84,.73),.48),smoothstep(.04,.476,fill));
    painted=mix(vapor,vec3(1.,.997,.921),smoothstep(.34,.962,fill));
    painted+=.12*(cotton-.67)+vec3(.23,.16,.036)*pow(scatter,3.);
    fog=.17;textureStrength=.39;
    // Small banks of cloud are seen from above. Indigo shadows, apricot
    // ridges and gold edges keep detail on the high points of the volume.
    if(P.z< -141.38&&P.z> -179.1&&P.y<14.2){
       float scallop=abs(dot(R,n));
       float roughness=.64*dry(m*.397)+.28*dry(m*1.747);
       float d0=dot(n,normalize(vec3(-.36,.81,-.46)))+.52*roughness;
       float shape=.411+.39*d0+.316*roughness+.157*fill;
       vec3 mist=mix(vec3(.058,.211,.526),vec3(.16,.664,.823),smoothstep(.014,.732,shape));
       mist=mix(mist,vec3(.924,.684,.501),smoothstep(.412,1.041,shape));
       mist=mix(mist,vec3(1.,.918,.694),.441*smoothstep(.769,1.07,shape));
       mist+=vec3(.197,.224,.194)*roughness;
       float crest=pow(sat(1.-scallop+.176+.121*roughness),4.);
       painted=mix(mist,vec3(1.,.678,.247),.842*crest);
       painted+=vec3(.21,.163,.127)*smoothstep(.131,.011,abs(scallop-.39-.121*roughness));
       textureStrength=.21;
    }
    if(episode<.5&&time<16.5)front=min(front,time-skyBirth-.056);
 } else if(kind==1){
    // Timber and shutters.
    pencil=.344+.734*value(C)+.083*side+.11*light;
    painted*=.97+.33*dry(vec2(m.x*.31,m.y*.114));
 } else if(kind==2){
    vec2 u=J.xy;
    float ridges=abs(sin(3.14159*u.x));
    float seam=smoothstep(.12,.92,ridges);
    float tiles=smoothstep(.08,.17,fract(u.y+.051*ridges));
    float roof=.66+.48*seam+.11*tiles;
    painted*=roof*.98;
    pencil=.25+.46*seam+.17*tiles+.04*light;
 } else if(kind==3||kind==41){
    // Translucent silk.
    float z=abs(sin(3.1415926*uv.x*22.));
    float lit=.5-.48*cos(6.2831853*uv.y);
    float flare=pow(max(0.,dot(n,normalize(vec3(-.49,.53,.9)))),9.);
    float rib=.65+.35*smoothstep(.0,.23,z);
    painted=mix(C,vec3(1.,.41,.005),pow(lit,2.)*(.21+.38*flare));
    painted*=vec3(1.06,.89+.23*z,.88)*rib*(.82+.25*lit+.09*z);
    painted+=vec3(.43,.35,.19)*pow(flare,2.)*smoothstep(.36,.78,z);
    pencil=.69+.18*lit+.08*flare-.18*(1.-rib);
    textureStrength=.29;
 } else if(kind==4){
    painted=c*(.9+.15*exposure);pencil=.42+.61*value(c);
 } else if(kind==5||kind==24){
    // Layered, ragged tree and flower clusters.
    pencil=min(.99,.57+.384*side+.044*light+.21*(b.g-.46));
    painted*=.91+.16*side;
    painted+=vec3(.26,.19,.12)*max(0.,light)*max(0.,n.y);
    textureStrength=.61;
    front=dt+.15*wander;
    if(kind==24){pencil*=.89;painted*=.85;}
 } else if(kind==6){
    pencil=.27+.29*side+.1*light;
    painted*=1.09+.42*dry(vec2(3.2*m.x,m.y)*.12);
 } else if(kind==7){
    // Broad stone slabs / pigment crossing the gaps.
    vec2 u=P.xz;
    float row=floor(u.y/.66);
    vec2 g=vec2(u.x/1.61+.5*mod(row,2.),u.y/.66);
    float l=hash(floor(g));
    vec2 e=abs(fract(g+vec2(.002,.003)*(random-.5))-.5);
    float joint=1.-smoothstep(.0,.011+fwidth(g.x),min(.5-e.x,.5-e.y));
    float wit=.67*dry(u*.112)+.44*dry(u*.51);
    float wheel=sin(u.y*.46+u.x*.61+.62*wit);
    vec3 street=mix(vec3(.157,.27,.69),vec3(.54,.15,.57),smoothstep(-1.,.76,wheel));
    street=mix(street,vec3(.976,.27,.07),smoothstep(.31,.94,wheel+.38*wit));
    street=mix(street,vec3(1.,.71,.39),smoothstep(2.1,6.8,abs(u.x)+wit*1.5));
    street+=vec3(.34,.32,.26)*wit;
    pencil=.847+.068*l-.163*joint+.011*wit;
    painted=mix(C,street,.864)*(.89+.22*l-.24*joint);
    front=dt+.28*wander-.053*abs(u.x);
    textureStrength=.39;
 } else if(kind==10||kind==18){
    float edge=abs(uv.y-.5)*2.;
    vec2 src=vec2(uv.x*.83,uv.y*.54);
    float str=dry(src)+dry(src*vec2(.38,1.63))*.8;
    if(kind==10&&edge>.84+.36*str)discard;
    painted=c*(1.+.35*str)+vec3(.36,.23,.11)*smoothstep(.13,.59,str);
    textureStrength=.08;fade*=.63;
    pencil=.63+.3*str;
 } else if(kind==11){
    pencil=.214+.27*value(c);
    painted=c*(.93+.12*side);
 } else if(kind==13){
    float rock=dry(rot(.99)*P.xy*.035+P.z*.016);
    painted=C*vec3(.89,.97,1.12)*(.81+.27*light+.18*side+.36*rock);
    pencil=.77+.13*light+.081*side+.21*rock;
    textureStrength=.37;
 } else if(kind==17){
    vec2 G=P.xz*vec2(.89,1.1);
    G.x+=floor(G.y)*.5;
    vec2 g=abs(fract(G)-.5);
    float l=hash(floor(G));
    float seam=1.-smoothstep(.0,.014+fwidth(G.y),min(.5-g.x,.5-g.y));
    float shade=smoothstep(.6,2.1,6.95-abs(P.x))*.286+.705;
    float stain=dry(P.xz*.15);
    pencil=shade*(.91+.078*l-.046*seam+.046*v)+.022;
    painted=mix(vec3(.971,.859,.804),vec3(.96,.38,.55),.197+.24*stain)*(.82+.17*l-.08*seam)*shade;
    textureStrength=.24;
 } else if(kind==15){
    pencil=.793+.038*random;painted=c;
 } else if(kind==16){
    pencil=.69;painted=mix(c,vec3(1.,.99,.69),.27+.32*light);
    textureStrength=.27;
 }
 if(kind==8){
    // Water is a displaced continuous sheet; streaks travel in its tangent plane.
    vec2 X=P.xz;
    float gx=sin(.59*X.y+.46*X.x+time*.76);
    float angle=sin(.115*X.y-.22*X.x+time*.41)+.4*cos(.71*X.y+.13*X.x-time*.61);
    float k1=smoothN(vec2(X.x*.38,X.y*.66+time*.56));
    vec2 twist=X+vec2(.37*gx+.33*k1,1.27*angle+.48*gx+.26*k1);
    vec2 A=twist*vec2(.087,.176)+vec2(-time*.093,-time*.112);
    float sub=dry(A)+.67*dry(A*2.971)+.5*dry(A*5.371);
    float longwave=smoothN(A*3.)*.71+smoothN(A*7.)*.31;
    float white=smoothstep(.76,.96,longwave+.231*sub+min(.061,P.y*.048));
    float glow=smoothstep(.31,.84,longwave+sub*.24);
    vec3 water=mix(vec3(.016,.065,.48),vec3(.016,.257,.969),smoothstep(.061,.62,longwave+sub*.41));
    water=mix(water,vec3(.021,.861,1.02),glow*.94);
    water=mix(water,vec3(.932,1.,.946),white);
    vec3 normal=normalize(cross(dFdx(P),dFdy(P)));
    float crest=normal.z*.71-normal.x*.38;
    float glint=pow(max(.001,dot(reflect(R,normal),normalize(vec3(.06,.21,-.97)))),23.);
    water+=vec3(.32,.40,.37)*(.48*crest+.74*sub)+glint*vec3(.76,.54,.31)*(1.+1.76*sub);
    if(episode<.5){
      float u=P.x+.54*sub+.45*gx+.25*angle;
      float surf=0.;
      vec2 boat[4];
      boat[0]=vec2(-5.17,-140.5);boat[1]=vec2(12.53,-145.88);
      boat[2]=vec2(4.71,-155.42);boat[3]=vec2(-8.5,-149.81);
      for(int i=0;i<4;++i){
        vec2 delta=vec2(u,P.z)-boat[i];
        surf=max(surf,smoothstep(14.,.0,length(delta*vec2(4.17,1.)))) ;
      }
      water=mix(water,vec3(1.,.41,.11),surf*smoothstep(.23,.78,longwave+sub*.71)*.87*smoothstep(14.33,15.56,time));
      water=mix(water,vec3(.037,.144,.323),surf*.49);
    }
    painted=water;
    pencil=.817+.264*sub+.337*crest+.093*gx+.108*smoothN(twist*vec2(1.42,4.3));
    textureStrength=.27;
    if(episode<.5){
       float dist=length(X-vec2(.313,-236.789));
       float age=time-17.003;
       float theta=atan(X.y+236.789,X.x-.313);
       front=1.;
       painted=mix(painted,vec3(.0,.72,.719)+vec3(.137,.132,.0)*sub,.48*smoothstep(233.,215.,-P.z));
       float ray=dist+.043*gx+.055*sub+.157*sin(theta*5.+age*2.13)*smoothstep(1.,4.17,dist);
       float foamA=age*8.11-ray;
       float foamB=age*5.644-ray-.353;
       float froth=smoothstep(.0,.043,age)*smoothstep(1.78,.42,age)*(exp(-4.683*abs(foamA))+.711*exp(-6.88*abs(foamB)));
       painted=mix(painted,vec3(.0,.721,.651),.31*smoothstep(2.7,6.923,abs(X.x-.436*sub)));
       if(mirror>.0){
          int index=L.y<.01?0:L.y<.72?1:2;
          float surface=index==0?-.154:index==1?.342:1.102;
          vec4 pos=vec4(P.x,surface,P.z,1.);
          vec4 q=index==0?mirror0*pos:index==1?mirror1*pos:mirror2*pos;
          vec2 uv3=q.xy/max(.071,q.w)*.5+.5;
          vec2 shift=.021*vec2(2.71*sub+.3*gx,.82*crest+.25*angle+1.76*sub);
          float legal=smoothstep(.0,.085,min(min(uv3.x,uv3.y),min(1.-uv3.x,1.-uv3.y)));
          vec2 coord=clamp(uv3+shift,.002,.998);
          vec4 img=index==0?texture2D(pond0,coord):index==1?texture2D(pond1,coord):texture2D(pond2,coord);
          float fres=.391+.22*pow(1.-sat(dot(normal,-R)),2.)+.106*sub;
          float exposure=smoothstep(.02,.196,cameraPosition.y-surface)*sat((P.z+278.94)*5.);
          vec3 retained=img.rgb*vec3(.766,1.14,1.04)+vec3(.008,.062,.119);
          float amt=fres*legal*exposure*mirror;
          painted=mix(painted,retained,amt*(.368+.632*img.a));
          painted+=vec3(.178,.174,.139)*amt*pow(max(.0,sub+.36),3.);
          painted+=vec3(.132,.254,.207)*froth*amt;
       }
       if(dist<18.7&&time>15.71&&time<19.414){
          float hold=smoothstep(15.74,16.931,time)*smoothstep(19.388,18.313,time);
          float focus=hold*smoothstep(16.74,4.23,dist);
          painted=mix(painted,painted*vec3(.39,.54,.727)+vec3(.007,.043,.103),.828*focus);
          float q=.145*sin(7.*theta+dist*.893+time*3.02)+.077*sub;
          float drift=ray-7.351*age;
          float cap=pow(max(.0,cos(9.21*ray-25.651*age+q)),7.);
          float curl=sin(13.*theta+age*4.6);
          float wave=smoothstep(.36,-.14,drift)*smoothstep(9.46,1.31,dist)*smoothstep(.04,.35,age)*smoothstep(1.946,.77,age);
          float halo=exp(-2.846*abs(ray-2.267-.17*curl))*smoothstep(.17,.491,age)*smoothstep(1.58,.681,age);
          float glimmer=pow(max(.0,.48+.52*cos(31.*theta+age*2.82+.07*dist+sub*9.1)),5.)*cap;
          painted+=vec3(.025,.44,.53)*wave*(.403+cap);
          painted+=vec3(.941,.763,.447)*(glimmer*wave+1.041*froth);
          painted+=vec3(.844,.163,.027)*halo*(.618+.213*cap);
          painted+=vec3(.477,.705,.809)*exp(-16.24*abs(drift))*smoothstep(.01,.056,age)*focus;
       }
       if(nightFall>.2){
          float amber=smoothstep(.04,.76,.4*sub+.43*gx+.24*sin(X.y*.45)+.183*smoothN(X*.036));
          float gold=pow(max(.0,1.-abs(R.x+.12+.076*sub)),6.)*(.449+.86*sub);
          vec3 river=mix(vec3(.046,.091,.271),vec3(.049,.32,.574),glow);
          river+=vec3(.42,.206,.079)*amber+vec3(1.,.61,.19)*gold+.19*sub;
          painted=mix(painted,river,smoothstep(.23,.88,nightFall));
       }
    }
    fade*=.68;
 }
 if(kind==13){
    vec2 loc=vec2(P.x*.48-P.z*.79,P.y+.153*sin(P.x+P.y*.34));
    float veining=dry(rot(1.48)*loc*.044)+.7*dry(rot(1.65)*loc*.133);
    float cut=smoothN(loc*vec2(.78,.127))+.24*veining;
    float bright=sat(.33+.5*light+.31*n.y+.412*cut);
    vec3 deep=mix(vec3(.028,.073,.24),C,.55);
    painted=mix(deep,C,bright*.94);
    painted=mix(painted,vec3(.15,.755,.68),smoothstep(.21,.74,n.y)*.89);
    painted+=vec3(.17,.286,.197)*veining+vec3(.24,.24,.11)*smoothstep(.82,.95,cut);
    pencil=.498+.261*bright+.268*veining-.266*smoothstep(.667,.91,cut)+.061*cut+.051*light;
    textureStrength=.29;
 }
 if(kind==25){
    // Multiple layers of painted stone in the distance.
    vec2 loc=vec2(P.x/P.z,P.y/P.z);
    float layers=dry(loc*3.41)+.6*dry(loc*11.);
    pencil=.863+.079*n.y+.16*layers;
    painted=C+.136*layers;
    textureStrength=.11;fog=.39;
 }
 if(kind==26){
    float scallop=sin(3.1415926*uv.y*9.);
    painted=C*(.87+.16*abs(scallop))*(.99+.11*sin(uv.x*3.1416));
    painted+=vec3(.12,.082,.038)*cos(uv.y*3.71-uv.x*1.67);
    pencil=.933-.136*abs(scallop)+.06*uv.x;
    textureStrength=.53;
 }
 if(kind==27||kind==28){
    vec2 gd=vec2(.24*P.x+.16*P.z,.37*P.y-.13*P.z);
    float str=dry(rot(.88)*gd)*.67+.53*dry(gd*2.71)+.31*smoothN(gd*.71);
    if(kind==27){
       painted=mix(C,vec3(.038,.465,.218),smoothstep(.18,.91,n.y));
       painted=mix(painted,vec3(.72,.87,.088),smoothstep(.25,.68,str*.6+light*.42)*smoothstep(.11,.9,P.y));
       painted*=.84+.41*light;
    }else{
       painted=C*(.54+.52*light+.19*side);
       painted=mix(painted,vec3(.064,.524,.197),smoothstep(.66,.97,n.y)*smoothstep(.29,.71,str));
       painted=mix(painted,vec3(.73,.82,.83),smoothstep(.65,.91,str)*.34);
    }
    pencil=.62+.2*str+.19*light+.064*side;
    textureStrength=.49;
 }
 if(kind==29) {
   vec2 pos=vec2(P.x,P.y+5.21*time);
   float flow=.27*sin(.87*P.x+P.y*.24+time*2.71)+.081*smoothN(pos*.54);
   vec2 q=vec2(pos.y*.044,(pos.x+flow)*.22);
   float sh=dry(q)+.78*dry(q*3.241)+.38*dry(q*vec2(1.11,9.74));
   float grain=smoothN(q.yx*vec2(11.1,1.37))+.24*sh;
   float tear=smoothstep(.21,.89,grain+.23*sh);
   painted=mix(vec3(.003,.099,.63),vec3(.04,.89,1.),tear);
   painted=mix(painted,vec3(1.,1.,.93),smoothstep(.45,.93,grain+.46*sh+.34*smoothstep(3.3,.0,P.y)));
   pencil=.792+.27*sh+.09*grain;
   front+=.182*sh;
   textureStrength=.113;
 }
 if(kind==30){
   float flame=.64+.34*sin(3.14*uv.x);
   float glow=pow(.94-.64*uv.y,2.);
   painted=mix(C,vec3(1.,.84,.29),sat(1.28*glow+.213*flame));
   painted+=vec3(.079,.114,.034)*sin(3.14159*uv.x);
   textureStrength=.23;
 }
 if(kind==31){
   painted=C*(.94+.13*max(0.,light));textureStrength=.19;
   pencil=.834;
 }
 if(kind==56){
    pencil=.89+.12*n.y;
    painted=C*.937+vec3(.141,.131,.088)*(.71+.31*dot(n,R));
    textureStrength=.169;
 }
 if(kind==41){
     float glow=max(.0,sin(J.y*3.14159));
     painted=vec3(1.,.075+.413*glow*glow,.023+.044*glow)+vec3(.083,.111,.007)*cos(J.x*75.3982);
     painted*=.847+.247*abs(dot(n,R));
     textureStrength=.21;
 }
 if(kind==45){
     painted=C*vec3(1.26,1.16,.94)+vec3(.097,.038,.014);
     pencil=.917;
     textureStrength=.124;
 }
 if(kind==49){
    if(texture2D(writing,uv).a<.49)discard;
    painted=C*1.08;pencil=sat(.169+.797*value(C));textureStrength=.096;
 }
 if(kind==63){
   vec3 detail=texture2D(archArt,uv).rgb;
   painted=clamp(detail*1.633,0.,1.);
   painted=mix(vec3(value(painted)),painted,1.28);
   pencil=.286+.797*value(detail);
   textureStrength=.313;
 }
 if(kind==62){
    vec3 c0=texture2D(hallArt,uv).rgb;
    painted=c0*vec3(1.092,.961,.834)+vec3(.013,.05,.112);
    float warm=smoothstep(.551,.859,c0.r);
    painted+=vec3(.17,.106,.036)*warm;
    if(uv.x>.495&&uv.x<.512&&uv.y>.778&&uv.y<.813) painted=c0*1.46;
    if(-P.z>383.&&-P.z<390.5&&P.y<3.6)painted+=vec3(.156,.064,.001);
    pencil=.365+.562*value(c0);textureStrength=.241;
 }
 if(kind==70){
   vec2 k=P.xz;
   float angle=.56*sin(P.z*.243)+.39*cos(P.x*.427);
   vec2 uv2=rot(.218*angle+.017*P.x)*k;
   vec2 fl=vec2(uv2.x*.324,uv2.y*.031);
   float drag=.753*dry(fl)+.477*dry(fl*2.56)+.217*dry(fl*6.08);
   float f=.835*sin(.74*P.x-.195*P.z+1.97*drag)+.68*dry(uv2*.12);
   vec3 cool=mix(vec3(.039,.165,.636),vec3(.354,.089,.611),.69+.48*drag);
   vec3 hot=mix(vec3(.997,.112,.052),vec3(1.,.843,.423),.51+.65*drag);
   vec3 streak=mix(cool,hot,smoothstep(-.41,.57,f+drag));
   float stone=smoothstep(158.,170.,-P.z)*(1.-smoothstep(217.,225.,-P.z));
   float seam=smoothstep(.935,1.,abs(fract(P.z/.6996)-.5)*2.);
   painted=mix(painted,streak,(.686-.292*stone)+.12*drag);
   painted*=1.-.23*seam*stone;
   painted+=drag*vec3(.273,.341,.334);
   pencil=.569+.351*value(C)+.07*light+.039*random;
   textureStrength=.334;
 }
 if(kind==73){
   vec2 c0=vec2(P.x*.247,P.z*.673);
   float f0=dry(c0)+.689*dry(c0*vec2(.71,1.76))+.672*dry(c0*4.61);
   float streak=exp(-.732*abs(abs(P.x)-5.31+.48*f0))*(.691+.366*cos(P.z*1.466+.611*f0)+.41*f0);
   float sun=exp(-.52*abs(P.x+.612*f0))*(.877+.74*f0);
   painted=mix(vec3(.171,.193,.422),vec3(.47,.26,.483),.418+f0*.73+.217*sin(.839*P.x-.47*P.z));
   painted+=vec3(.991,.311,.023)*streak+vec3(.501,.236,.139)*sun+vec3(.18,.12,.09)*f0;
   painted+=vec3(.356,.267,.198)*smoothstep(370.,387.,-P.z);
   textureStrength=.39;
 }
 if(kind==71){
    vec2 uv0=vec2(30.*J.x,20.*J.y);
    vec2 big=vec2(5.,15.);
    float mark=star(uv0-big,3.,1.5707963);
    for(int i=0;i<4;i++){
       vec2 small=i==0?vec2(10.,18.):i==1?vec2(12.,16.):i==2?vec2(12.,13.):vec2(10.,11.);
       mark=max(mark,star(uv0-small,1.,atan(big.y-small.y,big.x-small.x)));
    }
    float fold=.862+.143*cos(-7.63*J.x+time*5.113+.67*J.y);
    painted=fold*mix(vec3(1.,.008,.031),vec3(1.,.917,.01),mark);
    textureStrength=.08;
 }
 if(kind==72){
    vec2 g=abs(fract(uv*vec2(4.,9.))-.5);
    painted=mix(vec3(1.,.061,.007),vec3(1.,.577,.091),smoothstep(.378,.489,max(g.x,g.y)));
    pencil=.75-.229*smoothstep(.378,.489,max(g.x,g.y));
 }
 if(nightFall>.001&&kind!=12&&kind!=8&&kind!=3&&kind!=30&&kind!=31&&kind!=16&&kind!=41&&kind!=45&&kind!=49&&kind!=62&&kind!=71&&kind!=73){
    vec3 sky=mix(vec3(.024,.031,.24),vec3(.217,.261,.59),side);
    float lights=(kind==4||kind==1)?smoothstep(.76,.985,c.r)*smoothstep(.061,.653,c.g)*(1.-smoothstep(.35,.84,c.b)):0.;
    vec3 lit=painted*vec3(.71,.536,.662)+sky*.383;
    lit=mix(lit,C*vec3(1.06,1.09,.89)+vec3(.21,.038,.0),lights);
    if(kind==9)lit=mix(vec3(.384,.107,.337),vec3(1.,.614,.389),sat(.37+.38*n.y+.21*light));
    if(kind==25||kind==13)lit=lit*vec3(.51,.53,.88);
    painted=mix(painted,lit,nightFall);
    if(kind==4||kind==1)painted+=vec3(.13,.046,.0)*nightFall*smoothstep(.761,1.,c.r);
    if(kind==30||kind==31)front=1.;
 }
 if(-P.z>344.7&&-P.z<412.&&kind!=12&&kind!=16&&kind!=10&&kind!=41&&kind!=62&&kind!=71&&kind!=45){
   if(kind==5||kind==24){
      float shade0=clamp((P.y-.81)*.218,0.,1.);
      float bright=.72+.216*light+.088*cos(P.x+P.z);
      painted=mix(painted,C*vec3(.767,.992,.831)*bright+vec3(0.,.123,.106),.815);
      painted+=vec3(.388,.161,.037)*smoothstep(9.843,6.21,abs(P.x))*.729*shade0;
   }else if(kind==4||kind==1){
      if(-P.z>383.8&&abs(P.x)<12.23&&P.y<12.78){
         painted=mix(painted,vec3(1.17,1.01,.832)*C,.631);
         float w2=smoothstep(.712,1.,C.r);
         painted+=vec3(.179,.124,.098)*w2*(.614+.388*cos(1.72*P.y));
      }
   }
 }
 if(-P.z>277.6&&-P.z<350.57&&kind!=12&&kind!=30&&kind!=45&&kind!=41&&kind!=16&&kind!=10){
    vec2 m0=vec2(abs(P.x),P.z+331.5);
    float lamp=exp(-length((m0-vec2(2.486,1.13))*.852)*1.26-abs(P.y-4.21)*.876);
    float lightwall=exp(-2.2*abs(m0.x-4.61)-.631*abs(P.y-2.64))*(.521+.412*sin(P.z*1.347+.422));
    float tunnel=smoothstep(1.,-.124,m0.y)*smoothstep(-7.,-5.883,m0.y);
    float mouth=smoothstep(2.56,1.816,m0.x)*smoothstep(4.97,3.911,P.y);
    float toe=exp(-.818*(pow(abs(m0.x-1.75),2.)+pow(abs(P.y-.27),2.)));
    float roofGlow=smoothstep(7.721,10.7,P.y)*smoothstep(3.,1.3,m0.y);
    painted+=vec3(1.,.511,.087)*(1.37*lamp+.39*lightwall+.389*tunnel*mouth+.479*toe*tunnel+.39*roofGlow);
    if(kind==70){
       vec2 vq=vec2(P.x*.183,P.z*1.106);
       float grain0=dry(vq)+dry(3.38*vq)*.741+dry(vq*vec2(1.687,.761))*.71;
       float tracks=pow(.54+.46*cos(m0.y*1.402+.347*grain0),1.414);
       float v0=abs(abs(P.x)-2.47+.182*sin(m0.y+.17*grain0)+.33*grain0);
       float lamp0=exp(-1.18*v0)*(.49+tracks*.68+.61*grain0);
       float crest=.66+.34*sin(.86*P.x+.37*grain0+.634*m0.y);
       float gild=exp(-1.71*abs(P.x-.719*sin(P.z*.31)+.19*grain0))*(.92+.84*grain0);
       vec3 hue=mix(vec3(.041,.072,.273),vec3(.387,.11,.288),.29+.411*crest+.29*grain0);
       painted=mix(painted,hue,.566);
       painted+=vec3(.886,.267,.028)*lamp0+vec3(.34,.179,.126)*gild+grain0*vec3(.163,.137,.119);
       painted+=vec3(.918,.438,.095)*tunnel*(.142+.292*toe+.23*grain0);
    }
 }
 if(kind!=12&&kind!=8&&kind!=9&&kind!=30){
   float wet=abs(front);
   vec2 point=P.xz-hoof.xz;
   float radius=length(point);
   float burst=sat(.82-abs(time-hoof.w)*2.73);
   float ripple=exp(-1.74*abs(radius-max(0.,time-hoof.w)*18.));
   painted+=vec3(.19,.113,.009)*burst*ripple;
   float ad=length((P.xz-rider.xz)*vec2(.91,.611));
   float sh=exp(-1.49*ad*ad/max(.21,rider.w*2.))*sat(1.-abs(P.y-rider.y)*.619);
   painted*=1.-sh*.41;
   pencil*=1.-sh*.463;
   float foggy=smoothstep(59.,100.,D);
   if(kind!=49 && kind!=63)painted*=1.036;
   front+=(.122*(random-.534)+.151*(b.g-.527)+.177*dry(P.xz*vec2(.052,.162)+P.y*.161));
 }
 if(kind!=12&&kind!=9&&kind!=16&&kind!=41&&kind!=3&&kind!=30&&kind!=45&&kind!=49&&kind!=71&&D<49.){
    vec3 direction=normalize(vec3(-.864,1.23,.678));
    float cosine=abs(dot(direction,n));
    vec3 q=(shadeMatrix*vec4(P+.047*n,1.)).xyz*.5+.5;
    vec2 fromCenter=abs(q.xy-.5)*2.;
    float amt=1.-smoothstep(.771,.982,max(fromCenter.x,fromCenter.y));
    if(amt>.0){
       float dim=0.;
       vec2 offset=vec2(.323,.051);
       float noise=coarse.r-.5;
       mat2 spin=mat2(-.773,-.635,.635,-.773);
       for(int i=0;i<10;i++){
           offset=spin*offset;
           vec2 duv=offset*(.47+.116*float(i))*(.00433+.000329*noise);
           float z=texture2D(shadeDepth,q.xy+duv).r;
           float bias=(.047+.144*(1.-cosine))/153.6;
           dim+=smoothstep(-.000019,.000491,q.z-z-bias);
       }
       float ground=smoothstep(1.34,.128,abs(P.y));
       float density=.251+.137*ground+.061*noise;
       float m=dim*.1*amt*density*(1.-.568*nightFall);
       if(kind==62||kind==63)m*=.333;
       if(kind==8||kind==29||kind==5)m*=.61;
       painted*=vec3(1.)-vec3(1.,.742,.391)*m;
       painted+=vec3(.021,.047,.096)*m;
       pencil*=1.-.487*m;
    }
 }
 // Irregular colour footprint left on actual nearby surfaces by each hit.
 // The wet fringe is short-lived. The painted object remains in colour.
 float age=time-hoof.w;
 if(kind!=12&&kind!=9&&kind!=45&&kind!=49&&kind!=41&&kind!=63&&kind!=71&&age>0.&&age<.886&&D<33.){
   vec3 delta=P-hoof.xyz;
   float r=length(delta*vec3(1.,1.074,1.));
   if(r<11.722){
      float turn=atan(delta.z+.251*delta.y,delta.x+.00087);
      vec2 s=vec2(.632*turn+.048*random+.123*hoof.w,.189*r+.081*v);
      float str=dry(s*vec2(4.031,.761))+.663*dry(s*vec2(11.4,1.51))+.37*dry(s*vec2(23.8,2.75));
      float trails=.71*sin(11.*turn+1.711*hoof.w)+.27*sin(23.*turn+1.027*r)+.55*sin(7.*turn+2.471*hoof.w);
      float jag=1.032+.244*trails+.516*str+.08*grain;
      float size=(1.-exp(-6.776*age))*7.814;
      float border=size*jag-r;
      float pulse=smoothstep(-.12,.21,border)*smoothstep(.854,.312,age)*smoothstep(.0,.036,age);
      float rim=exp(-abs(border)*5.44)*smoothstep(.418,.051,age);
      vec3 pigment=mix(impactRed,impactBlue,smoothstep(-.37,.32,trails+.71*str));
      pigment=mix(pigment,impactGold,smoothstep(.36,.948,str+.32*trails+.38*random));
      pigment+=vec3(.374,.273,.23)*str+.16*grain;
      float gain=kind==70||kind==73?.798:kind==8?.563:.398;
      float mask=sat(.617+.381*trails+.411*str);
      painted=mix(painted,pigment,gain*mask*pulse);
      painted+=vec3(.364,.232,.091)*rim;
      painted+=vec3(.35,.233,.073)*smoothstep(1.19,.05,r)*smoothstep(.214,.0,age);
      front=max(front,.29*pulse*smoothstep(-.472,-.103,dt)-.102);
   }
 }
 // The crest sends pigment into the receding valley as the lens clears it.
 if(time>10.603&&time<15.254&&kind!=12&&kind!=9&&P.z< -117.24&&P.z> -254.7){
    vec3 delta=P-vec3(-10.7,20.46,-142.53);
    float spin=atan(delta.z+.133*delta.y,delta.x+.001);
    float rad=length(delta*vec3(1.,.85,.827));
    float feather=.782*sin(11.*spin+.126*rad)+.449*sin(17.*spin-.166*rad)+.24*dry(delta.xz*.483);
    float age=time-10.813-.0129*rad+.067*feather+.056*wander;
    if(age>-.12 && age>front){
       float crown=exp(-23.5*abs(age))*(1.-smoothstep(10.98,11.817,time));
       painted+=vec3(.362,.167,.038)*crown;
       front=max(front,age);
    }
 }
 // Wake the brickwork from below and leave the newly lit apertures warm.
 if(time>9.208&&time<12.21&&kind!=12&&abs(P.z+142.53)<4.29&&length(P.xz-vec2(-10.7,-142.53))<4.166&&P.y>2.615){
    float a=time-9.325-.088*(P.y-4.52);
    float stripe=exp(-18.*abs(a));
    front=max(front,a+.017);
    float lamp=smoothstep(.12,.37,a)*(1.-smoothstep(1.264,2.011,a))*(1.-smoothstep(.173,.31,value(C)));
    painted+=stripe*vec3(.954,.59,.162)+lamp*vec3(.947,.373,.018)*.792;
    painted+=vec3(.212,.187,.058)*exp(-3.283*abs(a));
 }
 if(kind==74 || kind==75){
    vec3 view=reflect(R,n);
    float tight=pow(max(.0,dot(view,normalize(vec3(-.64,.66,.43)))),19.);
    float line=pow(sat(1.-abs(view.y-.32)),7.);
    float wear=dry(m*3.682)+.37*dry(m*14.74)+.286*(b.a-.5);
    float path=.34+.447*n.y+.286*n.z+.176*cos(7.314*view.x+4.171*view.z);
    float fire=exp(-6.39*abs(time-13.322));
    float glint=pow(1.-sat(dot(n,-R)),3.);
    vec3 bronze=C*(.487+.898*sat(path))*(1.+.317*wear);
    vec3 patina=vec3(.071,.279,.217)*(.833+.343*view.y);
    if(kind==74)bronze=mix(bronze,patina,(1.-smoothstep(-.37,-.067,wear))*.546);
    else bronze+=vec3(.291,.119,.012);
    painted=bronze+vec3(1.,.708,.27)*(line*.452+1.23*tight+.348*glint+.247*fire);
    painted+=vec3(.081,.214,.173)*smoothstep(.119,.689,view.y);
    textureStrength=.134;
 }
 if(kind==76){
    painted=C*(.851+.426*light)+vec3(.294,.066,.016)*pow(abs(dot(R,n)),7.);
    textureStrength=.119;
 }
 if(J.z< -1.)front=1.;
 if(colorCycle>.0&&kind!=12&&kind!=9)front=max(front,colorCycle-.8*wander);
 if(pass>.5&&pass<1.5)front=-1.;
 if(pass>1.5&&pass<2.5)front=1.;
 float wet=1.-smoothstep(.014,.087,abs(front));
 float amt=smoothstep(-.059,.066,front);
 painted+=textureStrength*((b.g-.53)*.63+(coarse.g-.5)*.74+(b.r-.5)*.21+grain*.19);
 painted=mix(painted,vec3(1.,.69,.18),wet*.69);
 painted+=wet*vec3(.18,.12,.01);
 pencil=clamp(pencil,.136,.996);
 float air=min(.963,fade*.984*humidity*fog); if(kind==13)air=min(air,.65);
 painted=mix(vec3(value(painted)),painted,1.055);
 // The pool carries just one flame into the moonlit lane. Light first
 // splits across the nearest cord and accelerates toward the arch.
 if(time>18.24&&time<24.655&&-P.z>278.931&&-P.z<338.65&&kind!=12&&kind!=30&&kind!=76&&kind!=75&&kind!=16&&kind!=10&&kind!=8){
   float s=-P.z;
   float xg=abs(P.x);
   float cord=clamp(floor((s-296.757)/4.41+.5),-4.,6.);
   float forwards=max(cord,0.);
   float fireAt=21.253+.382*forwards-.0202*forwards*forwards+.084*max(-cord,0.);
   float across=min(4.7,xg)*(.078-.007*forwards);
   float high=smoothstep(4.53,5.77,P.y);
   float reel=fireAt+across;
   float street=21.551+.062*max(.0,s-296.757)+.037*max(.0,296.757-s)+.023*xg;
   float moment=mix(street,reel,high);
   if(s>326.37)moment=23.216+.096*(1.-smoothstep(.0,2.46,xg))+.026*max(.0,s-330.82);
   float age=time-moment;
   float shine=smoothstep(-.014,.114,age);
   float flare=exp(-17.8*abs(age-.085));
   if(kind!=41&&kind!=45){
      shine=smoothstep(-.192,.229,age);
      flare*=.423;
   }
   float grain=coarse.g+b.g-.997;
   vec3 col=clamp(painted,0.,1.);
   float k=value(col);
   vec3 blue=vec3(.029,.08,.216)+k*vec3(.202,.391,.53)+grain*vec3(.094,.142,.174);
   blue+=vec3(.0,.064,.073)*max(.0,n.y);
   vec3 shade=mix(blue,col*vec3(.372,.196,.419),.332);
   if(kind==41){
      shade=vec3(.182,.044,.167)+col*vec3(.19,.19,.21)+.074*grain;
      shade+=vec3(.041,.148,.219)*pow(1.-abs(dot(n,R)),3.);
      painted+=vec3(.214,.077,.013)*(1.-abs(dot(n,R)));
   }
   if(kind==45)shade=mix(blue,vec3(.986,.614,.278),.31);
   if(kind==70){
      float gn=dry(P.xz*vec2(.31,1.731))+.61*dry(P.xz*vec2(1.03,4.412));
      float wake=abs(P.x-lightSeed.x+.35*gn+.137*sin(7.174*P.z));
      float track=max(.0,.683+.627*gn+.121*cos(.614*P.z));
      float gleam=exp(-1.624*wake-.219*abs(P.z-lightSeed.z))*track;
      shade+=vec3(1.,.382,.052)*gleam*1.41;
      shade+=vec3(.058,.186,.326)*track*exp(-1.31*abs(xg-2.776+.62*gn));
   }else{
      float gleam=exp(-1.479*length(P-lightSeed));
      shade+=vec3(.991,.517,.137)*gleam;
   }
   float sunset=smoothstep(18.48,19.31,time)*(1.-smoothstep(23.67,24.63,time));
   painted=mix(painted,shade,sunset*(1.-shine));
   painted+=vec3(1.,.594,.183)*flare*(kind==41?.913:.521);
   amt=max(amt,sunset);
   air*=1.-.56*sunset*(1.-shine);
 }
 // Highlights creep up the columns and break across the lintel at the last leap.
 if(kind==62&&time>25.96&&time<27.96&&P.y>1.94){
    float phase=time-26.396-.0293*P.y-.013*abs(P.x);
    float rim=exp(-12.14*abs(phase));
    painted+=vec3(.352,.184,.023)*rim*(1.-smoothstep(.398,.831,value(painted)));
 }
${tintFront}
 vec3 x=mix(vec3(pencil),clamp(painted,0.,1.),amt);
 x=mix(x,mix(mix(paper,skyBase,.46*amt),vec3(.39,.31,.548),nightFall),air*(1.-.23*nightFall));
 gl_FragColor=vec4(x,amt);
}
`
export function palette(rend){
 const u={shadeDepth:{value:null},shadeMatrix:{value:new T.Matrix4()},impactRed:{value:V()},impactBlue:{value:V()},impactGold:{value:V()},pond0:{value:null},pond1:{value:null},pond2:{value:null},
    clipY:{value:0},mirror:{value:0},mirror0:{value:new T.Matrix4()},mirror1:{value:new T.Matrix4()},mirror2:{value:new T.Matrix4()},rider:{value:new T.Vector4()},lightSeed:{value:V()},hoof:{value:new T.Vector4()},archArt:{value:null},hallArt:{value:null},writing:{value:null},paperWeight:{value:0},marks:{value:surfaces(rend)},time:{value:0},pass:{value:0},episode:{value:0},sun:{value:V(-.37,.37,-1.)},skyBirth:{value:10},skyBase:{value:V(1,.82,.52)},skyZenith:{value:V(.009,.32,.8)},humidity:{value:1},nightFall:{value:0},skyPhase:{value:0},colorCycle:{value:0},centers:{value:Array.from({length:4},()=>new T.Vector4())}}
 let mat=new T.ShaderMaterial({uniforms:u,vertexShader:VS,fragmentShader:source,side:T.DoubleSide})
 mat.forceSinglePass=true
 return {mat,u}
}
