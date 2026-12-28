import {mount,vernonRoad,vernonMap,vernonName,vernonStops} from './vernon-plan.js';
import {lowHillNorthAreas,lowHillNorthGround,lowHillNorthStops,lowHillNorthStreet,lowHillNorthTrees} from './lowhill-north.js';
import {groveTrees} from './grove-bank.js';
import {line} from './exterior.js';
import {groveX} from './paddington-plan.js';

// The fork of West Derby Street is also the end of its two-way section.
// Use the same normal on both sides so the pavement runs into the flare.
const join=line([251.4,-160.7],[293.3,-143.8]);
const notch=d=>join.xy(join.len,d);
export {mount};
const g=(z,d)=>[groveX(z)+d,z];
export const north=[notch(-5.5),[300,-147.53],[323,-139.72],[330.34,-137.63],[334.95,-137.37],
  [339.52,-137.71],[343.22,-138.53],[347.51,-139.95],[350.85,-141.5],[356,-144.93],
  [359.31,-148.34],[362.12,-152.61],[363.85,-157.1],[365.89,-178.2]];
export const east=[[392.12,-177.2],[390.83,-162.4],[390.81,-157.75],[391.39,-152.15],
  [392.88,-147.59],[394.78,-143.62],[398.99,-137.48],[404.09,-132.29],[410.2,-128.47],mount.xy(44,-20.5)];
export const west=[notch(5.5),[300.06,-135.1],[314.42,-128.38],[323.8,-124.05],[340.18,-117.19],
  [345.43,-114.63],[349.32,-112.61],[352.73,-110],[355.72,-106.95],[357.45,-104.13],[359.43,-99.52],g(-94,-10)];
export const hotel=[g(-72,10.34),[379.97,-78.76],[381.41,-83.5],[383.71,-87.94],[386.42,-91.06],
  [389.76,-93.63],[394.62,-96.21],[399.43,-97.62],[404.43,-98.01],[410.04,-97.77],mount.xy(44,5.89)];
export const islands=[
  [[337.86,-124.25],[356.21,-120.21],[359.88,-119.18],[360.29,-118.57],[360.03,-115.94],[359.25,-114.93],
    [355.4,-115.56],[337.81,-121.65],[337.37,-122.52],[337.44,-123.78]],
  [[349.91,-134.31],[357.85,-139.84],[358.65,-139.69],[359.94,-131.14],[359.66,-130.86],[350.19,-133.32]],
  [[373.2,-177.78],[371.84,-157.12],[370.62,-142.65],[371.25,-137.2],[372.24,-130.18],[372.81,-129.13],
    [373.78,-129.18],[374.25,-129.84],[375.07,-148.89],[376.77,-177.59]],
  [[384.28,-146.64],[385.02,-146.61],[385.69,-145.42],[390.73,-136.76],[401.12,-123.98],
    [400.74,-122.55],[400.19,-122.21],[384.51,-125.08],[383.82,-125.69],[383.62,-137.92]],
  [[370.66,-102.67],[372.25,-102.4],[373.07,-101.81],[372.34,-90.34],[371.52,-89.85],
    [370.21,-90.05],[369.89,-90.59],[370.21,-101.82]],
  [[388.83,-101.46],[378.04,-103.05],[377.1,-103.8],[377.3,-105.44],[378.12,-106.01],
    [389.28,-104.43],[389.59,-103.7],[389.4,-101.93]]
];
export const reserve=[[292.12,-149.63],[308,-155],[325,-147.31],[346,-154],
  [352.57,-161.16],[354.53,-181.05],[371.33,-180.69],[371.91,-149.3],[339.76,-130.84],notch(-9)];
// Return the laboratory lawn along the rear edge of the bus-stop flags.
export const verge=[join.xy(join.len-21,9.1),notch(9.1),[300,-131.74],[314,-124.8],[322,-120.93],[338.48,-114.19],
  [344.18,-111.67],[349.62,-108.4],[353.05,-105.95],[356.43,-101.71],[356.77,-95.24],[355.95,-83.47],
  [341.36,-85.54],[337.18,-81.63],[326,-101],[294,-118],[268.06,-123.29]];
export const lawn=[[335.36,-141.53],[342.36,-143.15],[348.65,-145.21],[354.37,-150.02],[357.76,-154.98],
  [358.38,-161.31],[353.24,-161.91],[347.88,-153.04],[335.41,-144.07]];
