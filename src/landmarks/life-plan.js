export {formA} from './research-plan.js';
import {forecourt} from './research-plan.js';
import {edge,throat,loading,itEntry,parkingEntry,crownSides,kerb} from './crown-plan.js';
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
export const westLink=[[-14.67,.39],[-8,.39],[-8,.91],[.1,.91],[.1,17.55],[-5,17.1],[-5,6.47],[-14.67,6.47]];
// Separate ground and high-level outlines so a pedestrian can walk under
// the cantilevers and a flight landing finds the appropriate roof.
export const theatreBases=[northHall,southHall].map(p=>{
  const cx=p.reduce((a,q)=>a+q[0],0)/p.length,cz=p.reduce((a,q)=>a+q[1],0)/p.length;
  return p.map(([x,z])=>[cx+(x-cx)*.844,cz+(z-cz)*.808]);
});
export const spine=[[0,0],[lab.len,0],[lab.len,17.76],[0,17.76]];
export const southWing=[[4.54,17.76],...lightwell,[56.82,17.76],[56.82,41.54],[4.54,41.54]];
export const plinth=[[6.42,17.76],...lightwell,[55.44,17.76],[55.44,39.52],[6.42,39.52]];
export const lifeVolumes=[
  [spine,roof.lab],[plinth,4.12],[southWing,roof.south,3.75],[westLink,9.61],
  ...theatreBases.map(r=>[r,3.21]),[northHall,roof.theatre,3.18],[southHall,roof.theatre,3.18]
].map(([ring,h,minHeight])=>({rings:[ring.flatMap(q=>lab.xy(...q))],h,minHeight}));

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
export const rossBays=line([241.11,-97.14],[260.38,-94.92]);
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
  [301,-100],[243,-110],[242,-150],[235,-152.7],[215.3,-161],
  [215.3,-132.3],[227.9,-114.3],[220,-109],[212.9,-97],[205,-108],[204,-104]];
// Swept corners leave the full width of the cobbled mouth open at
// Crown Street. The two lanes reunite behind the pedestrian island.
export const returns=[
  [[5.9,0],[6.91,.265],[7.82,.59],[8.51,1.26],[8.98,2.18],[9.32,3.45],[9.49,6.65],[9.63,10.7]],
  [[27.5,0],[26.42,.26],[25.52,.61],[24.84,1.31],[24.43,2.21],[24.18,3.45],[24.14,6.65],[24.06,9.8]]
].map(r=>r.map(([s,d])=>kerb(s,1,d)));
const northJoin=[241.88,-82.08],southJoin=[240.2,-75.38];
export const gateSetts=[
  ...edge(throat.a,throat.b),...returns[1].slice(1),[229.5,-77.18],[234.14,-76.13],southJoin,
  northJoin,[226.83,-85.84],...returns[0].slice(1).reverse()
];
export const innerDrive=[southJoin,[249.3,-73.34],[250.11,-67.26],
  [259.27,-66.37],[260.85,-68.75],[307.69,-63.48],[309,-68.47],[305.63,-74.07],[299.24,-71.16],
  [262.15,-75.35],[254.64,-78.99],northJoin];
export const entranceLane=[...gateSetts.slice(0,-(returns[0].length+1)),...innerDrive.slice(1),
  ...gateSetts.slice(-returns[0].length)];
export const service=[...edge(88,114,1,2.75),[279.96,-2.72],[284.05,1.88],[289.92,-1.66],
  [288.47,-5.51],[322,-3],[330,-34],[341,-36],[341,-43],[310,-47],[256,-39]];
export const loadingLane=[...edge(loading.a,loading.b),[267.53,2.14],[280.44,-5.86],
  [316.22,-2.92],[317.32,-3.72],[321.45,-38.36],[315.82,-39.07],[312.37,-9.48],
  [311.21,-8.41],[280.59,-12.28],[278,-11.89],[263.78,-3.27]];
export const itDrive=[...edge(83,108,-1,2.75),[248.7,6.19],[245.21,5.54],[238.18,7.58],[235.91,-16.48]];
export const itLane=[...edge(itEntry.a,itEntry.b,-1),[249.88,4.04],[242.57,5.17],[239.91,.8],[245.62,-2.81],[247.49,-2.92]];
export const parkingLane=[...edge(parkingEntry.a,parkingEntry.b,-1),[221.18,-49.32],[220.25,-49.38],[218.16,-48.27],
  [215.45,-47.46],[211.92,-46.55],[206.13,-46.03],[205.74,-50.52],[211.36,-51.03],
  [211.8,-52.19],[214.9,-54.48],[216.46,-56.66]];
