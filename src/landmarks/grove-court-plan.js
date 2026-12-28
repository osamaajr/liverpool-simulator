// North is -z. The north Chemistry court and the pedestrian entrance
// share a corner, but the tarmac stops at the fenced laboratory yard.
import {line} from './exterior.js';

export const chemistryId='w42729158',serviceId='w364433123';
export const northId='robinson-north',annexId='robinson-annex',linkId='robinson-link';
export const chemistryIds=[northId,annexId,linkId,serviceId];
export const joint=[342.18,227.24];
// Metres south along the face of the projecting pavilions and west
// towards the garden. The 1 m EA surface profile drops at both ends of
// the lightwell and again over the two wings. Keep the Donnan seam exact.
export const labFrame=line([346.8,168.5],joint);
const point=labFrame.xy;
export const labSection={loading:1.14,start:3.42,well:16.96,endWell:45.5,end:labFrame.len,
  inset:2.62,back:17.86,west:54.7,wing:11.96,pavilion:13.47,centre:13.84};
const {loading,start,well,endWell,end,inset,back,west,wing}=labSection;
export const labOutline=[
  [end,west],[44.8,west],[44.8,back],[17.47,back],[17.47,west],[start,west],
  [start,back],[loading,back],[loading,3.43],[start,3.43],[start,0],[well,0],
  [well,inset],[endWell,inset],[endWell,0]
];
export const northLab=[...labOutline.map(p=>point(...p)),joint,[322.3,225.7]];
export const annex=[[294.54,151.14],[308.42,152.2],[307.5,163.59],[293.62,162.55]];
export const neck=[[299.98,162.98],[303.71,163.26],point(start,43.46),point(start,47.19)];
export const labParts=[[northId,northLab,wing],[annexId,annex,10.47],[linkId,neck,5.17]];
export function splitChemistry(b){
  // Retain the junction and the existing south elevations at the MIF.
  const south=[joint,...Array.from({length:7},(_,i)=>b.rings[0].slice(18+2*i,20+2*i))];
  return [{...b,rings:[south.flat()]},...labParts.map(([id,p,h])=>({id,rings:[p.flat()],h}))];
}
export const courtLane=[[290,137],[295,137],[294.52,143.49],[292.41,148.52],[291.91,156.48],
  [293.4,162.3],[292.54,171.7],[290.35,181.11],[287.86,214.2],[282.74,213.77],
  [284.82,181.34],[280.79,180.99],[281.92,168.21],[284.73,168.37],[286.75,146.37],[289.28,146.55]];
export const apron=[[291.18,157.16],[308.38,152.19],[311.63,152.32],[311.9,149.69],[333.7,151.23],
  [342.37,146.46],[347.82,145.69],[350.17,152.64],[336.54,157.37],[335.08,171.9],[291.8,168.55]];
export const yardGate=[[333.72,151.25],[334.2,156.64]];
export const fence=[[306.68,152.05],[311.67,152.32],[311.9,149.69],yardGate[0]];
export const yardBox=[yardGate[0],[345.51,146.66],[348.52,152.78],yardGate[1]];
export const garden=[[290.76,181.63],point(17.4,17.77),point(44.9,17.77),[288.92,209.03]];
export const lawn=[[292.39,182.99],[319.74,185.1],[318.99,196.52],[291.48,194.48]];
export const gardenWalk=[[285.1,192.9],[322.69,195.85],[322.55,197.39],[285,194.56]];
export const tables=[[302.94,187.69],[309.74,188.19]];
export const groveAccess=[[310.11,92.8],[320.41,105.99],[342.25,146.41],[334.19,150.96],
  [328.94,141.14],[321.61,127.12],[314.91,116.82],[310.59,108.2],[304.93,99.29]];
export const mainPath=[[239.96,124.01],[291.35,113.58],[292.26,117.09],[240.04,127.69]];
export const eastPath=[[294.63,128.19],[331.58,141.05],[333.66,146.29],[292.32,131.63]];
export const stripLawn=[[294.87,141.26],[327.77,143.85],[331.84,146.55],[334.04,150.62],
  [332.23,150.97],[312,149.31],[311.51,151.65],[308.09,151.43],[307.69,149.86],[294,148.95]];
export const entranceLawn=[[333.23,125.37],[347.67,115.12],[348.34,142.83],[342.76,145.73]];
export const approach=[[343.39,143.67],[348.39,141.86],[349.96,142.7],[350.69,152.69],
 [347.97,154.3],[340.94,154.14],[339.64,151.81],[332.52,151.22]];
