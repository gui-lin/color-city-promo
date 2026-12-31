// Secondary pigments. Only actual surfaces ahead of the traveller can be
// drawing paper. No cut or screen-space colour wipe is used between shots.
export const tintFront=`
 if(time>7.88&&time<27.32&&kind<74&&kind!=12&&kind!=9&&kind!=16&&kind!=30&&kind!=41&&kind!=45&&kind!=71&&kind!=49){
   float s=-P.z;
   float rangeMask=0.;
   float baseline=.18;
   float issue=40.;
   float seconds=.028;
   float farStop=1.14;
   float rise=.063;
   vec3 off=vec3(.0);
   vec3 swatchA=vec3(.83,.022,.041),swatchB=vec3(1.,.702,.018);
   float mottle=.53*dry(P.xz*.147+P.y*.07)+.247*dry(P.xz*.47-P.y*.362)+.251*(random-.5);
   float at=s+6.4*mottle;
   float span=abs(P.x)+.24*abs(P.y);
   // Red silk moves in front of a half-finished mountain pass. The chime
   // stays golden, and the colour runs along the road after the strike.
   if(s>154.2&&s<222.8&&time<14.99){
      float side=1.-smoothstep(13.,28.,span);
      rangeMask=side*smoothstep(162.15,171.07,at)*(1.-smoothstep(199.6,218.9,at));
      off=(P-vec3(-.492,4.296,-170.37))*vec3(1.23,1.08,.667);
      baseline=.088+.073*smoothstep(1.,7.,P.y);
      if(C.r>.61&&C.g<.25&&C.b<.19&&P.y>2.34)baseline=.431;
      issue=13.273;seconds=.033;farStop=1.147;
      swatchB=vec3(.027,.749,.78);
   }
   // The wake starts in deep blue water. The banks and trees catch the
   // expanding paint, while a distinct unpainted cascade waits upriver.
   if(s>209.3&&s<267.82&&time<18.988){
      rangeMask=smoothstep(217.5,232.48,at)*(1.-smoothstep(254.16,265.71,at));
      rangeMask*=1.-smoothstep(17.,29.,span);
      off=(P-vec3(.313,.05,-236.789))*vec3(1.,1.03,.854);
      baseline=kind==8?.494:.09;
      issue=17.003;seconds=.04;farStop=1.19;
      swatchA=vec3(.009,.732,.995);swatchB=vec3(1.,.153,.046);
   }
   if(s>251.67&&s<279.1&&time<20.64){
      float high=smoothstep(-.13,2.41,P.y);
      float extent=smoothstep(256.04,272.41,at)*(1.-smoothstep(278.53,279.1,s));
      float amount=extent*(1.-smoothstep(14.6,28.7,span));
      if(amount>rangeMask){
         rangeMask=amount;
         off=(P-vec3(.31,1.886,-275.60))*vec3(1.,.876,1.04);
         issue=19.372;seconds=.033;farStop=.832;
         baseline=kind==8?.76:kind==29?.259:.15+.087*(1.-high);
         swatchA=vec3(.012,.702,1.);swatchB=vec3(.202,.963,.808);
      }
   }
   // Framed by the saturated lantern passage, the final facade and gardens
   // hold back their pigments until the qilin touches down on the axis.
   if(s>337.8&&s<420.3&&time<27.211){
      rangeMask=smoothstep(343.71,365.74,at)*(1.-smoothstep(398.,419.7,at));
      rangeMask*=1.-smoothstep(24.7,46.,span);
      off=(P-vec3(.507,.094,-370.73))*vec3(1.06,1.2,.781);
      issue=26.261;seconds=.0217;farStop=.657;
      baseline=kind==62?.112:kind==70?.266:.118;
      rise=.059;
      swatchA=vec3(.013,.559,.939);swatchB=vec3(.992,.135,.049);
   }
   if(rangeMask>.0001){
      float dist=length(off);
      float spin=atan(off.z+.498*off.y+.123*sin(1.62*off.x),off.x+.001);
      float flare=.418*sin(9.*spin-.127*dist)+.238*sin(19.*spin+.231*dist)+.162*cos(29.*spin+.514*dist);
      float scatter=1.+.38*flare+.61*mottle;
      float arrival=dist*seconds*clamp(scatter,.476,1.574);
      float age=time-issue-min(farStop,arrival);
      float beam=smoothstep(-.038,rise,age);
      float edge=(1.-smoothstep(.004,.043,abs(age)))*smoothstep(-.011,.092,time-issue);
      float wet=smoothstep(-.008,.091,age)*(1.-smoothstep(.096,.29,age));
      float streak=clamp(.497+.61*flare+.99*mottle,0.,1.);
      vec3 dye=mix(swatchA,swatchB,streak);
      dye=mix(dye,vec3(1.,.614,.038),smoothstep(.31,.773,flare+.34*mottle));
      float ink=clamp(baseline+.29*mottle,.007,.85);
      float level=mix(ink,1.,beam);
      amt=mix(amt,min(amt,level),rangeMask);
      painted=mix(painted,dye,.354*wet*rangeMask*(.731+flare*.417));
      painted+=vec3(.55,.396,.093)*rangeMask*edge;
      pencil=clamp(pencil+.048*(1.-beam)*rangeMask,.153,.989);
   }
 }
`
