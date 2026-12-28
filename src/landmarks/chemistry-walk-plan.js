import {line} from './exterior.js';
import {inside} from '../geom.js';
import {garden,gardenWalk,lawn,courtLane} from './grove-court-plan.js';

// Origin at the north-east corner of the Central Teaching Labs. x runs
// across the garden and v runs south along the pale cladding.
export const eastGarden=line([279.8,167.8],[349.6,173.8]);
export const world=ring=>ring.map(p=>eastGarden.xy(...p));
export const rect=(x,v,X,V)=>[[x,v],[X,v],[X,V],[x,V]];
export const resinHalf=.94;
export const gardenStart=10,gardenEnd=70;
export function pathX(v){
  // Alternate the seating pads on the inside of the bends. Short straight
  // tails land on the two paved approaches.
  const s=Math.max(0,Math.min(1,(v-10)/59));
  return 4.37+1.36*Math.sin(4*Math.PI*s);
}
export const gardenRoute=Array.from({length:61},(_,i)=>[pathX(i+gardenStart),i+gardenStart]);
export const gardenStrip=(x,X)=>[...gardenRoute.map(([a,v])=>[a+x,v]),
  ...gardenRoute.map(([a,v])=>[a+X,v]).reverse()];
export const seats=[
  [2.99,17.45,'lounger'],[5.77,32.4,'chairs'],
  [2.99,46.8,'lounger'],[5.8,61.8,'benches']
];
const ellipse=(x,v,a,b)=>Array.from({length:32},(_,j)=>[x+a*Math.cos(Math.PI*j/16),v+b*Math.sin(Math.PI*j/16)]);
// Offset the paved discs towards the resin strip so every seat has
// a continuous hard surface out to the path.
export const pads=seats.map(([x,v,type])=>{
  const pair=type==='benches';
  return {
    grass:ellipse(x,v,2.1,pair?5.66:4.41),
    paving:ellipse(x+(type==='lounger' ? .195 : -.195),v,pair?1.97:1.74,pair?1.987:1.536)
  };
});
export const resin=gardenStrip(-resinHalf,resinHalf);
export const walkEast=v=>7.72+.008*v;
export const edgeBed=[[.88,9.95],[7.8,9.95],[8.28,70],[.88,70]];
export const chemistryWalk=[[7.55,8.51],[12.36,8.52],[12.87,54.12],[14.57,54.19],
  [14.84,70.3],[7.98,70.56]];
// The dark rectangular court south of the Regius lab has a lawn with
// a path by the façade. The wider hardstanding is at its western end.
export const southCourt=[[12.48,54.15],[47.69,53.89],[47.61,74.94],[13.12,75.23]];
export const courtGrass=[[14.58,56.06],[45.88,55.81],[45.74,74.53],[17.48,74.89],[17.48,69.65],[14.57,69.65]];
export const approach=[[-6.25,70.05],[14.63,69.23],[17.6,69.23],[17.6,75.29],[8.48,75.75],[8.49,79.27],[4.75,79.5],[4.71,83.33],[-6.25,83.32]];
export const factoryPath=[[4.67,74.93],[47.66,74.23],[47.66,79.09],[4.68,79.47]];
export const factoryReturn=rect(42.06,78.53,47.61,87.65);
export const base=rect(0,2.5,12.61,70.08);
export const baseHeight=.085,approachHeight=.087;
// Feather the two open edges into the 30 mm MIF apron. Use a mitre so
// the west and south grades meet at a common diagonal at the corner.
const run=1.48,west=approach[0][0],south=approach.at(-1)[1];
const corner=[west-run,south+run];
export const factoryJoins=[
  [[west-run,approach[0][1]],approach[0],approach.at(-1),corner],
  [corner,approach.at(-1),approach.at(-2),[approach.at(-2)[0],south+run]]
];
export function joinHeight(u,v){
  const distance=Math.max(0,west-u,v-south);
  return approachHeight+(.03-approachHeight)*Math.min(1,distance/run);
}
const joins=factoryJoins.map(world),[ox,oz]=eastGarden.xy(0,0);
const c=Math.cos(eastGarden.angle),s=Math.sin(eastGarden.angle);
// Sample the same rings players see. World-space bounds keep the winding
// path and round paving tests out of the rest of the campus walk loop.
const levels=[
  [resin,.131],...pads.map(p=>[p.paving,.125]),...pads.map(p=>[p.grass,.101]),
  [factoryPath,.099],[courtGrass,.097],[edgeBed,.096],[chemistryWalk,.093],
  [factoryReturn,.092],[approach,approachHeight],[base,baseHeight],[southCourt,.083]
].map(([ring,y])=>[world(ring),y])
  // The cycle gate opens onto the existing picnic court. Its coordinates
  // are already in world space.
  .concat([[gardenWalk,.086],[lawn,.074],[garden,.052]])
  .map(([points,y])=>{
  const x=points.map(p=>p[0]),z=points.map(p=>p[1]);
  return {rings:[points],y,x0:Math.min(...x),x1:Math.max(...x),z0:Math.min(...z),z1:Math.max(...z)};
}).sort((a,b)=>b.y-a.y);
export function eastGardenLevel(x,z){
  if(x<265||x>330||z<137||z>261)return;
  for(const p of levels){
    if(x>=p.x0&&x<=p.x1&&z>=p.z0&&z<=p.z1&&inside(p.rings,x,z))return p.y;
  }
  if(x<278&&z>235&&z<254&&joins.some(r=>inside([r],x,z)))
    return joinHeight((x-ox)*c-(z-oz)*s,(x-ox)*s+(z-oz)*c);
  // The paved lane under the north edge of the lab court continues
  // towards Crown Place. Ease the first flag into the adjoining walk.
  if(x>280&&x<296&&z<215&&inside([courtLane],x,z))
    return .057*Math.min(1,(z-courtLane[0][1])/.6);
}
export const eastGardenMap=[
  [base,'#dbd6c9'],[edgeBed,'#7d9d64'],...pads.map(p=>[p.paving,'#d3cec2']),
  [resin,'#ead6ac'],[chemistryWalk,'#aaa9a6'],[factoryPath,'#cccac6'],[factoryReturn,'#cccac6'],
  [southCourt,'#c5c5bf'],[approach,'#ddd8ce'],...factoryJoins.map(r=>[r,'#ddd8ce']),[courtGrass,'#8daa70']
].map(([r,c])=>[world(r),c]);
export const gardenStops=[
  ['CTL East Garden',...eastGarden.xy(4.36,69.4),eastGarden.angle-.055,-.11,'Central Teaching Labs gardens red loungers curved seats'],
  ['Chemistry · South Court',...eastGarden.xy(11.42,68.44),eastGarden.angle-1.03,.104,'Regius Laboratory for Synthetic Chemistry Donnan lawn Materials Innovation Factory'],
  ['Chemistry · Cycle racks',...eastGarden.xy(9.72,24.43),eastGarden.angle-.31,.137,'Robert Robinson Building 213 Department of Chemistry']
];
