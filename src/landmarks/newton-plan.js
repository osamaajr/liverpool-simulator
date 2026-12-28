import {railMap} from './derby-plan.js';
import {line} from './exterior.js';
import {hillFront,newtonCentre} from './brownlow-plan.js';
import {road} from './pembroke-plan.js';

// North to south, in the same coordinates as the two junction models.
// Join the ends at their kerbs, including the slight change of bearing.
const top=road(-224.4+.224*(48.1-9.2),48.1);
const bottom=hillFront.xy(newtonCentre(-41),-41);
export const spine=[top,[-216.7,-204.4],[-207.7,-122.5],[-191.5,-17.2],[-189.3,1.8],bottom];
export function point(z,e=0){
  let i=1;
  while(i<spine.length-1&&spine[i][1]<z)i++;
  const [x,a]=spine[i-1],[X,b]=spine[i];
  return [x+(X-x)*(z-a)/(b-a)+e,z];
}
export const across=line([-202.8,-92.3],[-256.5,-84.8]);
export const way=line([-192.7,24.1],[-241.1,31.5]);
export const access=line([-175.51,29.57],[-119.5,23.47]);
export const flank=[[-182.8,3.3],[-165,8.8],[-137.3,17.7],[-129.4,18.3],[-129.3,21.94],
  [-177.3,27.3],[-181.2,24.33]];
export const flags=(a,b,c,d)=>[point(a,c),point(a,d),point(b,d),point(b,c)];
export const northEnd=top[1],southEnd=bottom[1];
export const terraces=[
  // south end, north end (or left and right as seen from the street), depth, homes
  ['w270881007',[-202.4,-30],[-209.3,-81.4],9.76,10],
  ['w270880994',[-245.7,-76.9],[-240.9,-44.2],10,6],
  ['w270881043',[-233.6,21.4],[-196,16.1],8.51,7],
  ['w270881003',[-193,34.3],[-231,39.2],8.63,7]
];
export const pairs=[
  ['w270880984',[-211,-99.3],[-212.3,-109.7],10.15,true],
  ['w270880996',[-214.5,-117.2],[-215.9,-127.9],9.15],
  ['w270881042',[-217,-132.9],[-218.6,-143.7],8.96],
  ['w270880976',[-219.3,-148.6],[-220.8,-159.2],8.97],
  ['w270881033',[-250.6,-102.8],[-249.5,-94.4],10.93,true],
  ['w270881023',[-252.3,-123.4],[-250.8,-112.6],8.87],
  ['w270880978',[-254.1,-139],[-252.8,-128.2],8.83],
  ['w270881008',[-256.3,-154.3],[-254.9,-143.9],8.73]
];
export const iq='w208567934',dover='w310720831',vet='w237524390';
export const newtonHeights={
  ...Object.fromEntries(terraces.map(([id])=>[id,5.97])),
  ...Object.fromEntries(pairs.map(([id])=>[id,7.83])),
  [iq]:17.16,[vet]:10.05,[dover]:22.6
};
export const newtonIds=Object.keys(newtonHeights);
export function inNewton(x,z){
  return x> -266&&z>northEnd&&z<49&&(x< -176||(x< -127&&z> -6&&z<35));
}
export const gnsMap=[
  ...spine.slice(1).map(([,b],i)=>[flags(spine[i][1],b,-6.25,6.3),'#d7d4c9']),
  ...spine.slice(1).map(([,b],i)=>[flags(spine[i][1],b,-3.4,3.4),'#f6f5ef']),
  [flank,'#aaa8a3'],[flags(-161,-119,5.9,7.55),'#70865c'],
  [[[-195,-88],[-179,-88],[-178,-75],[-194,-73]],'#d6d1c6'],
  ...railMap
];
export function newtonName(x,z){
  if(z>=-252.4&&z<=northEnd&&Math.abs(x+223.9-.111*(z+252.55))<5.2)return 'Great Newton Street';
  if(!inNewton(x,z))return;
  const e=x-point(z)[0];
  if(z<27.6&&Math.abs(e)<6.4)return 'Great Newton Street';
  if(e< -5&&Math.abs(z-24.1+(x+192.7)*.153)<5)return 'Newton Way';
  if(Math.abs(z+92.3+(x+202.8)*.14)<5)return e<0?'Dansie Street':'Pembroke Street';
  if(e>5&&z> -90&&z< -73)return 'Veterinary Teaching Suite';
  if(x> -182&&z>2&&z<32)return 'Brownlow Street';
}
// Short-stay parking by the School, then permit spaces west of
// the veterinary building. Keep wheels off the raised tables.
export const parallel=[[-81,1],[-61.83,2],[-52,0],[-44.61,3],[-34.35,1],[-21.46,6],[10.48,4]];
export const angled=line([-177.4,5.98],[-147.1,15.65]);
// The bays follow the skew sandstone wall. Long axis is across the row.
export const stall=(i,d)=>angled.xy(i*2.6+d*.17,d);
export const visitors=[3,5,-1,0,1,-1,4,7,6,3,2];
// Short parallel bays use the west wall and the return to the gate.
export const wallBays=[
  line([-180.47,10.34],[-178.56,21.92]),
  line([-176.58,24.78],[-165.18,23.55])
];
export const gnsCars=[
  ...wallBays.flatMap((f,i)=>[.25,.75].map((v,j)=>[...f.xy(f.len*v,0),f.angle+j*Math.PI,i*2+j])),
  ...parallel.map(([z,k],i)=>[...point(z,-2.39),1.723+(i%3?0:Math.PI),k]),
  ...visitors.flatMap((k,i)=>k<0?[]:[[...stall(i+.5,2.74),angled.angle-1.403+(i%3?0:Math.PI),k]]),
  ...[[14,1],[20,6],[35,4],[41,0]].map(([s,k],i)=>[...way.xy(s,i<2?-1.82:1.82),way.angle+(i%2?Math.PI:0),k]),
  [-225.48,-247.4,1.682,0],[-223.69,-228.74,1.682,2],
  [-221.96,-215.5,1.682,6],[...point(-182.5,2.46),-1.46,4]
];
export const gnsLot=264210366;
export const vetFront=line([-178.3,-76.5],[-194.3,-74.2]);
export const vetTreeSites=[[15.32,6.25],[14.79,10.04],[12.35,12.29]]
  .map(([u,d],i)=>[...vetFront.xy(u,d),0,i===1?.67:.56,i===1?.94:.82]);
