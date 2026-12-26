import {surface} from '../garden.js';
import {line} from './exterior.js';
import {hart,foundation} from './mount-pleasant.js';
import {streetPoint} from './pleasant-road.js';
import {campusArt} from './campus-art.js';
import {doverSurfaces} from './dover-surfaces.js';
import {garden,walk,margin,wall,apron,returnLane,transfer,hatches} from './hart-plan.js';

const iron=0x283138,silver=0xb1b4ae,cream=0xddd7c9;
export function hartGarden(T,m,mat){
  const {box,solid,orient,local,post,obstacle,rod}=m;
  const {fill,edge,strip,flags,setts,tar,pavers,stone}=doverSurfaces(T,m,mat,()=>0);
  const grass=surface(true);
  grass.userData.uv=grass.vertexColors=true;
  const a=hart.angle,H=hart.xy;
  m.matrix.identity();
  // Close the seam at the Foundation court. The repeated triangular
  // projections belong to the rear elevation of Foundation.
  fill([[-46,87],[20,79],[21,95],[18,94],[-16,98],[-30,103],[-41,99]],flags,.029,0xd7d8d4,foundation.angle);
  fill(garden,grass,.031,0xe6edc8);
  fill([[-44.5,99.6],[-37,100],[-31,104],[-31.5,106],[-44.3,104.7]],flags,.033);
  fill([[-16,98],[-14,97.72],H(1.62,3.71),H(1.62,8.14),H(-1.9,8.14),[-18,97.92]],flags,.037,0xf6f3ef,a);
  fill([H(-.16,0),H(34.65,0),H(34.65,5.43),H(26,6.04),H(-.16,5.57)],flags,.039,0xffffff,a);
  fill([H(24.68,2.42),H(34.68,2.42),streetPoint(37,7.13),streetPoint(42.4,7.17),H(27.9,7.06)],flags,.038,0xf3f1ec,a);
  fill([H(22.94,11.95),streetPoint(48.5,7.09),streetPoint(52.38,7.15),H(23.56,16.73)],flags,.036,0xf3f1ec,a);
  fill(apron,tar,.044,0xe5e5e1,a);
  fill(walk,stone,.049,0xfffcf6);
  for(const s of [-1,1])edge(margin(s*1.296),.136,.058);
  // Flared walk into the return lane, with a narrow block border.
  fill(returnLane,pavers,.043,0xeeeeea,a);
  strip(H(1.81,5.54),H(1.81,16.57),.225,setts,.05);
  edge([H(1.86,16.64),H(23.66,16.64),H(24.46,12.49)],.193,.068);
  for(const [start,end] of [[0,12.66],[24.67,26.43]])edge([H(start,5.43),H(end,5.43)],.183,.069);
  // The broad dropped section spans the entrance, with a tactile pad
  // aligned to the last transfer strip rather than the yellow box.
  const tactile=hatches.at(-1)+transfer/2;
  orient(hart);
  for(let i=0;i<6;i++){
    const x=tactile+(i-2.5)*.398;
    for(const z of [5.69,6.09]){
      box(x,.054,z,.394,.019,.392,0xb3a891);
      for(let j=-2;j<=2;j++)for(let k=-2;k<=2;k++)
        post(x+.072*j,.068,z+.072*k,.015,.014,cream);
    }
  }
  for(const x of [3.44,11.65,24.62]){
    box(x,.05,6.18,.48,.014,.42,iron);
    for(let i=-4;i<=4;i++)box(x+i*.048,.059,6.18,.017,.009,.37,0x797873);
  }
  // Capped garden wall, raked around the verge with solid terminal piers.
  for(let j=1;j<wall.length;j++){
    const f=line(wall[j-1],wall[j]),n=Math.ceil(f.len/2.27);
    orient(f);
    box(f.len/2,.24,0,f.len+.09,.46,.34,0x956b53,mat.brick);
    box(f.len/2,.483,0,f.len+.08,.097,.407,0xa79b87);
    obstacle(f.len/2,0,f.len,.41,1.41);
    for(const h of [.632,1.283])box(f.len/2,h,0,f.len,.037,.052,iron);
    for(let i=0;i<n;i++){
      const x=i*f.len/n;
      post(x,.927,0,.047,.851,iron);
      post(x,1.347,0,.065,.066,iron);
      box(x,.546,0,.167,.059,.157,iron);
      for(let k=0;k<2;k++)box(x+(k+.5)*f.len/(2*n),.545,0,f.len/(2*n)-.013,.058,.44,0xc4b7a1);
      const pickets=Math.ceil(f.len/n/.142);
      for(let k=1;k<pickets;k++)box(x+k*f.len/n/pickets,.97,0,.021,.77,.023,iron);
    }
    if(j===1||j===wall.length-1){
      const x=j===1?0:f.len;
      box(x,.67,0,.51,1.34,.51,0x98684d,mat.brick);
      box(x,1.39,0,.591,.135,.595,0xc3b69e);
    }
  }
  // Keep the strip beyond the path open to the light. Two clipped
  // hedge runs follow the tree group on the crypt side of the lawn.
  const shrub=campusArt(T).shrub,leaf=new T.IcosahedronGeometry(1,1);
  for(const [a,b] of [[[-35.36,116.12],[-24.54,132.46]],[[-24.54,132.46],[-20.44,129.61]],
    [[-14.9,93.51],[-5.6,92.34]],[[-3.4,92.02],[14.96,89.61]]]){
    const f=line(a,b);
    orient(f);
    box(f.len/2,.087,0,f.len,.14,1.04,0x504936);
    for(let x=.23;x<f.len;x+=.52)
      solid(leaf,x,.446,0,.64,.542+.048*Math.sin(5*x),.612,0x678345,shrub);
    obstacle(f.len/2,0,f.len,.95,1);
  }
  // Restrained pedestrian-scale lighting outside the path edges.
  for(const [x,z] of [[-8.2,143.12],[-11.61,128.25],[-23.15,109.9],[-34.48,103.85]]){
    orient(line([x,z],[x+1,z]));
    post(0,1.94,0,.059,3.86,iron);
    post(0,.465,0,.097,.88,iron);
    post(0,3.89,0,.28,.12,cream);
    post(0,4,0,.352,.091,iron);
    for(const s of [-1,1])rod(0,3.51,0,s*.226,3.84,0,.024,silver);
    obstacle(0,0,.19,.19,4.03);
  }
  // Service enclosure at the blind end of the row, away from the crossing.
  orient(hart);
  local(1.18,15.38,0,()=>{
    box(0,.83,0,.96,1.62,1.84,0x666c64);
    box(0,1.659,0,1.06,.093,1.95,0x83877b);
    for(let j=0;j<11;j++)box(0,.348+j*.091,.928,.84,.048,.057,iron);
    obstacle(0,0,1.06,1.95,1.7);
  });
  m.finish('Hart · crypt walk, raised kerbs and lawns',184);
}
