import {V,P,dice,TAU,sin,cos,smooth,mix,PI} from './math.js'
import {thread,path,flash,flurry,sparks} from './flow.js'

// The centre of each suspended lantern, including the sag of the cord.
const chain=(n,x)=>{
  const j=6-n
  const u=.5+x/9.742
  const r=j%3===0?.356:.274
  const high=7.734+.438*sin(j*5.86)-(.76+r)*sin(u*PI)
  return P(x,high-r-.184,296.757+n*4.41+.574*(u-.5))
}
const when=n=>21.253+.382*n-.0202*n*n
const across=n=>.078-.007*n
function alight(world){
   const bloom=[],r=dice(520213)
   for(let n=0;n<=6;n++){
      const start=when(n),j=6-n,dx=9.742/13
      for(let m=-6;m<=6;m++){
         const p=chain(n,m*dx)
         const t=start+Math.abs(m*dx)*across(n)
         const big=j%2||!(m%2)
         const size=big?1.997:.746
         p.z+=.393
         bloom.push([t-.024,.53,p,V(),0,size,0xff9117,1])
         if(big)bloom.push([t-.011,.283,p,V(),0,.649,0xffde76,1])
         for(let k=0;k<(big?26:6);k++){
           let v=TAU*r(),q=.685+r()*1.53
           let a=V(cos(v)*q,sin(v)*q-.274,1.13*(r()-.44))
           bloom.push([t+.076*r(),.34+.514*r(),p,a,2.326,.056+.157*r()**2,k%3?0xffc024:0xfff3a4])
         }
      }
      // Two small fire fronts travel outwards along the same curved cord.
      for(let d of [-1,1]){
        const end=start+across(n)*4.617
        const stream=t=>chain(n,d*(t-start)/across(n)).add(V(0,.087+.069*cos(9*t),.26))
        thread(world,stream,start,end,{life:.225,count:86,width:.047,style:1,tone:0xffb928,freedom:.32})
        flurry(world,stream,start,end,{radius:.116,amount:81,size:.127,rate:2.137,life:.502,glow:.449,seed:1327+n*466+d})
      }
   }
   // The lights reflect in the wet paving under each row.
   for(let side of [-1,1]){
     for(let j=0;j<30;j++){
       let s=296.64+j*.973
       let y=.064+.038*r()
       let p=P(side*(3.994+.251*r()),y,s)
       let t=21.69+.062*(s-296.757)+.021*r()
       bloom.push([t,.91,p,V(0,.265,0),.11,.398+.66*r(),0xff7c03,1])
     }
   }
   sparks(world,bloom)
}

function embrace(world){
   // Each gate lamp traces the voussoirs of its own half of the arch.
   // The falling embers gather inside the vault, leaving the sightline clear.
   const r=dice(432312),curtain=[]
   for(let sign of [-1,1]){
      const nodes=[[23.18,2.49*sign,4.365,329.743],[23.328,2.076*sign,3.963,329.844],
         [23.513,1.732*sign,2.622,330.381]]
      for(let j=0;j<=19;j++){
         let u=j/19,a=u*1.562
         nodes.push([23.545+.429*u,sign*1.683*cos(a),2.529+1.688*sin(a),330.928+.222*u])
      }
      const cord=path(nodes)
      flash(world,cord(23.21),23.209,1.052,763+sign,101)
      thread(world,cord,23.206,23.974,{life:.603,width:t=>.037+.056*smooth(23.37,23.917,t),style:1,tone:0xffac0c,count:170,freedom:.064})
      thread(world,cord,23.265,23.973,{life:.776,width:.025,style:1,tone:0xfdeb97,count:143,side:.097*sign,freedom:.049})
      flurry(world,cord,23.185,23.977,{amount:531,rate:1.491,radius:.121,life:.542,size:.137,glow:.591,seed:8535+sign})
      for(let j=0;j<429;j++){
         let t=23.504+.479*r(),p=cord(t)
         let v=V(-sign*(.29+1.18*r()),r()*.783-1.126,r()*1.866-1.311)
         curtain.push([t,.246+.547*r(),p,v,3.173,.044+.191*r()**2,j%2?0xff9117:0xfff090])
      }
      const spark=path([[23.607,sign*1.78,2.26,331.141],[23.818,sign*1.45,1.237,331.119],
          [23.961,sign*.775-.379,1.644,331.816],[24.109,sign*.194-.022,2.114,333.394]])
      flurry(world,spark,23.607,24.106,{amount:511,rate:1.793,radius:.191,life:.387,size:.168,glow:.457,seed:6457+sign})
   }
   sparks(world,curtain)
   flash(world,P(0,4.176,330.9),23.936,.764,1847,219)
   flash(world,P(-.422,2.113,331.923),23.965,1.025,629)
   const flying=path([[23.954,-.54,2.194,331.561],[24.163,.138,2.065,334.167],[24.465,-.077,1.067,337.859]])
   flurry(world,flying,23.938,24.44,{radius:.396,amount:663,life:.418,rate:1.674,size:.121,glow:.0,seed:8178})
}
export function vigil(world,[a,b]){
   if(a<24.401&&b>21.102)alight(world)
   if(a<25.381&&b>23.106)embrace(world)
}
