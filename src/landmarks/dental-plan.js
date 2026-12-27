import {line} from './exterior.js';

// Building grid in metres. +u runs towards Clatterbridge, +v towards Pembroke Place.
export const dental=line([-12.9,-248.7],[5.1,-246.6]);
export const courtLot=961638300;
export const ambulance=line(dental.xy(67.13,1.91),dental.xy(75.92,4.25));
// The blue site boundary leaves the new Daulby access road outside the works.
export const boundary=[[-8.12,-69.35],[24,-69.31],[56,-68.47],[75,-67.16],
  [97.9,-64.15],[121.2,-61.74],[146,-57.85],[160,-57.33]];
export const eastFence=[[70.04,-33.83],[84.66,-29.98],[90.66,-30.43],[114.8,-36.59],[142.2,-43.56],[160,-48.06]];
// Follow the same centreline for the pavement, road markings and atlas.
export const linkCentre=u=>-58+.00166*Math.max(0,u-65)**2;
const stations=[-49.6,65,77,89,101,113,125,137,140];
const edge=d=>stations.map(u=>[u,linkCentre(u)+d]);
// Allow for the kerbs, the footways and the reach of a generated bench.
// Lamps along this section are placed by hospitalGround.
export const linkReserve=[...edge(-6.8),...edge(6.8).reverse()].map(p=>dental.xy(...p));
export const worksite=[
  [[-8.26,-153],[160,-153],...boundary.slice().reverse()],
  [...eastFence,[160,-51.79],[149,-47.49],[140,-44.34],...edge(5.4).slice(2,-1).reverse(),[71.9,-50.82],[70.04,-43.14]]
];
export const courtCars=[
  // One row facing the narrow driveway. The first space is for cycles.
  ...[0,1,2,4,5,6].map((j,i)=>[7.04,-28.71+j*2.73,Math.PI*(i%3===0?1:0),[3,1,6,8,2,5][i]]),
];
export const rearRow=[-35.47,-32.82,-30.17,-27.52,-24.87,-22.22,-19.57,-16.92,-14.27,-11.62,
  -8.97,-6.32,-3.67,-1,1.65,4.3,6.95,9.6,12.25,14.9,17.55,20.2,22.85,25.5,28.15,30.8,33.45,36.1];
export const serviceCars=rearRow.flatMap((x,i)=>[1,4,9,12,16,20,24,25].includes(i)?[]:
  [[x,-51.54,(i%3?-1:1)*Math.PI/2,[1,7,2,4,6,3,2,5,8][i%9]]]);
export const dentalStops=[
  ['Dentistry · Pembroke Place',...dental.xy(49.5,3.54),-.52,.56,'School of Dentistry front sign entrance'],
  ['Dentistry · East court',...dental.xy(65.11,3.89),-.22,.14,'ambulance entrance barrier'],
  ['Edwards Building',...dental.xy(69.91,-16.62),.608,.354,'Royal Liverpool Hospital eastern wing grey stair tower'],
  ['Dental Hospital · Link road',...dental.xy(13.66,-58.02),-2.97,.21,'Daulby Street rear yard Royal access road'],
  ['Dentistry · Daulby Street',...dental.xy(-55.41,-43.18),-1.56,.56,'Special Care tower']
];
export const hospitalMap=[
  ...worksite.map(r=>[r,'#c3b6a6']),
  [[[-46.4,-47.9],[66.91,-47.9],[66.91,-55],[-46.4,-55]],'#c2c3c2'],
  [[...edge(-3.64),...edge(3.66).reverse()],'#fdfbf3'],
  [[[59.11,-.43],[60.7,-27.72],[64.4,-35.16],[85,-29.88],[82,.74]],'#babfc2'],
  [[[62.61,2.1],[71.33,2.1],[80.14,-30.71],[71.88,-33.14]],'#e6e3d9']
].map(([r,c])=>[r.map(p=>dental.xy(...p)),c]);
export function dentalName(x,z){
  if(x< -63||x>126||z> -229||z< -325)return;
  const c=Math.cos(dental.angle),s=Math.sin(dental.angle);
  const u=(x+12.9)*c-(z+248.7)*s,v=(x+12.9)*s+(z+248.7)*c;
  if(u> -49&&u<=140&&Math.abs(v-linkCentre(u))<4.98)return 'Royal Liverpool · Link road';
  if(u>58.91&&u<86&&v> -34&&v<2)return v< -12?'Edwards Building':'Dentistry · East court';
  if(u> -47&&u<61&&v< -47.35&&v>=-54)return 'Dental Hospital · service yard';
}
