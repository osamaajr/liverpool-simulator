import {line} from './exterior.js';
import {lennon,rect} from './lennon-plan.js';

// Zero is the Oxford Street end of the east wall of Oliver Lodge. The
// positive x axis follows the kerb towards Grove Street. North is -z.
// Tie the drive to the break in the kerb and OSM gate 534391141.
export const beach=line(lennon.xy(-44,-29),lennon.xy(0,-29));
const [x0,z0]=beach.xy(0,0),c=Math.cos(beach.angle),s=Math.sin(beach.angle);
export const fromBeach=(x,z)=>[(x-x0)*c-(z-z0)*s,(z-z0)*c+(x-x0)*s];
export const court={x:12.14,z:-15,width:14,length:22,side:4,end:8,post:4.92};
// Oxford Street ball stop. A short bay by the windows precedes three
// equal spans. Only the corners turn back towards the playing net.
export const catchLine={poles:[1.54,4.42,9.38,14.34,19.3],front:-1.03,back:-6.11};
export const rail={end:-28.76,start:3.57,east:19.81,front:.43};
export const cornerPost=4.58;
const halfWidth=court.width/2,halfLength=court.length/2;
export const sand=rect(court.x-halfWidth,court.z-halfLength,court.x+halfWidth,court.z+halfLength);
export const pathZ=-30.53,drive=31.65,gate=-2;
export const bays=[-61.85,-59.04,-56.23,-53.42,-49.55];
export const worksCars=bays.map((z,i)=>[...beach.xy(19.2,z),beach.angle+(i===2?Math.PI:0),[0,4,1,2,3][i]]);
// Three pairs of plots within the shelter of the hedge. Retain the
// cross path between the court and the growing space.
export const beds=[5.87,11.02].flatMap(x=>[-51.42,-47.58,-43.74].map(z=>[x,z]));
export function inBeach(X,Z){
  if(X<237||X>295||Z<287||Z>370)return false;
  const [x,z]=fromBeach(X,Z);
  return x>-.87&&x<43.96&&z>=-68.77&&z<=5.2;
}
export const beachTrees=[
  // Mature canopy on either side of the driveway, clear of the sand.
  [21.96,-2.13,3,.98,.97],[26.59,-5.73,3,1.56,1.81],
  [22.83,-11.3,3,1.41,1.64],[27.49,-18.88,3,1.46,1.68],
  [22.79,-23.57,3,1.26,1.53],[27.48,-27.56,3,.94,1.41],
  [21.73,-35.26,0,1.28,1.36],[26.81,-40.1,2,1.13,1.57],
  [35.51,-10.09,3,1.78,1.98],[35.32,-22.07,3,1.41,1.88],
  [35.85,-37.97,0,1.29,1.47],[42.43,-3.76,3,1.78,2.02],
  [6.72,-55.91,2,.59,.75],[6.05,-34.83,2,.71,.91],[18.16,-38.21,3,.78,.92]
].map(([x,z,...opts])=>[...beach.xy(x,z),...opts]);

// The sand is lightly churned, feathering to a flat retaining board.
export function sandHeight(x,z){
  const u=x-court.x,v=z-court.z;
  const f=Math.max(0,Math.min(1,(halfWidth-Math.abs(u))*2,(halfLength-Math.abs(v))*2));
  return .085+f*(.011*Math.sin(x*3.7+z*1.1)*Math.cos(z*3.25-x*.74)
    +.008*Math.cos(z*6.48+x*4.6)+.006*Math.cos(x*8.65-z*7.18));
}
export function beachLevel(X,Z){
  if(X<239||X>292||Z<290||Z>369)return 0;
  const [x,z]=fromBeach(X,Z);
  if(x<-.4||x>43.82||z< -68.36||z>4.1)return 0;
  if(Math.abs(x-court.x)<=halfWidth+1e-7&&Math.abs(z-court.z)<=halfLength+1e-7)return sandHeight(x,z);
  return .05;
}
const pale='#f3eddf',grass='#8bae78',tarmac='#d1ccc3';
const places=[
  [rect(0,-68,43.85,.4),grass],[rect(29.08,-66.43,34.22,4.16),tarmac],
  [rect(16.03,-66.35,43.65,-47.7),tarmac],[rect(36.82,-47.8,43.8,.31),pale],
  [rect(-4,-69.1,44,-65.81),pale],[rect(-.08,-66,1.37,-.05),pale],
  [rect(0,pathZ-1.37,29.34,pathZ+1.37),'#dbbca1'],[rect(3.17,-54.28,13.75,-41),'#cbbc98'],
  ...beds.map(([x,z])=>[rect(x-1.03,z-1.43,x+1.03,z+1.43),'#759469']),
  [sand,'#eed2a0'],[rect(court.x-court.post,court.z-.28,court.x+court.post,court.z+.28),'#736353'],
  [rect(rail.start,rail.end-.11,rail.east+.11,rail.end+.11),'#957f61'],
  [rect(rail.east-.11,rail.end,rail.east+.11,rail.front),'#957f61'],
  [rect(catchLine.poles[0],catchLine.front-.13,catchLine.poles.at(-1),catchLine.front+.13),'#36624e'],
  [rect(39.63,-43.02,43.92,-32.64),'#495e71'],[rect(28.98,-33.05,34.72,-32.67),'#bb5343'],
  [rect(-1,.4,44,4.1),pale]
];
// Show the two ends of the catch net and the kerbside rail on the map.
// Keep the turf beneath the net and the path past its last post clear.
const boundaries=[
  ...[catchLine.poles[0],catchLine.poles.at(-1)].map(u=>
    [rect(u-.13,catchLine.back,u+.13,catchLine.front),'#36624e']),
  [rect(0,rail.front-.11,rail.east,rail.front+.11),'#495e71']
];
export const beachMap=[...places,...boundaries].map(([ring,col])=>[ring.map(p=>beach.xy(...p)),col]);
export const beachPaving=places.filter(([,col])=>col!==grass)
  .map(([ring])=>({k:'paving',rings:[ring.flatMap(p=>beach.xy(...p))]}));
