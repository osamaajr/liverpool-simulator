import {campusArt} from './campus-art.js';
import {rear,deck,flights,datum,landing,rise,steps,going,ramp,rampHeight,planters,court} from './dif-plan.js';
import {line} from './exterior.js';

// The rear landing sits between the Brodie service court and the walk
// from the Whelan garden. Both stairways descend to the same pavement.
export function difTerrace(T,m,paving){
  const {box,solid,local,rod,obstacle,finish,profile}=m;
  const {fill,edge,mark,strip,flags,setts,tar}=paving;
  const pale=0xe0d9c8,stone=0xbcb8ae,copper=0xa65e3b,steel=0xb4b9bb,dark=0x41413e;
  fill(court,tar,.034,0xccc9c4);
  const walk=[[-96.5,-70.7],[-63.66,-67.5],[-63.51,-69.97],[-52.81,-69.05],
    [-53.1,-66.1],[-55.84,-65.91],[-55.34,-58.12],[-73.76,-56.37],[-77.57,-57.34],
    [-94.21,-58.83],[-94.91,-62.95],[-96.92,-64.07]];
  fill(walk,flags,datum,0xe4e1d9);
  strip([-97.28,-65.96],[-95.3,-69.91],.38,setts,.052);
  strip([-78.17,-58.07],[-57.1,-60.14],.211,setts,.055);
  edge([[-75.92,-57.44],[-75.72,-54.7],[-75.97,-45.63]],.165,.063);
  // Hatching is clear of the low-level escape route round the end of the lab.
  for(let j=0;j<=8;j++){
    const x=-103.53+j*.827;
    mark([x,-67.33+(x+103.53)*.084],[x+1.19,-69.78+(x+103.53)*.084],.071,0xd5b14e,.048);
  }
  m.orient(rear);
  const [left,,right,depth]=deck;
  function platform(x,z,w,d,y){
    box(x+w*.5,y/2-.031,z+d*.5,w,y+.027,d,stone);
    box(x+w*.5,y-.026,z+d*.5,w,.022,d,0x9c9185);
    const n=Math.ceil(w/.626),k=Math.ceil(d/.419);
    for(let i=0;i<n;i++)for(let j=0;j<k;j++)
      box(x+w*(i+.5)/n,y-.009,z+d*(j+.5)/k,w/n-.008,.018,d/k-.008,(i+2*j)%5?pale:0xc6bcaf);
  }
  platform(left,.016,right-left,depth-.016,landing);
  // Slender warm-coloured balusters, concrete cheeks and stainless grips.
  function guard(x,z,X,Z,h,H=h,kerb=true){
    const f=line([x,z],[X,Z]),w=f.len,n=Math.ceil(w/.134);
    local(x,z,f.angle,()=>{
      if(kerb)profile([[0,-.05],[w,-.05],[w,H+.08],[0,h+.08]],-.082,.164,stone);
      rod(0,h+.079,0,w,H+.079,0,.045,copper);
      rod(0,h+1.073,0,w,H+1.073,0,.04,copper);
      rod(0,h+.932,.078,w,H+.932,.078,.032,steel);
      for(let i=0;i<=n;i++){
        const a=w*i/n,b=h+(H-h)*i/n;
        box(a,b+.572,0,i===0||i===n?.058:.026,1.012,.042,copper);
        if(i%8===0)rod(a,b+.9,0,a,b+.932,.078,.018,steel);
      }
      obstacle(w/2,0,w,.118,Math.max(h,H)+1.13,-.09);
    });
  }
  guard(left,2.47,left,depth,landing);
  guard(left,depth,flights[1].x,depth,landing);
  guard(right,.1,right,depth,landing);
  guard(1.11,depth,1.11,ramp.mid,landing);
  const len=going*steps;
  for(const f of flights){
    local(f.x,f.z,f.side?-Math.PI/2:0,()=>{
      // Positive z goes downhill. Contrast bands wrap over the nosings.
      for(let i=0;i<steps;i++){
        const h=landing-i*rise,z=i*going;
        box(f.width/2,h/2-.027,z+going/2,f.width,h+.054,going,stone);
        box(f.width/2,h-.012,z+.126,f.width,.024,.25,pale);
        box(f.width/2,h-.012,z+going-.022,f.width,.033,.047,0x59534c);
        box(f.width/2,h-.037,z+going+.005,f.width,.061,.014,0x655d53);
      }
      for(const z of [-.34,len+.32]){
        const h=z<0?landing:datum;
        box(f.width/2,h+.005,z,f.width,.009,.584,0xb6ac9b);
        for(let i=0;i<9;i++)box(f.width/2,h+.014,z+(i-4)*.065,f.width-.066,.017,.022,0xd8cfbe);
      }
      // A separate level apron below the tactile strip meets the court.
      for(let j=0;j<3;j++)for(let k=0;k<4;k++)
        box((k+.5)*f.width/4,datum-.003,len+.18+j*.36,f.width/4-.008,.018,.351,pale);
      // The outer cheek carries its own raised balustrade. The inside
      // rail of the west stair returns into the brickwork.
      if(f.side)guard(f.width,.005,f.width,len,landing,datum);
      else guard(.012,0,.012,len,landing,datum);
      for(const x of (f.side?[.085,f.width-.085]:[.085,f.width/2,f.width-.085])){
        rod(x,landing+.959,.045,x,datum+.987,len,.035,steel);
        for(const [v,h] of [[.045,landing],[len,datum+.028]]){
          if(f.side&&x<1)rod(-.21,h+.867,v,x,h+.951,v,.028,steel);
          else rod(x,h,v,x,h+.951,v,.029,steel);
        }
        obstacle(x,len/2,.071,len,landing+.996);
      }
    });
  }
  const {left:a,right:b,turn,top,mid,end}=ramp;
  const half=rampHeight(turn,top);
  platform(1.18,top,a-1.18,mid-top,landing);
  platform(b,top,turn-b,end-top,half);
  // The deck and the walking solver use the same station interpolation.
  for(const z of [top,mid]){
    const h=rampHeight(a,z),H=rampHeight(b,z);
    profile([[a,-.017],[b,-.017],[b,H],[a,h]],z,mid-top,pale);
    for(let i=1;i<=9;i++){
      const x=a+(b-a)*i/10;
      box(x,rampHeight(x,z)+.001,z+(mid-top)/2,.01,.006,mid-top-.01,0x9d9589);
    }
  }
  guard(a,top,b,top,landing,half);guard(b,top,turn,top,half);
  guard(turn,top,turn,end,half);
  guard(turn,end,b,end,half);guard(b,end,a,end,half,datum);
  guard(1.14,mid,a,mid,landing);guard(a,mid,b,mid,landing,half);
  // Low rail along the upper landing beside the lower run of the ramp.
  guard(1.19,mid,1.19,end,datum);
  const foliage=campusArt(T).shrub,leaf=new T.IcosahedronGeometry(1,0);
  for(const [x,z,X,Z] of planters){
    const w=X-x,d=Z-z,u=x+w/2,v=z+d/2;
    box(u,.146,v,w,.258,d,0x8e5e48);
    box(u,.263,v,w+.042,.056,d+.042,stone);
    box(u,.277,v,w-.224,.042,d-.224,0x534338);
    obstacle(u,v,w,d,.59);
    const count=Math.ceil(w*d*7.4);
    for(let j=0;j<count;j++){
      const r=.74+.24*Math.sin(j*1.17);
      solid(leaf,u+(w-.351)*(.5-(j*.618)%1),.398+.069*Math.cos(j),v+(d-.371)*(.5-(j*.7343)%1),
        .44*r,.35*r,.437*r,[0x889453,0x637b3e,0x7c9261,0x566a3c][j%4],foliage);
    }
  }
  for(const [x,z] of [[-8.09,2.36],[-1.37,8.6],[.67,8.78],[9.21,7.1]]){
    box(x,.055,z,.387,.016,.334,dark);
    for(let i=-2;i<=2;i++)box(x,.071,z+.059*i,.367,.017,.018,0x828381);
  }
  m.matrix.identity();
  finish('DIF · rear steps, planting and return ramp',146);
}