export const carriageway=[...north,...east,...hotel.slice().reverse(),...west.slice().reverse()];
export const crossings=[
  [[350.16,-141.18],[353.61,-135.64]],[[355.38,-132.17],[353.13,-119.11]],[[352.06,-116.72],[350.32,-111.86]],
  [[358.98,-136.68],[371.25,-136.52]],[[374.52,-139.92],[384.12,-139.8]],[[387.52,-142.21],[398.85,-138.12]],
  [[359.32,-99.86],[370.17,-99.71]],[[372.57,-96.36],[383.83,-95.18]],
  [[388.92,-124.18],[386.73,-104.79]],[[386.56,-101.79],[387.57,-91.99]]
];
export const ids=[];
export const trees=[...groveTrees,
  ...[[551,-107],[558,-105],[564,-104],[562,-112],[556,-114],[567,-118],[576,-140],
    [588,-108],[599,-107],[604,-127],[617,-138],[644,-106],[651,-103],[616,-111]]
    .map(([x,z],i)=>[x,z,2,.65+.12*Math.cos(i),.91+.12*Math.sin(i)]),...lowHillNorthTrees.map(([x,z,s])=>[x,z,2,s,s*1.19]),[344.8,-145.73,2,.63,.84],[358.17,-163.53,2,.71,.92],
  ...[[395.66,-174.81],[395.27,-168.43],[395.32,-162.02],[395.94,-155.8],
    [397.81,-149.04],[400.59,-143.41],[404.11,-138.32],[408.19,-133.81],
    [413.16,-130.27],[418.26,-127.36],[424.04,-124.93]].map(([x,z],i)=>[x,z,2,.76+.05*Math.cos(i),.97]),
  ...[55,61.7,68,74.1,80.3,86.4,92.9,99.4,106.1,112.7,119.1,125.3,132,138.6,145,151.1,157.42,164.01,170.58]
    .map((u,i)=>[...mount.xy(u,-23.76-.41*Math.sin(i)),2,.68+.06*Math.cos(i*1.34),.88+.1*Math.cos(i)])];
export const stops=[
  ['Low Hill',329.53,-131.16,-1.836,.11,'road fork hospital junction Mount Vernon Road'],
  ['Minshull Street · north crossing',356.28,-100.72,-1.614,.215,'Grove Street traffic signals north pedestrian refuge'],
  ['Novotel · north corner',390.55,-91.26,-2.236,.374,'Novotel hotel street corner Mount Vernon Road'],
  ...lowHillNorthStops,...vernonStops,
  ['Mount Vernon Road',...mount.xy(64,-16.5),-1.72,.08,'A5047 sandstone retaining wall Hall Lane'],
  ['Minshull Street · laboratory bank',356.84,-47.74,1.55,.12,'Grove Street A5048 NMR Biosciences trees'],
  ['West Derby Street · Biosciences',347.91,-110.27,2.206,.116,'terracotta laboratories road frontage']
];
export const mapAreas=[...lowHillNorthAreas,...vernonMap,[reserve,'#f1efe8'],[verge,'#86a678'],[lawn,'#86a678'],[carriageway,'#d1cfc6'],
  ...islands.map(p=>[p,'#a1acb3']),...crossings.map(([a,b])=>{
    const f=line(a,b);return [[[0,-1.4],[f.len,-1.4],[f.len,1.4],[0,1.4]].map(v=>f.xy(...v)),'#e5e2dc'];
  })];
export const lowhillPaving=lowHillNorthGround.concat([vernonRoad,[[397,-172],[440,-180],[552,-182],[552,-70],[420,-82],[386,-131]],reserve,carriageway,[...west,[357.79,-77.3],[341,-92],[302,-124.56],notch(9)],
  [...hotel,[445,-77],[380.49,-70.94]],[[381,-172],[400,-169],[432,-120],[422,-88],[371,-95]]]
  .map(p=>({k:'paving',rings:[p.flat()]})));
export function streetName(x,z){
  // The A5048 becomes Grove Street at Brownlow Hill.
  if(z>=-106&&z<20&&Math.abs(x-groveX(z))<11.75)return 'Minshull Street';
  if(z< -177.2)return lowHillNorthStreet(x,z);
  const road=vernonName(x,z);
  if(road)return road;
  if(x<293.25||x>557||z> -65)return;
  if(z> -96.8)return;
  if(x>355&&x<401&&z< -106)return 'Low Hill';
  if(x>353&&x<390&&z>=-106)return 'Minshull Street';
  if(x<=357&&Math.abs(z+143.8-.405*(x-293.3))<14.51)return 'West Derby Street';
}
