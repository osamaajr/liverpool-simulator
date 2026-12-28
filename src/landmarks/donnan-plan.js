import {line} from './exterior.js';
import {lennon} from './lennon-plan.js';
import {joint} from './grove-court-plan.js';

// Grove Street, Oxford Street to the Robert Robinson wing. u runs north
// from the brick gable and d east from the outer face of the light wells.
export const front=line([334.7,322.5],joint);
const at=front.xy;
export const world=p=>p.map(([u,d])=>at(u,d));
export const rect=(a,b,c,d)=>world([[a,b],[c,b],[c,d],[a,d]]);
export const nurseryId='w47122883',yardLot=838986900;
export const nursery=[[376.1,218.6],[380.4,229.9],[394.6,251.1],[384.7,261],[373.3,246.9],
  [369.7,249],[365.4,241.9],[368.3,239.8],[362.6,222.1]];
// Environment Agency 1 m DTM and last-return DSM, tile around E336150
// N390100. Exclude the roof plant when setting the three parapet levels.
export const labs=[
  {name:'Chemistry · Grove Street',h:13.65,ring:[joint,at(94,0),at(94,-2.77),at(65.6,-2.77),
    at(65.6,0),at(50.3,0),at(50.3,-2.77),at(15.72,-2.77),at(15.72,-19.9),[322.3,225.7]]},
  {name:'Donnan Laboratories',h:21.47,ring:[at(15.72,0),[334.7,322.5],[304.3,320.1],at(0,-47.06),
    at(15.72,-47.06),at(15.72,-19.9)]},
  {name:'Donnan · Oxford Street',h:16.39,ring:[[304.3,320.1],[301.5,356.4],[285,355.1],at(0,-47.06)]}
];
// Projected ends are common to the Oxford Street signals and the
// Smithdown Lane road surface. The kerbs taper over the last few metres.
export const south=[45.27,49.61,59.62,62.9].map(x=>lennon.xy(x,-45));
export const north=[[343.22,217.29],[345.81,217.29],[357.24,217.29],[359.82,217.29]];
export const cross=[0,2.76,13.18,15.87];
export const kerb=i=>[south[i],at(-21,cross[i]),at(97,cross[i]),north[i]];
export const ribbon=(i,j)=>[...kerb(i),...kerb(j).reverse()];
export const drive=world([[-9.24,-1],[-9.42,1],[-10.43,2.8],[.08,2.8],[-.68,1],[-.82,-1]]);
export const yard=world([[0,0],[-9,0],[-9,-5],[-28.7,-5],[-34.8,-10.2],[-35.9,-31],[0,-31]]);
export const wall=world([[-9,-.22],[-42.31,-.22],[-44.26,-2.02],[-44.26,-47.4]]);
export const nurseryFence=world([[105,33],[105,16.6],[58,16.6],[57.2,48]]);
// Last straight on the mapped 4.5 m nursery access, beyond the bend.
export const nurseryDrive=line([376,204.3],[396.1,241.6]);
export const driveHead=[[0,-2.25],[0,2.25],[nurseryDrive.len,2.25],[nurseryDrive.len,-2.25]]
  .map(p=>nurseryDrive.xy(...p));
export const inSouthGrove=(x,z)=>z>216&&z<367&&x>(z>318?282:332)&&x<418;
export const roadCars=[
  [[14.74,5],[20.4,3],[26.06,2],[34.76,6],[40.33,7],[46.31,0],[54.87,4],[61.2,3],[73.15,2],[78.77,1],[85,7],[97.19,3]],
  [[-24.23,1],[-18.43,2],[-11.81,5],[.31,0],[6.08,7],[12.26,6],[23.11,2],[28.98,3],[45.68,4],[52.13,7],
    [58.53,5],[65.16,1],[76.95,7],[83.47,0],[89.26,6],[96.17,2]]
].flatMap((row,i)=>row.map(([u,colour],k)=>[...at(u,i?12.08:3.86),front.angle+((k%5===1)!==!!i?Math.PI:0),colour]));
export const yardCars=[[-4,-24.3,3],[-4,-21.3,2],[-18.76,-6.68,6],[-24.3,-6.71,0],[-30.5,-19.3,5]]
  .map(([u,d,k])=>[...at(u,d),front.angle,k]);
export const vans=[[91.22,3.89,0],[35.56,12.06,Math.PI],[-29.55,-13.82,0]];
// The break between the two stands of trees opposite the service yard
// is visible from the street. Keep the path through the clearing open.
export const southGroveTrees=[
  ...[[-12,-3.62,1.83],[-18.97,-3.07,2.16],[-26,-2.97,1.97],[-32.64,-3.7,2.19],
    [-39.46,-3.24,2.27],[-39.8,-9.55,2.08],[-37.52,-16.36,1.8],[-40.55,-23.59,2.06],
    [-39.72,-30.1,1.79],[-40.65,-38.3,1.62],[-39.47,-44.68,1.82],
    [98.86,19.33,1.7],[91.35,20.6,1.37],[75,20.13,1.08],[62.4,19.38,1.41],
    [55.4,18.6,1.84],[51.2,22.01,1.51],[45.34,18.84,2.09],[38.02,20.8,1.92],
    [31.2,18.61,1.67],[25.7,20.84,1.89],[18.2,19.1,2.03],[12.6,23.35,1.69],
    [50.5,28.6,1.55],[42,27.63,1.73],[32.97,29.35,2],[22.73,27.22,1.42],
    [-9.45,24.84,1.96],[-15.84,18.33,1.76],[-22.33,19.67,2.13],[-30.37,20.57,1.64],
    [-37.94,19.73,1.94],[-40.8,28.88,1.77],[-31.36,30.17,1.94],[-19.2,28.39,1.64]]
    .map(([u,d,w])=>[...at(u,d),w]),
  [385,268,1.83],[390,275,1.65],[388,282,2.18],[391,289,1.62],[394,299,1.48],[391,310,1.81],
  [388,321,2.13],[384,327,1.55],[385,336,1.79],[381,346,1.62],[377,354,1.76],[375,362,1.69],
  [398,247,1.27],[402,261,1.93],[406,270,1.68],[413,280,1.93],[415,290,1.77],[411,301,1.85],
  [409,313,1.73],[405,325,1.76],[402,337,1.97],[402,345,1.72],[404,355,1.6],[405,365,1.74]
].map(([x,z,s],i)=>[x,z,i%5===2?2:3,s,s*(.85+.052*(i%4))]);
export const groveSouthMap=[
  [world([[0,0],[-42,-.22],[-44,-2],[-44,-47],[-35,-47],[-35,-31],[0,-31]]),'#78936e'],
  [yard,'#a5a5a3'],[nurseryFence,'#8bab81'],[driveHead,'#cdc8bf'],[ribbon(0,3),'#eeeade'],[ribbon(1,2),'#fffdf7'],[drive,'#aca9a2']
];

// Both ends of the existing street are on the campus datum. Retain the
// measured crossfall, easing the high side into the two level junctions.
export function groveBank(x,z){
  if(x<345||x>=418||z<=216||z>=369)return 0;
  const d=(x-334.7)*.99693+(z-322.5)*.07828;
  if(d<15.75)return 0;
  const fade=Math.min(1,(418-x)/9,(z-216)/7,(369-z)/9);
  const bank=Math.min(1,(d-15.75)/4.85);
  return fade*(.084+bank*(.27+Math.min(.275,(d-15.75)*.013)));
}