export const clinicLot=899815133;
export const bays=line([380.18,126.23],[391.68,129.46]);
// Work in the plane of the bay lines. The front and east rows meet
// around a paved nose. Keep the two joins to Smithdown at indices 13/14.
export const bayWidth=2.52,bayDepth=4.8,aisle=1.3,front=1.57;
export const accessible=[aisle,2*aisle+bayWidth];
export const practiceDoors=[377.65,125.37];
export const clinicDrive=[bays.xy(0,front),bays.xy(10.13,front),bays.xy(10.13,6.14),
  [389.43,135.71],[392.1,135.81],[393.83,134.22],[394.36,115.54],[400.23,115.54],
  [398.86,132.44],[399.77,135.76],[403.39,138.12],[420.28,142.51],[424.82,142.36],[430.31,140.72],
  [433.47,145.78],[426.43,147.9],[420.73,148.34],bays.xy(18.98,11.75),bays.xy(18.98,16.83),
  bays.xy(13.86,16.83),bays.xy(13.86,12.02),bays.xy(12.54,12.02),bays.xy(12.54,16.55),bays.xy(0,16.55)];
export const yardApron=[[386.64,109.89],[387.45,94.02],[391.28,94.21],[396.87,107.61],
  [399.34,111.98],clinicDrive[7],clinicDrive[6],[393.22,116.02],[388.27,115.92],[388.56,110.63]];
export const clinicApproach=[[364.16,141.74],[369.1,141.86],[371.19,141.48],[372.82,140.09],
  [373.78,138.35],[375.01,133.21],[374.15,131.72],[372.56,129.92],[373.74,124.09],
  [392.64,129.57],[393.07,115.43],clinicDrive[6],[393.83,134.22],[392.1,135.81],
  [389.43,135.71],clinicDrive[2],clinicDrive[1],clinicDrive[0],clinicDrive.at(-1),[375,144.71],[364.09,144.92]];
export const clinicWalk=[[364.21,141.76],[375.91,144.22],[395.77,149.89],[420.22,156.6],[418.99,159.18],
  [371.81,146.39],[368.76,145.2],[364.04,145.06]];
export const cutting=[[368.26,145.57],[401.56,155.2],[396.28,175.61],[363.82,166.31]];
export const clinicCars=[[...bays.xy(8.9,3.98),bays.angle+Math.PI/2,5],
  [...bays.xy(8.78,14.06),bays.angle-Math.PI/2,0],[...bays.xy(17.68,14.27),bays.angle+Math.PI/2,1],
  [398.19,122.43,1.49,7],[397.71,130,1.49,2]];
export const serviceCars=[[393.28,112.84,-.975,0],[396.44,112.42,-1.062,7]];
export const groveBeds=[
  [[253.48,112.71],[257.19,112.25],1.03,1.47],[[271.06,114.86],[276.48,114.04],1.71,1],
  [[268.93,134.77],[280.27,133.11],.91,1.01],[[288,132.25],[287.09,135.16],1.25,1.36],
  [[276.36,125.24],[284.03,128.23],.82,1.12],[[296.45,132.94],[319.03,141.02],.92,1.24],
  [[296.63,141.92],[322.3,144.1],.96,1.24],[[311.49,148.78],[332.47,150.39],.96,1.62],
  [[319.94,133.37],[324.66,134.08],.83,1.08],[[330.07,142.74],[332.89,148.28],1.41,.61],
  [[328.61,116.63],[332.89,121.88],1.45,.98],[[336.53,117.94],[344.48,113.78],1.23,1.16],
  [[338.21,132.41],[342.14,140.22],1.19,.62],[[320.01,186.24],[319.27,196.37],1.76,2.01],
  [[375.35,143.04],[385.91,146.37],.69,.54]
];
export const courtTrees=[
  [256.73,112.81,1.22],[257.02,125.08,1.47],[282.48,127.83,1.26],[285.4,132.56,1.15],
  [308.74,147.31,.92],[317.06,147.54,1.18],[324.41,146.66,1.06],[329.53,147.57,.82],
  [327.27,110.04,1.65],[331.32,118.71,1.19],[337.01,129.18,1.08],[341.36,138.42,.93],
  [294.79,196.82,1.47],[299.97,197.3,1.63],[312.23,198.78,1.24],
  [368.69,120.87,1.07],[368.11,127.09,1.21],[367.87,135.62,1.13],
  [396.78,91.82,.95],[400.78,99.13,1.03],[404.23,107.74,1.11],[403.28,115.18,.98],
  [402.49,123.06,1.13],[402.63,133.65,.97],[422.74,132.63,1.04],[398.79,149.44,.84],[404.32,150.82,.92],
  [410.65,152.73,.92],[417.5,154.32,.95],[423.14,155.96,.84],[363.1,158.33,1.73],
  [365.92,172.96,1.65],[392.39,177.37,1.41],[405.81,170.29,2.13],[401.38,175.29,1.56]
].map(([x,z,w],i)=>[x,z,w>1.35?3:2,w,w*.92+i%3*.081]);
export const inCourt=(x,z)=>x>240&&x<349&&z>105&&z<211||x>=349&&x<425&&z>110&&z<178;
export const groveCourtMap=[[courtLane,'#d7d6ce'],[apron,'#aaa8a2'],[garden,'#788a6b'],[lawn,'#8ab480'],
  [gardenWalk,'#eeeae5'],[approach,'#c2bdb5'],[clinicApproach,'#e4e0d4'],[clinicDrive,'#c5c3bf'],[yardApron,'#b3b1ad'],[clinicWalk,'#ede9da'],[cutting,'#444c52']];
