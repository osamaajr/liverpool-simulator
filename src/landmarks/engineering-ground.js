import {campusArt} from './campus-art.js';
import {doverSurfaces} from './dover-surfaces.js';
import {yard,approach} from './engineering-plan.js';
import {line} from './exterior.js';
import {rng} from '../geom.js';

export function engineeringGroundworks(T,buildings,m,materials){
  const {fill,strip,edge,mark,tar,flags,pavers,setts,stone}=doverSurfaces(T,m,materials,buildings.heightAt);
  const {box,post,rod,obstacle,solid,finish,local}=m;
  const yellow=0xd7b450,white=0xdfdbca,ink=0x272b2e,steel=0x585c5f,silver=0x9c9fa2;
  const rand=rng(1931);
  // The former map roadway was a narrow stripe between two grass verges.
  // Continue the carriageway around the lecture theatre into the service court.
  fill(approach,tar,.028);
  fill(yard,tar,.029);
  fill([[-108,-70.9],[-62,-67.09],[-48,-69.9],[-51.6,-55.2],[-97.64,-55.48],[-107.82,-67.8]],tar,.032);
  const kerb=[[-39.67,-17.99],[-56,-16.78],[-60.34,-15.87],[-67.47,-16.74],[-71.9,-20.06],
    [-74.47,-24.49],[-75.31,-30.04],[-74.12,-34.56],[-74.42,-39.18],[-72.65,-40.77],[-74,-56.6]];
  fill([...kerb,[-61,-56],[-54,-34],[-39.8,-25.05]],flags,.042,0xb4b0aa);
  edge(kerb,.18,.066);
  const moat=[[-40.85,-21.09],[-55.56,-19.96],[-60.41,-18.24],[-66.35,-18.99],
    [-70.27,-21.84],[-73.13,-25.31],[-73.89,-30.37],[-72.71,-34.12],[-73.09,-38.54]];
  fill([...moat,[-52,-35],[-39.9,-25.6]],setts,.048,0x756b64);
  const verge=[[-112,-13.12],[-79.47,-10.28],[-77.89,-10.32],[-77.04,-20.21],[-75.98,-24.11],
    [-75.88,-33],[-75.18,-42.94],[-76.86,-45.59],[-95,-47.08]];
  fill([...verge,[-104,-48.27],[-112.61,-14.9]],flags,.043,0xb3b3b2);
  edge(verge,.168,.061);
  fill([[-42.42,-4.04],[-42.57,-11.3],[-42.2,-17.87],[-35.25,-18.39],[-35,-4.19]],pavers,.047,0xe1dbd3);
  for(const x of [-42.45,-35.39])strip([x,-4.43],[x-.27,-17.86],.27,setts,.054);
  fill([[-42.36,-17.5],[-42.46,-24.73],[-34,-25.21],[-34.21,-17.83]],flags,.052);
  // Stone approach through the vaulted passage, into the garden.
  fill([[-41.49,-21.46],[-34.29,-21.94],[-35.77,-36.45],[-42.48,-36.18]],flags,.061,0xb8afa5);
  const walk=[[-39.57,-21.27],[-41.12,-39.1],[-43.16,-57.9],[-44.28,-69.21],[-40.42,-69.74],
    [-39.46,-58.23],[-37.15,-39.4],[-35.89,-21.57]];
  fill(walk,stone,.064,0xf1e7d3,.095);
  for(const path of [walk.slice(0,4),walk.slice(4)])edge(path,.123,.076);
  fill([[-54.5,-38.11],[-41,-37.54],[-39.34,-41.67],[-52.28,-42.52],[-52.98,-55.77],[-55.91,-57.32]],flags,.041);
  strip([-54.33,-55.57],[-40.65,-56.52],3.14,pavers,.058);
  strip([-42.39,-67.61],[-53.74,-69.17],3.63,stone,.056);
  strip([-41.98,-68.28],[-40.21,-79.07],3.82,pavers,.055);
  strip([-39.21,-41.03],[-33.2,-43.69],2.43,flags,.06);
  // Painted parking rectangles, shared access strips and the yellow grid
  // by the loading doors. Empty spaces keep the kerb and entrance legible.
  function bay(p,w,h,col){
    const q=[[0,0],[w,0],[w,h],[0,h],[0,0]].map(t=>p.xy(...t));
    for(let i=1;i<q.length;i++)mark(q[i-1],q[i],.083,col,.055);
  }
  function hatch(p,w,h,cross=false){
    bay(p,w,h,yellow);
    for(let a=.7;a<w+h;a+=cross?1.71:.81){
      const lo=Math.max(0,a-h),hi=Math.min(a,w);
      mark(p.xy(lo,a-lo),p.xy(hi,a-hi),.078,yellow,.057);
      if(cross)mark(p.xy(lo,h-a+lo),p.xy(hi,h-a+hi),.078,yellow,.057);
    }
  }
  const row=line([-60.41,-10.01],[-45.01,-10.24]);
  for(let i=0;i<5;i++){
    const at=(x,z)=>row.xy(3.04*i+x,z);
    bay({xy:at},3.04,5.21,i===3?yellow:white);
    if(i===3){
      // Wheelchair symbol in the unoccupied bay.
      for(let j=0;j<16;j++){
        const f=t=>at(1.53+.61*Math.cos(t*.31),2.78+.61*Math.sin(t*.31));
        mark(f(j),f(j+1),.114,yellow,.059);
      }
      const path=[[1.29,1.48],[1.44,2.52],[2.1,2.52],[2.35,3.09],[2.58,2.96]];
      for(let j=1;j<path.length;j++)mark(at(...path[j-1]),at(...path[j]),.127,yellow,.059);
      const [x,z]=at(1.22,1.29);post(x,.055,z,.197,.018,yellow);
    }
  }
  hatch(line([-45.14,-10.21],[-44,-10.23]),1.21,5.21);
  hatch(line([-52.08,-10.11],[-51,-10.12]),.77,5.21);
  bay(line([-67.2,-8.86],[-61.1,-8.97]),5.9,2.98,white);
  for(let i=0;i<3;i++){
    const a=[-78.38+.263*i,-15.89-3.05*i];
    bay(line(a,[a[0]+5,a[1]+.434]),5.02,3.06,i===1?yellow:white);
  }
  hatch(line([-91.54,-6.38],[-80,-6.56]),11.3,3.01,true);
  for(const [x,z] of [[-43.56,-16.42],[-54.12,-16],[-72.55,-21.98],[-75,-35.3],[-83.7,-7.51],[-82.36,-56.18]]){
    box(x,.051,z,.47,.019,.35,ink);
    for(let j=-2;j<=2;j++)box(x,.063,z+j*.067,.435,.017,.022,steel);
  }
  // Paving at both ends of the approach meets the car park and the white
  // side screens beneath the overhang, without a pointed sliver of grass.
  fill([[-78.5,-22.58],[-73.41,-23.01],[-75.1,-29.44],[-74.46,-35.06],[-74.98,-39.88],[-78.8,-40.22]],flags,.069,0xb7b3ad);
  strip([-73.59,-24.29],[-74.63,-30.47],.18,setts,.074);
  strip([-74.63,-30.47],[-73.71,-35.67],.18,setts,.074);
  finish('Engineering · lanes, footways and marked bays');
  function rail(a,b,h){
    const e=line(a,b),n=Math.ceil(e.len/.137);
    local(...a,e.angle,()=>{
      for(const y of [.16,h-.13])box(e.len/2,y,0,e.len,.061,.081,ink);
      for(let j=0;j<=n;j++)box(e.len*j/n,h/2,0,j%10?.031:.079,h,.047,ink);
      obstacle(e.len/2,0,e.len,.102,h);
    });
  }
  function waste(x,z){
    post(x,.49,z,.283,.94,ink);post(x,.98,z,.3,.083,steel);
    post(x,1.031,z,.206,.039,ink);obstacle(x,z,.49,.49,1.03);
  }
  waste(-35.94,-37.78);waste(-77.74,-22.86);waste(-42.96,-18.59);
  // Rear service enclosures sit below the sill of the first tower floor.
  // Leave a continuous lane between the fence and the Whelan return.
  fill([[-95.03,-49.72],[-78.59,-48.34],[-77.97,-57.06],[-94.32,-58.37]],setts,.051,0xc4c2bd);
  for(let i=0;i<3;i++)bay(line([-94.66+5.24*i,-49.95+.44*i],[-89.5+5.24*i,-49.51+.44*i]),5.13,2.74,white);
  local(-86.05,-54.24,-.084,()=>{
    box(0,1.53,0,9.97,3.06,4.64,0x775043,materials.brick);
    obstacle(0,0,9.97,4.64,3.14);
    box(0,3.123,0,10.22,.221,4.9,steel);
    box(0,3.254,0,9.82,.061,4.56,0x85817c);
    for(const s of [-1,1]){
      box(2.43*s,1.365,2.353,4.36,2.69,.152,0x52595b);
      for(let i=0;i<15;i++)box(2.43*s,.25+i*.149,2.447,4.25,.047,.077,0x363e40);
      for(let j=0;j<4;j++)box(2.43*s,3.38,-1.42+j*.892,1.67,.175,.712,silver);
    }
    for(let i=0;i<2;i++){
      box(5.042,1.31,-1.08+i*2.03,.11,2.49,1.84,0x3e4849);
      box(5.121,1.37,-1.08+i*2.03,.064,.29,.32,0xd09e45);
    }
  });
  rail([-94.19,-58.34],[-78.62,-57.03],2.04);
  rail([-78.62,-57.03],[-79.14,-50.11],2.04);
  rail([-94.19,-58.34],[-94.84,-50.89],2.04);
  for(const [x,z] of [[-93.31,-56.19],[-93.48,-54.83],[-93.6,-53.51],[-80.34,-55.49],[-80.49,-54.08]]){
    box(x,.68,z,1.43,1.11,1.01,0x344942);
    box(x,1.26,z,1.51,.113,1.13,0x273c32);
    for(const s of [-1,1])box(x+s*.51,.14,z,.127,.28,.87,ink);
    obstacle(x,z,1.41,1,1.37);
  }
  for(const [x,z] of [[-92.34,-68.02],[-79.65,-66.97]]){
    local(x,z,-.085,()=>{
      for(let j=0;j<4;j++)box(0,.086+j*.153,-j*.33,3.82,.17,2.75-j*.33,0xb3aca0);
      for(const s of [-1,1]){
        rod(s*1.83,.05,1.2,s*1.83,1.08,1.2,.046,steel);
        rod(s*1.83,1.08,1.2,s*1.83,1.56,-.38,.047,steel);
        rod(s*1.83,1.56,-.38,s*1.83,1.56,-1.63,.047,steel);
        rod(s*1.83,.11,-.38,s*1.83,1.56,-.38,.046,steel);
      }
      obstacle(0,-.26,3.79,3.02,.66);
    });
  }
  for(const [x,z] of [[-74.14,-40.1],[-76.22,-57.87],[-93.46,-61.67]]){
    post(x,2.47,z,.072,4.94,steel);box(x+.29,4.98,z,.76,.11,.28,ink);
    box(x+.4,4.906,z,.49,.046,.225,white);obstacle(x,z,.18,.18,4.99);
  }
  finish('Brodie · service court and stores',155);
  // Garden visible through the Whelan passage. The figure is an original
  // low-poly running pose on the square stone pad, facing the arch.
  const bronze=0x443d35,patina=0x635e48;
  const sphere=new T.SphereGeometry(1,10,8),leaf=new T.IcosahedronGeometry(1,1);
  local(-46.13,-59.6,-.11,()=>{
    box(0,.084,0,2.49,.145,2.49,steel);
    box(0,.163,0,2.4,.047,2.4,0x797774);
    for(const d of [-.41,.41]){
      box(d,.189,0,.015,.01,2.39,0x444548);box(0,.189,d,2.39,.01,.015,0x444548);
    }
    obstacle(0,0,2.46,2.46,.18);
    obstacle(0,0,.751,.68,2.68);
    const limb=(a,b,r)=>rod(...a,...b,r,bronze);
    const hip=[0,1.42,0],knee=[-.167,.91,.293],leg=[.189,.81,-.344];
    solid(sphere,0,1.8,.06,.316,.567,.193,bronze);
    solid(sphere,0,2.045,.087,.377,.265,.221,bronze);
    solid(sphere,0,1.426,0,.289,.236,.198,bronze);
    limb([0,2.13,.11],[0,2.38,.135],.126);
    solid(sphere,0,2.476,.141,.16,.214,.185,patina);
    solid(sphere,0,2.449,.317,.039,.055,.051,bronze);
    for(const [s,k,foot] of [[-1,knee,[-.13,.276,-.047]],[1,leg,[.26,1.06,-1.011]]]){
      limb([hip[0]+s*.119,hip[1],0],k,.146);limb(k,foot,.097);
      solid(sphere,...k,.134,.151,.127,bronze);
      solid(sphere,foot[0],foot[1]-.016,foot[2]+.086,.109,.081,.218,bronze);
      const elbow=[s*.436,1.794,s*.248],hand=[s*.263,1.67+s*.158,s*.578];
      limb([s*.267,2.13,.105],elbow,.103);limb(elbow,hand,.077);
      solid(sphere,...hand,.074,.086,.114,patina);
    }
  });
  const shrub=campusArt(T).shrub;
  // Keep the middle of the lawn open and enclose the long metal
  // housing along its western edge, as seen from Thompson Yates.
  const gardenRail=line([-51.47,-42.45],[-52.34,-52.73]);
  local(-51.47,-42.45,gardenRail.angle,()=>{
    const w=gardenRail.len;
    box(w/2,.625,0,w-.39,1.13,1.13,0x949da0);
    box(w/2,1.199,0,w-.27,.107,1.25,0xb1b4b1);
    for(const s of [-1,1]){
      for(let j=.31;j<w-.2;j+=.18)box(j,.636,s*.582,.045,1.11,.07,0x737c7c);
      for(let j=0;j<=66;j++)box(j*w/66,.703,s*.735,j%11?.027:.061,1.36,.046,ink);
      for(const y of [.17,1.31])box(w/2,y,s*.735,w,.052,.075,ink);
    }
    obstacle(w/2,0,w,1.5,1.36);
  });
  for(const [a,b] of [[[-51.76,-41.48],[-41.54,-42.31]],[[-37.18,-41.25],[-33.19,-41.48]]]){
    const e=line(a,b);
    for(let j=0;j<e.len;j+=.41){
      const [x,z]=e.xy(j,rand()*.19);
      solid(leaf,x,.38,z,.462,.337+rand()*.247,.471,j%1>.44?0x527235:0x77934b,shrub);
    }
    local(...a,e.angle,()=>obstacle(e.len/2,0,e.len,.57,.71));
  }
  for(const [x,z] of [[-36.16,-44.92],[-45.32,-58.87]]){
    post(x,1.91,z,.055,3.82,steel);
    post(x,3.87,z,.336,.12,white);post(x,3.956,z,.38,.078,steel);obstacle(x,z,.12,.12,4);
  }
  finish('Whelan · garden and bronze runner',144);
}
