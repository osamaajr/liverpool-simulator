import {forecourt} from './research-plan.js';
export {formA} from './research-plan.js';
import {edge,gates,loading,itEntry,parkingEntry,crownSides,kerb} from './crown-plan.js';
import {inside} from '../geom.js';
import {line} from './exterior.js';

// OSM way 236634927. u goes east along the high lab block, v faces
// Brownlow Hill. Heights are approximate DSM levels above the courtyard.
export const lab=line([256.5,-57.6],[313.1,-51.3]);
export const lifeDoor=line(lab.xy(-3.25,.91),lab.xy(-4.25,.91));
export const bioFront=line([301.7,-86.8],[311.9,-70.7]);
export const bioDoor=line(bioFront.xy(12.85,0),bioFront.xy(13.85,0));
export const roof={theatre:10.38,lab:19.04,south:15.16,bio:18.32};
export const lightwell=[[20,17.76],[20,31.1],[39.16,31.1],[39.16,17.76]];
export const northHall=[[-22.1,-10.52],[-8.32,-10.52],[-6.02,-4.36],[-7.94,1.73],[-20.74,1.73],[-23.61,-4.21]];
export const southHall=[[-18.54,5.18],[-2.73,5.18],[-.72,10.73],[-2.81,17.28],[-19.12,16.22],[-20.89,10.27]];
export const westLink=[[-14.67,1.5],[-8,1.5],[-8,.91],[.1,.91],[.1,17.55],[-5,17.1],[-5,5.5],[-14.67,5.5]];
// The south elevation stands proud of the red brick base.
export const lifeOutline=[...northHall.slice(0,3),[-7.92,.91],[0,.91],[0,0],[lab.len,0],[lab.len,17.76],
  [55.44,17.76],[55.44,39.52],[6.42,39.52],[6.42,17.76],[.08,17.76],[-2.81,17.28],
  ...southHall.slice(4),southHall[0],[-14.67,5.18],[-14.67,1.73],...northHall.slice(4)];
export const lifeRings=[lifeOutline,lightwell].map(r=>r.flatMap(p=>lab.xy(...p)));

export const lifeApproach=[...lifeDoor.xy(0,8.63),lifeDoor.angle,.139];
export const bioApproach=[...bioDoor.xy(3.31,9.24),bioDoor.angle+.33,.15];
// Door frames are oriented from left to right as seen from the plaza.
// The Ross lobby follows the angled, single-storey part of way 250004872.
export const rossDoor=line([237.25,-133.6],[237.8,-128.2]);
export const duncanDoor=line([217.18,-148.74],[216.3,-161.8]);
export const rossApproach=[...rossDoor.xy(0,7.4),rossDoor.angle,.15];
export const duncanApproach=[...duncanDoor.xy(0,8.6),duncanDoor.angle,.16];
export const landing=.164;
export function lifeLevel(x,z){
  if(x<248||x>260||z< -66||z> -55)return;
  const [a,b]=lifeDoor.xy(0,0),c=Math.cos(lifeDoor.angle),s=Math.sin(lifeDoor.angle);
  const u=(x-a)*c-(z-b)*s,v=(x-a)*s+(z-b)*c;
  if(u< -4.5||u>3.73||v<0||v>5.65)return;
  return approachHeight(v);
}
export const approachHeight=d=>landing-.12*Math.min(1,Math.max(0,(d-2.25)/3.4));

// Reuse the exact footway edges for the court and the service yards.
// The vehicle strips continue across the flags to the lowered kerbs.
export const court=[...edge(-11,54,1,2.75),[246,-44],[254,-57],[312,-52],[318,-75],
  [301,-100],[243,-110],[242,-150],[235,-152.7],[215.3,-161],[215.3,-132.3],[227.9,-114.3],[220,-109],[212.9,-97],[205,-108],[204,-104]];
const [north,south]=gates;
export const entranceLane=[
  ...edge(north.a,north.b),[214.32,-80.99],[218.62,-80.1],[228.61,-77.69],[230.52,-76.9],
  [231.04,-75.85],[226.95,-64.32],...edge(south.a,south.b),[231.3,-57.54],[233.08,-61.67],
  [237.65,-74.18],[238.5,-75.26],[240.2,-75.38],[249.3,-73.34],[250.11,-67.26],
  [259.27,-66.37],[260.85,-68.75],[307.69,-63.48],[309,-68.47],[305.63,-74.07],[299.24,-71.16],
  [262.15,-75.35],[254.64,-78.99],[217.21,-88.06],[210.48,-89.79],[207.18,-91.12]];
