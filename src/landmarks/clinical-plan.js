import {line} from './exterior.js';
import {kerb,northEnd} from './crown-plan.js';
import {road} from './pembroke-plan.js';
import {derby} from './west-derby-plan.js';

// The four survey points land in the Sherrington parking aisles. At
// the north end the first rank faces the covered link to the theatres.
export const rows=[
  [[77.47,-151.88],[107.1,-153.4],[-1,1]],
  [[78.5,-135.1],[108.2,-136.8],[-1,1]],
  [[80.6,-120.2],[109.2,-121.4],[-1,1]],
  [[81.3,-104.5],[110.2,-106.1],[-1]]
].map(([a,b,sides])=>({f:line(a,b),sides}));
export const pitch=2.42;
export const parking=[[74,-161.8],[111.68,-164.12],[115.8,-116.35],
  [126.7,-116.6],[127.79,-101.3],[78.89,-98.5]];
export const Elizabeth=[[105.64,-207.52],[107.7,-188.8],[108.6,-177.1],
  [105.9,-172.2],[110.2,-106.1]];
// Crown fans out into two exits and an entrance. Use the same tie points
// as the longitudinal streets at both ends of the fan.
export const crownWest=[derby(0,5.49),[121.05,-204.82],[121.64,-204.33],[122.17,-203.65],
  [122.67,-202.74],[123.21,-201.33],[124.48,-197.79],[126.04,-194.62],[129.5,-189.18],
  [131.7,-185.7],[133.8,-180.8],[135.89,-176.97],kerb(northEnd,-1)];
export const crownEast=[derby(34.5,5.49),[149.54,-193.01],[148.49,-193.06],[147.48,-192.72],[146.69,-192.08],[146.12,-191.19],
  [143.59,-184.37],[143.14,-182.78],[143.01,-181.55],[143.25,-179.89],kerb(northEnd,1)];
export const fork=[[126.65,-201.41],[127.21,-201.62],[133.56,-199.01],[133.99,-198.52],
  [133.94,-197.88],[132.38,-193.74],[131.8,-193.5],[131.32,-193.85],[126.56,-200.76]];
const pill=(axis,a,b,r)=>[a,b].flatMap((u,i)=>Array.from({length:9},(_,j)=>{
  const t=(4+j)*Math.PI/8+i*Math.PI;
  return axis.xy(u+r*Math.cos(t),r*Math.sin(t));
}));
export const splitter=line([139.38,-195.89],[137.53,-190.56]);
export const refuge=pill(splitter,0,splitter.len,.76);
export const gate=line(Elizabeth[0],Elizabeth[1]);
export const gateIsland=pill(gate,9.13,13.84,.51);
export const dock=line([116.19,-202.22],[117.66,-192.34]);
export const dockPad=[dock.xy(-.59,-3.28),dock.xy(dock.len+.46,-3.28),
  dock.xy(dock.len+.46,2.57),dock.xy(-.59,2.57)];
export const gateNotice=8.84;
export const gateArms=[{u:9.81,side:1,reader:9.286},{u:13.09,side:-1,reader:13.86}];
export const cycleScooters=Array.from({length:5},(_,i)=>[...dock.xy(1.22+i*1.017,-2.25),.197-.052*i]);
export const cycleMap=[120.88,-190.65];
export const cyclePosts=[[111.45,-205.86],[113.14,-206.56],[115.11,-206.28],[117.04,-205.65],
  [119.08,-204.89],[120.79,-203.89],[121.66,-202.13],[122.34,-200.09],
  [123.64,-196.35],[124.86,-194.41],[126.01,-192.63]];
// Cubic kerb returns tangent to both the main road and the staff drive.
// Start the drive beyond the bellmouth so its old straight sides cannot
// cut across the radius on the cycle dock side.
export const elbowStart=3.38;
export const noseStation=115.72;
function returnCurve(s){
  const u=s>0?101.74:noseStation;
  const a=road(u,5.49),b=road(u+s*(s>0?2.24:3.09),5.49);
  const c=gate.xy(elbowStart-(s>0?2.66:3.32),s*2.84),d=gate.xy(elbowStart,s*2.84);
  return Array.from({length:19},(_,i)=>{
    const t=i/18,k=1-t;
    return a.map((x,j)=>x*k**3+3*b[j]*t*k*k+3*c[j]*t*t*k+d[j]*t**3);
  });
}
export const returns=[returnCurve(1),returnCurve(-1)];
export const gateMouth=[...returns[0],...returns[1].slice().reverse()];
export const planeBed=[[88.67,-211.68],[91.87,-211.73],[96.95,-209.82],[98.47,-206.64],
  [97.06,-205.22],[94.88,-205.36],[91.32,-208.5],[88.82,-209.58]];