export const delivery=[[278.31,-6.83],[287.99,-7.47],[289.92,-1.66],[284.05,1.88],[279.96,-2.72]];
export const westPath=[...edge(15.55,18.79,-1,2.7),[189.83,-68.98],[189.68,-71.41]];
export const approaches=[entranceLane,loadingLane,itLane,parkingLane];
export const itFront=line([214.4,23],[239.5,20.7]);
export const itWalk=[[10.11,0],[15.1,0],[15.1,4.36],[10.11,4.36]].map(p=>itFront.xy(...p));
export const crownPaving=[court,service,itDrive,itWalk,westPath,...approaches,...crownSides].map(p=>({k:'paving',rings:[p.flat()]}));
export const lawn=[[273,-94.93],[284.5,-93.58],[294.23,-86.7],[294.84,-85.36],[294.06,-82.48],[290.86,-77.52],[270.86,-79.94]];
// Keep the generated lamps and planting out of the loading bays, and
// the middle of the two adjacent carriageways on Grove Street.
export const groveMedian=[[352,22],[363,-116],[386,-107],[375,22]];
// One envelope avoids the even-odd holes where a drive crosses a pavement.
const street=[...edge(-104,125,1,4.15),...edge(125,-104,-1,7.6)];
const managedAreas=[forecourt,court,service,itDrive,groveMedian,street,parkingLane,westPath];
export const inCrown=(x,z)=>x>130&&x<390&&z> -187&&z<25&&managedAreas.some(r=>inside([r],x,z));
export const treeRow=[4.45,10.34,16.53,22.76,28.88,35.33,41.42,47.61];
// Keep the square tree wells centred on the trees as the kerb curves.
export const wellTrees=[[1.48,5.6,.9],[6.67,6.04,.69],[5.16,11,.61],[29.24,5.61,.96],[35.96,5.38,1.03]];
export const crownTrees=[
  ...treeRow.map((x,i)=>[...lab.xy(x,-5.02),0,1.07+.13*Math.cos(5*i),1.55+.19*Math.sin(4*i)]),
  [279.5,-84.66,0,1.14,1.54],[265,-87.73,0,.93,1.26],
  [244.7,-35.28,3,1.72,1.91,0xaec4ac],[249.1,-30.3,3,1.68,2.05,0xb4c3aa],[252.32,-24.13,3,1.8,1.94,0xb4c7a9],
  [253.36,-20.35,0,1.28,1.67],[304.7,4.58,3,1.72,1.31,0xb5cbbb],[308.12,9.83,0,1.95,1.74,0xb7c8b7],
  [313.84,2.5,3,1.57,1.27,0xcfd3ac],[302.1,11.8,3,1.48,1.56,0xb6cbb9],
  // Older broadleaf canopy on the car park side. Smaller street trees
  // break up the open setts in front of the raised Duncan terrace.
  [178.9,-93.43,2,1.08,1.28,0x99b08c],[182.65,-88,2,1.08,1.22,0x94b697],
  [175.76,-99,3,1.056,.869,0x82a98b],
  ...[[-93,1.57,1.64],[-81,1.71,1.9],[-71,2,1.9],[-57,2.07,2.22],[-46,1.81,1.84],
    [-33,2.07,2.15],[-23,1.86,1.62],[-5,1.36,1.27],[3,2.41,2.34],[12,2.76,2.44],
    [21,2.45,2.36],[29,2.45,2.32],[47,2.17,1.92],[54,2.34,2.27],[63,2.13,2.21],
    [70,1.98,1.89]].map(([s,w,h],i)=>[...kerb(s,-1,3.81+.54*Math.cos(i*3.71)),3,w,h,[0xabbfa7,0xa4c3b2,0xb4c6ac][i%3]]),
  ...wellTrees
    .map(([s,d,k])=>[...kerb(s,1,d),2,k*.862,k,0xa3b89a]),
  ...[[283,-130],[292,-126],[300,-122],[310,-119],[318,-114],[327,-110],[336,-105],[343,-99]]
    .map(([x,z])=>[x,z,0,1.42,2.01])
];
export const courtBays=Array.from({length:16},(_,i)=>6.28+i*2.56);
export const courtCars=[
  ...courtBays.flatMap((x,i)=>[0,2,5,6,10,13].includes(i)?[]:
    [[...lab.xy(x,-9.06),lab.angle+(i%3===1?1:-1)*Math.PI/2,[3,7,4,0,1,5,6][i%7]]]),
  ...[0,1,2,4,6].map((j,i)=>[...rossBays.xy((j+.5)*2.68,2.52),rossBays.angle+Math.PI/2,[1,6,4,7,5][i]]),

  [312.75,-32.45,1.45,6],[311.72,-22.31,1.46,3],[242.98,-.12,.56,5]
];
