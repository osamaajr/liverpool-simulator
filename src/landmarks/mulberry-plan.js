import {line} from './exterior.js';

// Distances across and along the service lane, with its origin at the
// junction between the two car parks. +z runs towards Oxford Street.
export const aisle=line([24,229.9],[120.5,238.76]);
export const northHall=line([-44.1,266.3],[-11.7,269.1]);
export const eastHall=line([8.8,267.9],[5.9,300.1]);
export const hallHeight=14.34;
const {xy}=aisle;
export const parkingRows=[
  // x and z of first bay, pitch, car variants in order. Dots are empty bays.
  // Keep the eastern end of the west lot clear for the yellow boxes.
  [-34.24,-5.58,2.46,'14651307841'],
  [-31.78,4.45,2.46,'3.2847.165'],
  [-34.24,9.29,2.46,'817215.3670'],
  [8.44,-5.64,2.53,'6.3170582.41675'],
  [7.02,4.63,2.53,'37280.5716315.280'],
  [15.28,14.08,3.02,'710328.5461']
];
export const laneBays=[60.7,63.62,66.54,69.46,72.38,77.76,80.68,83.6,86.52,89.44];
export const lotCars=new Map([[42729334,[]],[24729848,[]]]);
export const laneCars=[];
const half=Math.PI/2;
function car(x,z,a,i){return [...xy(x,z),aisle.angle+a,i]}
parkingRows.forEach(([x,z,step,cars],row)=>{
  const fleet=lotCars.get(row<3?42729334:24729848);
  [...cars].forEach((ch,i)=>{
    if(ch!=='.')fleet.push(car(x+step*i,z,row===5?1.01:half+((i+row)%3?0:Math.PI),Number(ch)));
  });
});
for(const [i,z] of laneBays.entries())if(i!==3&&i!==6)laneCars.push(car(-5.54,z,.39+(i===2?Math.PI:0),[2,5,1,4,6,7,3,4,1,3][i]));
for(const [i,z] of [-1.64,1.01,3.66].entries())lotCars.get(24729848).push(car(52.1,z,Math.PI,[5,8,1][i]));

const ring=(f,coords)=>coords.map(p=>f.xy(...p));
export const courtBase=ring(northHall,[[-1,10],[42.5,10],[43,31],[38.2,31.8],[29,42],[0,43]]);
export const westLot=ring(aisle,[[-41,-8.32],[-3,-8.32],[-3,15.33],[-40,15.33]]);
export const eastLot=ring(aisle,[[3,-8.43],[54.92,-8.43],[54.92,16.84],[3,16.84]]);
export const lane=ring(aisle,[[-3.01,-13],[3.01,-13],[3.01,107.2],[-3.01,107.2]]);
export const angled=ring(aisle,[[-8.78,57.8],[-2.97,57.8],[-2.97,92.46],[-8.78,92.46]]);
export const garden=ring(northHall,[
  [5.76,15.34],[19.5,15.34],...Array.from({length:21},(_,i)=>{
    const a=Math.PI*i/20;return [19.5+14.08*Math.sin(a),28.13-12.79*Math.cos(a)];
  }).slice(1),[5.76,40.92]
]);
export const mulberryMap=[
  [westLot,'#b9bec3'],[eastLot,'#b9bec3'],[angled,'#b9bec3'],[lane,'#f8f6f1'],
  [courtBase,'#e1dacc'],[garden,'#85a572'],
  [ring(aisle,[[-3,51],[3,51],[3,54.8],[-3,54.8]]),'#a8a5a1']
];
export const mulberryStops=[
  ['Mulberry Court',-35.26,253.94,-2.54,.27,'Chestnut and Vine House halls north block Mount Pleasant'],
  ['Mulberry Court · Garden',...northHall.xy(18.49,36.54),.1,.175,'lawn courtyard Walnut Cypress'],
  ['Mulberry Court · Crossing',...xy(.36,44.71),2.61,.068,'Sports Centre service lane zebra'],
  ['Mount Pleasant · West bays',...xy(-29,0),-1.68,.08,'visitor parking carers'],
  ['502 · East bays',...xy(48.2,-.21),1.47,.067,'parking sports and fitness centre'],
  ['Oxford Street · Mulberry Court',12.76,339.79,.65,.116,'service road Liverpool Student Homes']
];
export const mulberryTrees=[
  // Regular double belt between the parked cars and the halls.
  ...[[-38,17.43,1.56],[-34.3,17.45,1.58],[-30.3,17.1,1.99],[-25.38,17.61,1.47],
    [-20.69,17,1.58],[-16.43,17.49,1.82],[-11.25,16.93,1.67],[-6.93,17.21,1.51],
    [-36.64,22.54,1.96],[-32.48,22.1,1.73],[-28.24,22.63,1.42],[-23.87,22.37,1.56],
    [-19.3,22.48,1.65],[-14.8,22.2,1.65],[-10.06,22.94,1.37],[-6.32,22.49,1.84],
    [-47.2,20.9,1.48],[-52.1,19.21,1.49],[-51,25.63,1.58],[-39.47,27.41,1.53],
    [-16.7,27.22,1.65],[-7.93,29.61,1.53],[-7.85,44.2,1.57],[-7.57,49.02,1.74],
    [-9.18,73.89,1.49],[-8.01,97.49,1.98],[-6.64,103.13,1.72]]
    .map(([u,v,r])=>[...xy(u,v),0,r,r*1.27]),
  ...[[4,21,.87],[4.01,32.5,1.12],[29.26,39.52,.91],[36.02,23.7,.82]]
    .map(([u,v,r])=>[...northHall.xy(u,v),0,r,r*1.22]),
  [-5.98,334.41,0,1.12,1.55],[-15.42,333.6,0,1.16,1.56],[-25.2,332.8,0,1.09,1.66]
];
export function mulberryName(x,z){
  if(z<214||z>342||x< -46||x>79)return;
  const a=Math.cos(aisle.angle),b=Math.sin(aisle.angle);
  const u=(x-24)*a-(z-229.9)*b,d=(z-229.9)*a+(x-24)*b;
  if(u> -41&&u<55&&d> -8.25&&d<16)return u< -3?'Mount Pleasant · Visitor parking':u>3?'502 · East bays':'Mount Pleasant';
  if(z>264&&z<332&&x> -45&&u< -8.65)return 'Mulberry Court';
  if(d>16&&d<107&&u>=-8.65&&u<3.46)return 'Mulberry Court · Sports Centre lane';
}