// Four wider bays next to the Sherrington link, with shared transfer strips.
export const badge={width:2.35,length:4.9,access:1.3,count:4};
export const badgePitch=badge.width+badge.access;
export const badgeSlots=Math.ceil((badgePitch*badge.count+badge.access)/pitch);
export const courtLawn=[[113.81,-188.04],[125.29,-189.49],[134.99,-171.68],
  [139.14,-165.02],[128.67,-164.33],[124.44,-162.58],[116.34,-161.89]];
// Both returns must meet the kerb without folding the grass back
// across the paving at the ends of the taper.
export const verge=[...Array.from({length:44},(_,i)=>kerb(northEnd+(i+6)*1.05,-1,3.09)),
  [138.64,-125.9],[134.5,-164.68]];
export const cars=[];
for(const [i,{f,sides}] of rows.entries()){
  for(const side of sides)for(let j=0;j<11;j++){
    if((j*7+i*31+side*3+7)%13<3 || (i===0&&side<0&&j<badgeSlots))continue;
    const heading=f.angle+((i+j*3)%5<2?1:-1)*Math.PI/2;
    const paint=[0,4,1,3,2,7,8,5,2,6,5][(i*7+j*3+side+11)%11];
    cars.push([...f.xy((j+.5)*pitch,side*5.25),heading+.016*Math.sin(3*j+i),paint]);
  }
}
// Parallel parking ends short of the marked bus boxes on both sides.
export const streetParking=[
  [-1,[-99,-91.7,-86.1,-79.8,-72.4,-60.2,-54.6,-47.9,-39.6,-33.9,-27.7,-22.4,18.4,24,54,60,67.4,84.5,91]],
  [1,[-101,-95.4,-89.7,-84,-78.1,-72.3,-66.7,-55.2,-19.7,-14.4,-8.7,58.6]]
];
for(const [side,positions] of streetParking)for(const [i,u] of positions.entries()){
  const f=line(kerb(u-1,side,-1.21),kerb(u+1,side,-1.21));
  cars.push([...kerb(u,side,-1.21),f.angle+(side<0?Math.PI:0),u===58.6?4:u===18.4?5:[2,6,1,7,4,5,3,7,2,1,0][i%11]]);
}
// The first pair sit on the curve before the straight parking runs.
cars.push([136.21,-179.72,2.05,6],[142.04,-179.61,-1.074,3]);
export const trees=[
  [119.32,-181.04,0,.75,1.09],[125.88,-184.71,0,1.86,1.95],
  [127.89,-178.37,0,1.85,1.96],
  [111.58,-174.05,0,1.23,1.36],[82.15,-143.9,0,.83,1.06],
  [130.68,-171.95,0,1.64,1.83],[134.39,-167.32,0,1.49,1.72],
];
export const extent=[[72.87,-162.8],[94.2,-180.54],[98.49,-208.78],[117.33,-202.34],
  [134.7,-194.96],[151.38,-188.4],[182.92,-176.01],[220,-161.94],[239,-154.82],
  [267.36,-144.6],[264.78,-100.4],[235.91,-103.54],[216.97,-93.5],
  [203.12,-87.77],[189.49,-91.54],[166.65,-117.12],[144.71,-117.41],
  [129.39,-99.3],[77.65,-96.3]];
const elbow=(run,w)=>run.map((p,i)=>{
  const a=run[Math.max(0,i-1)],b=run[Math.min(i+1,run.length-1)],ang=line(a,b).angle;
  return [p[0]+w*Math.sin(ang),p[1]+w*Math.cos(ang)];
});
const drive=[gate.xy(elbowStart,0),...Elizabeth.slice(1)];
export const serviceRoad=[...elbow(drive,2.84),...elbow(drive,-2.84).reverse()];
export const junction=[...crownWest,...crownEast.slice().reverse(),derby(10,5.49)];
export const mapAreas=[
  [planeBed,'#799859'],[parking,'#a0a3a4'],[courtLawn,'#88a874'],[verge,'#83a378'],
  [gateMouth,'#b2b4b4'],[serviceRoad,'#b2b4b4'],[junction,'#b2b4b4'],[fork,'#ece7db'],[refuge,'#ece7db'],[gateIsland,'#dfdace']
];
export const stops=[
  ['Elizabeth Street',106.32,-201.21,-3.035,.052,'Sherrington staff car park'],
  ['Crown Street · refuges',148.16,-189.19,1.23,.03,'West Derby Street traffic islands'],
  ['Elizabeth Street · cycle stands',113.81,-199.12,-2.22,.035,'scooter hire campus directory'],
  ['Magnetic Resonance Research Centre',109.44,-159.93,-2.41,.095,'MRI entrance Elizabeth Street'],
  ['Research Technology Building',149.34,-153.24,1.76,.11,'MARIARC MRI Crown Street'],
  ['Sherrington courtyard',108.81,-137.03,1.61,.101,'Nuffield Elizabeth Street car park']
];
