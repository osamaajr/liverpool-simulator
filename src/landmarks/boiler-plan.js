// The service yard by Cedar and the turning head off Dover are separate.
// In the north court, u runs towards the old plant and v towards Cedar.
import {line} from './exterior.js';
import {ashtonRoad} from './ashton-plan.js';
import {plantDrive} from './waterhouse-plan.js';

const axis=line([18.6,-150.5],[21.2,-183.2]);
export const court=(u,v)=>axis.xy(v,u);
export const link=line([7.85,-147.3],[28.61,-145.46]);
export const courtId=264210363;
// Allow for the projection of the polygonal ward into the west row.
export const westEdge=-2.12;
export const rows=[
  {start:2.63,n:10,side:-1,empty:[2,7]},
  {start:10.18,n:7,side:1,empty:[3]}
];
const pitch=2.55;
export const bay=(row,j,depth)=>court((row.side<0?westEdge:2.86)+row.side*depth,row.start+j*pitch);
export const courtCars=[];
for(const row of rows)for(let j=0;j<row.n;j++){
  if(row.empty.includes(j))continue;
  const i=j+(row.side===1?3:0);
  courtCars.push([...bay(row,j+.5,2.39),axis.angle-Math.PI/2+(i%3===2?Math.PI:0),
    [2,6,1,7,0,4,5,3,2,6][i]]);
}
// The eastern row ends before the flue base and a small louvred enclosure.
export const apron=[court(westEdge,.2),court(westEdge,28.13),court(-1.91,30.2),
  court(-1.65,34.72),[25,-184.22],[25,-181.95],court(3.81,29.28),
  court(2.86,28.13),court(2.86,3.73),court(4.71,.2)];
const street=ashtonRoad.xy;
export const entrance=[street(46.2,-3.54),street(44.23,-6.4),[25.41,-127.52],
  [25.38,-132.25],street(51.96,-7.51),street(52.3,-3.54)];
export const cornerTree=[42.45,-125.32];
export const cornerBed=[[40.77,-126.01],[44.01,-125.83],[43.84,-124.58],[40.72,-124.65]];
export const bendSouth=[plantDrive(2.47,41.37),[17.88,-124.65],[19.35,-126.21],entrance[2]];
export const bendNorth=[plantDrive(-2.47,41.37),[12.17,-126.23],[9.52,-132.83],[10.15,-135.51],
  [13.67,-136.02],[18.88,-133.04],entrance[3]];
export const turn=[...bendSouth,...bendNorth.slice().reverse()];
export const boilerMap=[
  [turn,'#fffffb'],[entrance,'#fffffb'],[cornerBed,'#82a579'],
  [apron,'#fffffb'],
  ...rows.map(row=>[[bay(row,0,0),bay(row,0,4.76),bay(row,row.n,4.76),bay(row,row.n,0)],'#c0bcb5'])
];

// The two eastern corners in the Block A outline belong to the low
// corridor, not the upper storeys. The rest of the ward stays in place.
export function wardBody(ring){
  return ring.filter(([x])=>x<20);
}
