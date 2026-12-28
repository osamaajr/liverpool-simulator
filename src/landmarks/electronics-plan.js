import {line} from './exterior.js';

// Metres along Brownlow Hill from the west corner of Block B. Negative
// offsets run towards the Crown Street staff car park.
export const blockB='w68095305',electronicsLink='w444307474';
export const frontage=line([131.8,29.8],[189.8,23.3]);
export const width=frontage.len;
export function rectangle(x,z,X,Z){
  return [[x,z],[x,Z],[X,Z],[X,z]].map(p=>frontage.xy(...p));
}
export function localPoint(x,z){
  const c=Math.cos(frontage.angle),s=Math.sin(frontage.angle);
  return [(x-131.8)*c-(z-29.8)*s,(x-131.8)*s+(z-29.8)*c];
}

// Rectangles share seams. The hall and the long, single-storey labs
// enclose a much lower service spine, visible from the upper windows.
export const electronicsRoofs=[
  [0,-11.75,width,0,14.59],
  [2.12,-46.48,16.44,-11.75,10.76],
  [16.44,-46.48,22.05,-11.75,3.06],
  [22.05,-46.48,40.6,-11.75,4.27],
  [40.6,-46.48,width,-11.75,4.76]
];
export const bridge=[-6.94,-5.71,0,-2.98,7.87],soffit=4.47;
export const entryU=19.23,storeU=4.93;
export const rampDepth=3.04,rampHeight=.157;
export function rearLevel(x,z){
  if(x<142||x>148||z< -23||z> -18)return;
  const [u,v]=localPoint(x,z);
  if(Math.abs(u-entryU)>1.52||v< -46.48-rampDepth||v> -46.45)return;
  return Math.min(rampHeight,rampHeight*(v+46.48+rampDepth)/rampDepth);
}

// Replace the last automatic parking row with the observed row parallel
// to the lab wall. Leave both doors, the service lane and the turn clear.
export const lastRow=57.75;
export const bays=[];
for(const [start,count] of [[8.6,3],[24.25,12],[67.7,5]]){
  for(let i=0;i<count;i++){
    const u=start+2.54*i;
    bays.push([u,-50.11,(i+count)%2?1:-1,[3,0,7,6,null,1,2,5,3,8,4,2][(i+count)%12]]);
  }
}
export function electronicsApron(x,z){
  const [u,v]=localPoint(x,z);
  return u> -5&&u<108&&v> -lastRow;
}
export const compound=[65.03,-37.92,76.98,-5.78];
export const plant=[width,-10.73,64.88,1.84];
export const posters=[65.03,78.92,4.32];
export const electronicsTrees=[
  [69.74,-.38,2,.86,.96],[79.52,.43,1,.97,1.12],[79.77,-6.38,2,.57,.81],
  [3.16,-50.42,0,1.14,1.26],[56.29,-52.28,0,1.24,1.36],
  [81.65,-44.87,0,1.29,1.37],[88.08,-46.68,1,1.18,1.31],[94.3,-46.04,0,1.23,1.38]
].map(([x,z,...style])=>[...frontage.xy(x,z),...style]);
export const electronicsMap=[
  [rectangle(-6.4,-46.49,2.12,4.76),'#e6e2d8'],
  [rectangle(0,0,82.7,5.33),'#e6e2d8'],
  [rectangle(width,-46.55,83.08,1.98),'#cdcac0'],
  [rectangle(58.64,-44.7,64.58,-11.17),'#e8e7e0'],
  [rectangle(...compound),'#c8b29b'],[rectangle(...plant),'#798594'],
  [rectangle(65.04,-5.78,80.8,4.29),'#87a97c']
];