export const service=[...edge(88,114,1,2.75),[279.96,-2.72],[284.05,1.88],[289.92,-1.66],
  [288.47,-5.51],[322,-3],[330,-34],[341,-36],[341,-43],[310,-47],[256,-39]];
export const loadingLane=[...edge(loading.a,loading.b),[267.53,2.14],[280.44,-5.86],
  [316.22,-2.92],[317.32,-3.72],[321.45,-38.36],[315.82,-39.07],[312.37,-9.48],
  [311.21,-8.41],[280.59,-12.28],[278,-11.89],[263.78,-3.27]];
export const itDrive=[...edge(83,108,-1,2.75),[248.7,6.19],[245.21,5.54],[238.18,7.58],[235.91,-16.48]];
export const itLane=[...edge(itEntry.a,itEntry.b,-1),[249.88,4.04],[242.57,5.17],[239.91,.8],[245.62,-2.81],[247.49,-2.92]];
export const parkingLane=[...edge(parkingEntry.a,parkingEntry.b,-1),[222.42,-46.75],[221.31,-47.86],[220.19,-47.95],
  [215.45,-47.46],[211.92,-46.55],[206.13,-46.03],[205.74,-50.52],[211.36,-51.03],
  [214.6,-51.99],[218.2,-52.84],[219.21,-53.3]];
export const delivery=[[278.31,-6.83],[287.99,-7.47],[289.92,-1.66],[284.05,1.88],[279.96,-2.72]];
export const westPath=[...edge(15.55,18.79,-1,2.7),[189.83,-68.98],[189.68,-71.41]];
export const approaches=[entranceLane,loadingLane,itLane,parkingLane];
export const crownPaving=[court,service,itDrive,westPath,...approaches,...crownSides].map(p=>({k:'paving',rings:[p.flat()]}));
export const lawn=[[273,-94.93],[284.5,-93.58],[294.23,-86.7],[294.84,-85.36],[294.06,-82.48],[290.86,-77.52],[270.86,-79.94]];
// Keep the generated lamps and planting out of the loading bays, and
// the middle of the two adjacent carriageways on Grove Street.
export const groveMedian=[[352,22],[363,-116],[386,-107],[375,22]];
// One envelope avoids the even-odd holes where a drive crosses a pavement.
const street=[...edge(-14,125,1,3.36),...edge(125,-14,-1,3.36)];
const managedAreas=[forecourt,court,service,itDrive,groveMedian,street,parkingLane,westPath];
export const inCrown=(x,z)=>x>185&&x<390&&z> -171&&z<25&&managedAreas.some(r=>inside([r],x,z));
export const treeRow=[4.45,10.34,16.53,22.76,28.88,35.33,41.42,47.61];
export const crownTrees=[
  ...treeRow.map((x,i)=>[...lab.xy(x,-5.02),0,1.07+.13*Math.cos(5*i),1.55+.19*Math.sin(4*i)]),
  [279.5,-84.66,0,1.14,1.54],[265,-87.73,0,.93,1.26],[227.3,-69.86,0,.65,1.13],
  [244.7,-35.28,0,1.49,1.87],[249.1,-30.3,0,1.42,2.05],[252.32,-24.13,0,1.56,1.91],
  [253.36,-20.35,0,1.28,1.67],[303.3,5.2,0,1.89,2.25],[309,7,0,2.07,2.46],
  [313.84,2.5,0,1.63,1.89],[302.1,10.4,0,1.53,1.94],
  ...[0,7,13].map(s=>[...kerb(s,-1,5.19),0,1.27,1.59]),
  [349,-91,0,1.04,1.44],[348.4,-81.52,0,.8,1.21],[348.24,-68.46,0,.74,1.23],
  [346.15,-51.9,0,.72,1.22],[344.67,-36.3,0,.91,1.4],[343.4,-16.55,0,1.02,1.43],
  ...[[283,-130],[292,-126],[300,-122],[310,-119],[318,-114],[327,-110],[336,-105],[343,-99]]
    .map(([x,z])=>[x,z,0,1.42,2.01])
];
export const courtBays=Array.from({length:16},(_,i)=>6.28+i*2.56);
export const courtCars=[
  ...courtBays.flatMap((x,i)=>[0,2,5,6,10,13].includes(i)?[]:
    [[...lab.xy(x,-9.06),lab.angle+(i%3===1?1:-1)*Math.PI/2,[3,7,4,0,1,5,6][i%7]]]),
  ...[242.42,245.09,247.76,253.1,255.77,258.44].map((x,i)=>[x,-94.89+(x-242)*.115,1.46,[1,6,4,7,5,0][i]]),
  [322.77,-34.92,1.45,6],[285.31,-2.42,2.11,3],[242.98,-.12,.56,5]
];
