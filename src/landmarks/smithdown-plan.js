import {line} from './exterior.js';
import {clinicDrive} from './grove-court-plan.js';

// All dimensions in campus metres. u follows the centre of Smithdown
// Lane from the signals, v is positive towards the practice.
export const smith=line([393.3,44.5],[456.8,165.1]);
export const alongLane=points=>points.map(p=>smith.xy(...p));
export const smithBays=[8.95,18.6,24.35,30.11,40.35,46.26,55.91];
export const practiceBays=[9.31,15.38,29.29,41.84,48.17,54.19];
export const collegeKerb=[[0,-3.27],[1.18,-3.27],[2.9,-5.477],[61.2,-5.477],[63.21,-3.24],
  [63.65,-3.24]];
export const garageKerb=[[75,-3.24],[153,-3.24],[205,-5.51]];
export const practiceKerb=[[2.5,3.35],[3.54,3.35],[5.8,5.54],[59.54,5.54],[62.13,3.35],
  [99.2,3.35],[112.91,3.35],[154,3.35],[205,1.13]];
// Join the side road directly to the two ends of the college kerb.
export const elmNorth=[...alongLane([collegeKerb.at(-1),[64.04,-3.41],[64.41,-3.86],[64.5,-4.52],[64.55,-5.62]]),
  [434.06,95.09],[442,94.56],[492.67,94.09],[498,95.8],[501.2,99.88],[512.63,124]];
export const elmSouth=[...alongLane([garageKerb[0],[74.59,-3.33],[74.13,-3.62],[73.87,-4.18],[73.76,-5.13]]),
  [437.91,105.61],[444.27,104.13],[491.29,103.2],[493.45,104.56],[505.13,127.61]];
export const elmRoad=[...elmNorth,...elmSouth.slice().reverse()];
export const smithRoad=alongLane([...collegeKerb,...garageKerb,...practiceKerb.slice().reverse()]);
const edge=alongLane([[2.1,6.02],[4.94,7.95],[60.42,7.95],[63.04,5.76],[100.5,5.76]]);
export const green=[[371.89,48.21],[373.08,46.15],[374.94,44.57],[377.77,44.32],[380.29,45.22],
  [383.77,47.43],...edge,[405.98,137.91],[369.65,124],[367.92,120.46],[368.87,103.6],[370.29,80.81]];
export const smithFootway=[[368.16,48.1],[369.44,40.01],[377.49,36.5],[389.04,41.22],
  smith.xy(0,-.5),smith.xy(154,-.5),smith.xy(205,-2),smith.xy(205,3.52),smith.xy(154,5.76),
  ...green.slice(0,11).reverse()];
// Use the actual end points of the two driveway kerbs. The flare is
// wider at the street than the 6 m opening between the gates.
export const driveNorth=[clinicDrive[13],...alongLane([[102.95,7.63],[102.69,5.88],[102.11,4.69],[100.94,3.71],practiceKerb[5]])];
export const driveSouth=[clinicDrive[14],...alongLane([[109.05,7.92],[109.47,5.82],[110.36,4.38],[111.41,3.66],practiceKerb[6]])];
export const driveMouth=[...driveNorth,...driveSouth.slice().reverse()];
// The planting bed lies just inside the car park frontage, parallel
// with the pavement. Keep the dropped crossing clear to its north.
export const garageBed=alongLane([[83.21,-6.13],[91.92,-6.13]]);
// The mouth of the junction curves away from the main parking axis.
// Both rows of crossing studs terminate at the same pair of dropped kerbs.
export const smithCrossing=line([380.89,41.81],[386.26,29.45]);
export const crossingU=81.23;
export const lanePads=[[crossingU,4.34],[crossingU,-4.24],[101,4.91],[111.07,4.88],[63.05,-5.4],[76.52,-5.39]];
// Grove Street cross sections [z, west kerb, hatch left, hatch right, east kerb].
// The two bus stops are staggered. The road tapers past the second stop.
export const sections=[
  [47.1,350.09,358.82,360.62,369.62],[54.18,349.91,358.53,360.74,369.27],
  [80,349.22,358.09,361.29,367.89],[100,349.05,357.32,360.16,366.45],
  [115,349.21,356.87,359.31,365.4],[131.6,349.41,355.92,357.83,363.88],
  [142.7,349.96,355.99,358.28,362.83],[152.69,350.04,355.8,358.12,361.91],
  [164.19,349.89,355.21,357.62,361.25],[184,348.36,354.11,356.24,359.74],
  [198,347.29,353.19,353.19,358.66],[217.29,345.81,351.52,351.52,357.24]];
export function section(z){
  const i=sections.findIndex(row=>row[0]>=z);
  if(i<=0)return sections[i===0?0:sections.length-1];
  const a=sections[i-1],b=sections[i];
  return a.map((x,j)=>x+(b[j]-x)*(z-a[0])/(b[0]-a[0]));
}
export const westKerb=sections.map(([z,x])=>[x,z]);
export const eastKerb=sections.map(([z,,,,x])=>[x,z]);
export const groveLamps=[
  ...[56.74,89.61,118.48,156.39,184.31].map(z=>[section(z)[1]-.58,z,1.617]),
  ...[59.98,92.85,112.32,144.03,164.92,187.55].map(z=>[section(z)[4]+.58,z,-1.645])
];
export const groveStops=[
  {name:'Brownlow Hill',x:347.93,z:82.63,yaw:Math.PI/2-.0085,start:71.13,end:92.4,side:1},
  {name:'Smithdown Lane',x:365.57,z:122.74,yaw:-Math.PI/2-.094,start:110.72,end:131.26,side:-1}
];
export const stopArea=({start,end,side})=>{
  const edge=z=>section(z)[side===1?1:4];
  const set=[start,...sections.map(s=>s[0]).filter(z=>z>start&&z<end),end];
  return [...set.map(z=>[edge(z)+side*.11,z]),...set.reverse().map(z=>[edge(z)+side*2.93,z])];
};
// A shallow grassy rise inside the fork. Share this profile between
// the mesh, walking height and tree bases. The surrounding roads are level.
export const bank=line([380.16,65.6],[381.16,65.42]);
export const bankProfile=r2=>1.17*Math.max(0,1-r2)**2;
export function smithBank(x,z){
  if(x<369||x>392||z<49||z>82)return 0;
  const dx=x-380.16,dz=z-65.6,c=Math.cos(bank.angle),s=Math.sin(bank.angle);
  return bankProfile(((dx*c-dz*s)/8.25)**2+((dx*s+dz*c)/15.16)**2);
}
export const smithMap=[
  [smithFootway,'#e0dcd2'],[green,'#88ad83'],[smithRoad,'#fffefa'],[elmRoad,'#fffefa'],
  [[...westKerb,...eastKerb.slice().reverse()],'#fffefa'],[driveMouth,'#c5c3bf'],
  ...groveStops.map(s=>[stopArea(s),'#c89483']),
  ...groveStops.map(({x,z})=>[[[x-.76,z-2],[x+.76,z-2],[x+.76,z+2],[x-.76,z+2]],'#526977'])
];
