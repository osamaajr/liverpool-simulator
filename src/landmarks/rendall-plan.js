import {line} from './exterior.js';

// North-west corner of Rendall. Positive u runs parallel to the terrace,
// positive v towards Roxby. This keeps the two passages on the same grid.
export const rendall=line([82.7,483.2],[156.7,489.6]);
export const rendallId='r20449001';
const [x0,z0]=rendall.xy(0,0),c=Math.cos(rendall.angle),s=Math.sin(rendall.angle);
export function yard(x,z){return [(x-x0)*c-(z-z0)*s,(x-x0)*s+(z-z0)*c]}
export const world=ring=>ring.map(p=>rendall.xy(...p));
export const rect=(x,z,X,Z)=>[[x,z],[X,z],[X,Z],[x,Z]];
// The east bridge is open underneath. A single concave outline leaves
// the courtyard, entrance and sheltered part of the walk connected.
export const rendallFoot=world([[0,0],[40.4,0],[40.4,23.9],[34.2,23.9],[34.2,15.85],
  [12.6,15.85],[12.6,34.05],[40.4,34.05],[40.4,48.35],[0,48.35]]).flat();
export const eastSpan=[23.9,34.05];
export const terraceWings=[
  // west and east walls, end of projection, parapet or eaves
  [10.6,18,-10.4,10.4],[22.3,31.4,-8.4,11.86],[29.3,35.9,-4.95,10.2],
  [36,41.4,-5.72,5.43],[47.38,54.87,-6.41,11.63],[55.03,64.32,-11.64,10.8],
  [65.55,72.18,-10.35,10.24],[72.2,77.25,-12.31,10.5],
  [79.64,87.45,-8.92,11.46],[87.46,96.33,-11.51,11.1],
  [93.74,101.34,-4.48,10.5],[95.66,101.45,-3.99,5.07]
];
export const links=[15.85,33.45,46.14,62.09,78.14];
export const lane=-2.11;
// Ground layers also supply the map and grass exclusion polygons.
export const paving={
  lane:[rect(-4.46,lane-1.34,95.2,lane+1.34),rect(93.94,-3.94,107.44,-.38),
    ...links.map(x=>rect(x-.82,-13.14,x+.82,lane-1.28))],
  paths:[rect(40.33,lane+1.3,43.67,52.71),rect(43.64,11.28,57.36,14.03),
    rect(60.15,32.84,64.54,44.38),rect(59.75,42.26,64.53,49.48),
    rect(56.89,8.23,84.74,9.91),rect(84.22,4.07,98.85,5.71),
    rect(84.21,5.667,85.67,9.62),rect(70.66,5.81,72.21,8.37),
    rect(56.31,11.44,57.89,27.15),rect(64.34,29.05,71.12,42.37)],
  plaza:[rect(43.64,25.66,65,33.2),rect(64.39,24.03,71.28,31.92),
    rect(33.75,23.91,40.43,34.07),rect(40.415,25.66,43.67,33.2)],
  honey:[rect(45.83,14,56.97,23.96),rect(49.33,23.91,52.61,25.68),
    rect(52.45,33,58.32,43.74),rect(58.31,33.2,60.16,35.9)],
  court:[rect(12.41,28.17,34.24,30.47),rect(17.9,20.86,26.41,28.26),
    rect(26.37,24.09,34.32,26.07),rect(26.37,26.07,33.94,28.26),
    rect(26.32,18.83,27.77,24.22),rect(24.69,30.47,30.06,33.68)],
  pavement:[rect(-5,-14,.07,50.21)],
  road:[rect(-16.65,-14,-4.98,50.2)]
};
const walks=Object.values(paving).flat();
const laneGrass=[rect(-2.9,-13,101.39,0),rect(40.4,0,56.99,48),rect(56.91,0,100.32,9.72),rect(12.57,15.81,34.33,34.05)];
const beds=[rect(43.7,14.1,48.83,25.62),rect(52.86,21.94,56.87,25.63),rect(58.37,36,60.12,43.62)];
export const yardMap=[
  ...laneGrass.map(r=>[r,'#89ad7a']),...walks.map((r,i)=>[r,i>=walks.length-1?'#c9c6be':'#f4eee2']),
  ...beds.map(r=>[r,'#77995e']),
  ...terraceWings.map(([x,X,z])=>[rect(x,-13,X,z),'#495d70'])
].map(([ring,col])=>[world(ring),col]);
export const yardPaving=walks.map(r=>({k:'paving',rings:[world(r).flat()]}));
export const yardExtent=world([[-15,-13.09],[101.6,-13.09],[101.6,10.1],[71.43,10.1],[71.43,42.2],
  [60.1,42.2],[60.1,48.6],[-15,48.6]]);
export const bedfordBays=Array.from({length:16},(_,i)=>-10.2+i*2.53);
export const bedfordCars=bedfordBays.flatMap((z,i)=>[1,6,10,12,13,14].includes(i)?[]:
  [[...rendall.xy(-7.74,z),rendall.angle+.105+(i%3===1?Math.PI:0),[7,4,6,5,1,3,0,2][i%8]]]);
export const yardTrees=[
  [6.47,-4.61,3,1.57,1.82],[18.7,-7.47,0,.71,.91],[23.77,-6,3,.81,.93],
  [40.04,-4.71,0,.61,.79],[52.91,-4.61,0,.72,1.06],[57.18,-7.7,3,1.09,1.32],
  [66.48,-5.21,0,.61,.69],[73.15,-6.81,0,.84,1.06],[90,-6.95,0,.52,.77],
  [46.27,5.88,3,1.49,1.88],[59,.92,0,.75,1.08],[63.81,.97,0,.84,1.05],
  [68.63,1.04,0,.83,1.17],[73.55,1.12,0,.87,1.13],[78.42,1.1,0,.8,1.1],
  [45.54,17.98,0,.59,.81],[55.18,23.81,0,.47,.7],[59.16,39.47,0,.64,.88],
  [29.68,21.07,3,1.19,1.63],[15.41,18.28,0,.54,.82]
].map(([x,z,...a])=>[...rendall.xy(x,z),...a]);
export function yardName(x,z){
  if(x<63||x>192||z<465||z>542)return;
  const [u,v]=yard(x,z);
  if(u< -1&&u> -17&&v> -14&&v<49)return 'Bedford Street South';
  if(u>72&&u<102&&v<-.8&&v> -13)return 'Garstang Museum';
  if(u>12&&u<40.42&&v>15.79&&v<34.06)return 'Rendall Courtyard';
  if(u>40.36&&u<64.58&&v>=9.5&&v<42.67)return 'Rendall Building';
  if(u>=-1&&u<101.44&&v<5.4&&v> -13)return 'Abercromby Square';
}
