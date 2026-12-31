// The ground is one continuous stroke receiver. Each landing has a
// time-of-flight field and a separate rough maximum extent. Never split the
// tiles into on/off blocks at a fixed depth.
const stain=`
float splash(vec2 d, float moment, float rad, float distort, float seed){
 float V=time-moment;
 if(V<-.03)return -2.;
 float angle=atan(d.y,d.x+.00003);
 float R=length(d);
 vec2 v=vec2(angle*2.069+.097*seed,R*.072);
 float fr=dry(v)+.477*dry(v*vec2(3.712,1.243))+.379*dry(v*vec2(11.83,3.192));
 float fire=sin(9.*angle+seed)+.63*sin(17.*angle+.144*R)+.497*sin(5.*angle-4.*seed);
 float travel=max(.13,1.+distort*(.091*fire+.413*fr+.074*dry(d*.954)));
 float radius=rad*travel;
 float front=(1.-exp(-6.75*max(V,0.)))*radius-R;
 vec2 tear=vec2(d.x*1.26,d.y*.32);
 float burn=front+.151*dry(2.*tear)+.17*dry(tear*4.01);
 return min(V*2.2,burn*(V>.578?.783:.181));
}
`
const ground=`
 if(J.z>1.02 && kind!=70 && kind!=12){
    float edgeNoise=.068*wander+.052*(b.g-.5)+.041*dry(P.xz*.174+P.y*.041);
    front=1.41*(dt+edgeNoise);
    if(P.z<13.631 && P.z>10.7 && P.y>.26 && J.z>=7.12){
       vec2 delta=vec2(P.x,P.y-3.046);
       float span=length(delta);
       float arc=abs(atan(delta.x,-delta.y));
       float fromStep=7.279+.088*arc+.031*abs(span-3.46);
       front=(time-fromStep+.38*edgeNoise)*1.73;
       float edge=1.-smoothstep(.019,.145,abs(front-.071));
       painted+=edge*vec3(.79,.298,.032);
    }
 }
 if(P.y<.139&&P.z>11.1&&J.z>1.){
    float a=splash(P.xz-vec2(-.59,45.416),3.272,6.37,1.39,2.38);
    float q=splash((P.xz-vec2(2.69,34.92))*vec2(1.15,.812),4.781,13.25,1.04,9.758);
    q=max(q,splash((P.xz-vec2(3.469,42.544))*vec2(1.11,1.01),3.781,6.82,1.18,4.455));
    q=max(q,splash((P.xz-vec2(-3.264,39.462))*vec2(.97,.92),4.281,7.32,1.01,6.368));
    float l=splash(P.xz-vec2(-.656,15.059),7.268,11.692,1.017,61.61);
    float k=max(max(a,q),l);
    float across=(time-4.928)-.067*abs(P.z-35.31)+.121*wander;
    if(P.z>41.67)k=max(k,(time-3.513)-.033*abs(P.z-45.)-.042*abs(P.x)+.085*wander);
    k=max(k,(time-7.373)*1.7-.036*abs(P.z-15.1)-.031*abs(P.x)+.027*wander);
    k=max(k,min(.882*across, .192*(P.z-25.11)+.374*dry(P.xz*.439)+.68*wander));
    front=k;
    if(kind==70){
      vec2 q=P.xz;
      float hue=dry(q*vec2(.125,.151))+.58*dry(q*vec2(.479,.98));
      float m0=.14*sin(q.x*.97+q.y*.611)+.269*hue;
      vec3 warm=C*(.85+max(0.,light)*.312)+.151*hue;
      float band=sin(.75*P.x+.41*hue)+.43*sin(.825*P.z);
      painted=mix(painted,warm,.27+.179*band);
      float reflection=exp(-.984*abs(abs(q.x)-4.471+1.21*hue));
      painted+=reflection*(.59+.366*sin(P.z*3.41+1.48*hue))*vec3(.917,.332,.063);
      painted+=.084*hue;
      float rag=1.-smoothstep(.018,.146,abs(front));
      painted+=vec3(.467,.248,.062)*rag;
    }
 }
`
export function brushed(source){
 return source.replace('void main(){',stain+'\nvoid main(){').replace('if(J.z< -1.)front=1.;',ground+'\n if(J.z< -1.)front=1.;')
}
// Rays through the hole see the graphite sky of the original street. This
// transition follows actual camera parallax rather than a circular wipe.
export function daylight(source){
 return source.replace('if(episode>1.5)front=1.;',`
    if(episode>1.5)front=1.;
    // The last drum's rising red brushwork carries the warm held note
    // into the indigo sky. It curls around the lamp-like disc, never
    // across the centre of the moon gate.
    if(time > -5.17 && time < -1.07){
        float a=time+5.219;
        vec2 v=g-vec2(atan(dir.x,-dir.z),asin(dir.y));
        float span=length(v),twist=1.98*exp(-2.2*span)+.083*sin(9.77*span+.42*time);
        vec2 stroke=rot(twist)*v;
        float rag=dry(stroke*2.013)+.42*dry(stroke*4.651)+.079*dry(stroke*9.82);
        vec2 coord=vec2(atan(stroke.x+.0001,stroke.y)/6.28318531,span+.057*rag);
        float bristle=dry(coord*vec2(2.,3.62))+.549*dry(coord*vec2(6.,9.27))+.356*dry(coord*vec2(13.,12.21));
        float ridge=.165*cos(18.85*coord.x+7.61*span+rag*1.7)+.177*sin(31.416*coord.x+1.33);
        float plume=1.03*cos(9.27*stroke.x+2.711*stroke.y+.71*rag);
        float whirl=18.849556*coord.x+20.291*span+1.34*plume+1.79*rag-.327*time;
        float fillet=.317*sin(whirl)+.211*cos(1.786*whirl-8.53256565*coord.x+1.691*stroke.x-2.87*span)
                +.196*cos(17.794*stroke.y+5.92*stroke.x+2.71*rag)+.429*ridge+.398*bristle;
        float breadth=span+.279*ridge+.119*rag+.054*bristle;
        float strokeEdge=.919*(a-.198)-.468*breadth-.121*ridge;
        float show=smoothstep(-.133,.086,strokeEdge)*(1.-smoothstep(-2.08,-1.11,time));
        vec3 blue=mix(vec3(.025,.064,.425),vec3(.031,.46,.891),clamp(.48+.491*rag+.641*fillet,0.,1.));
        vec3 sunrise=mix(vec3(.987,.046,.153),vec3(1.,.633,.045),smoothstep(.143,.526,fillet+.063*rag));
        sunrise+=vec3(.21,.28,.106)*smoothstep(.359,.493,fillet+.211*bristle);
        vec3 velvet=mix(blue,sunrise,smoothstep(-.101,.194,fillet-.294*span+.105+.092*str));
        velvet+=.204*bristle+.119*rag;
        velvet=mix(velvet,vec3(.996,.751,.207),.887*exp(-4.74*span));
        velvet+=vec3(.442,.346,.121)*exp(-49.*abs(.152+.018*rag-span));
        velvet+=vec3(.983,.492,.191)*exp(-24.*abs(strokeEdge-.037));
        velvet=mix(velvet,vec3(1.,.979,.701)+vec3(.08,.093,.176)*bristle,smoothstep(.088,.078,h+.008*rag));
        painted=mix(painted,velvet,show);
    }
    if(time<-.61 && R.z<-.001){
        float t=(12.629-cameraPosition.z)/R.z;
        vec3 d=cameraPosition+R*t;
        if(t<=0.||length(vec2(d.x,d.y-3.046))<3.30)front=-1.;
    }
 `)
}