// The projecting lobby, stair and ramp face diagonally across the forecourt.
// The origin is the centre of the sliding doors, positive d towards Pembroke.
const entryPoint=u=>vetFront.xy(4.55+u*Math.cos(.22),6.2+u*Math.sin(.22));
export const vetEntry=line(entryPoint(0),entryPoint(1));
export const landing=.62;
export const mainFlight={start:1.7,count:6,tread:.35,rise:.15,width:4.32};
export const sideFlight={start:7.3,count:4,tread:.355,rise:.16,width:2.1};
export const vetRamp={start:-3.25,end:6.58,left:5.2,right:7.3};
export function rampTop(d,heightAt){
  const {start,end,left,right}=vetRamp;
  const foot=heightAt(...vetEntry.xy((left+right)/2,end));
  return landing+(foot-landing)*(d-start)/(end-start);
}
const [ox,oz]=vetEntry.xy(0,0),cos=Math.cos(vetEntry.angle),sin=Math.sin(vetEntry.angle);
export function vetLevel(x,z,heightAt){
  if(x< -196||x> -178||z< -91||z> -74)return;
  const u=(x-ox)*cos-(z-oz)*sin,d=(x-ox)*sin+(z-oz)*cos;
  const r=vetRamp,f=mainFlight,s=sideFlight;
  if(d<r.start-s.width||u< -f.width/2)return;
  if(d<r.start){
    if(u<=s.start)return landing;
    if(u<s.start+s.count*s.tread)return landing-s.rise*(1+Math.floor((u-s.start)/s.tread));
  }else if(u>=r.left&&u<=r.right&&d<=r.end)return rampTop(d,heightAt);
  else if(u<r.left&&d<f.start)return landing;
  else if(Math.abs(u)<=f.width/2&&d<f.start+f.count*f.tread)
    return landing-f.rise*(1+Math.floor((d-f.start)/f.tread));
}
export const gnsTrees=[
  ...[-163,-157.2,-150.5,-143.1,-136.6,-129.5,-124.4].map((z,i)=>[...point(z,6.76),0,i<4?.644:.79,i<4?1.23:1.04]),
  ...vetTreeSites,
  [-151,32.37,0,1.48,1.61],[-166.8,33.38,0,1.29,1.53],
  [-230.95,-57.2,0,.91,.99],[-232.82,-64.3,0,.85,.93],
  [-234.7,-117.6,0,.91,.93],[-232.42,-124,0,.91,1.04],[-236.6,1.04,0,.91,1.09]
];
