import {line} from './exterior.js';

// Origin at the south-east corner of the reading room. The x axis runs
// out into the car park. Positive z is towards Electrical Engineering.
export const libraryRear=line([115.4,-12.7],[153.7,-15.7]);
const c=Math.cos(libraryRear.angle),s=Math.sin(libraryRear.angle);
export const rearPoint=(x,z)=>[(x-115.4)*c-(z+12.7)*s,(x-115.4)*s+(z+12.7)*c];
export const toCampus=ring=>ring.map(p=>libraryRear.xy(...p));

// The original strip stops at the end of the library wing. The grass
// continues round that corner, up to the paving under the EEE link.
export const lawn=[[-45.16,8.38],[-10.42,8.38],[-10.42,-.06],[3.94,-.06],
  [5.72,19.84],[-35.33,20.19],[-35.33,18.32],[-45.16,18.32]];
export const westPath=[[-45.23,12.42],[-32.18,12.42],[-32.18,14.57],[-45.23,14.57]];
// Underlap both runs of flags where the passage turns into the lab apron.
export const court=[[-.12,-38.48],[-.12,.05],[3.84,.05],[5.64,19.95],[7.73,19.95],
  [13.18,-2.36],[13.18,-13.51],[46.61,-14.93],[46.61,-49.85],[-10.33,-49.85],[-10.33,-38.29]];
export const lawnTrees=[[1.68,2.85,2,.89,1.03],[2.08,-9.69,0,.67,.83],
  [13.31,-23.42,2,1.06,1.13]].map(([x,z,...rest])=>[...libraryRear.xy(x,z),...rest]);
export const libraryMap=[[lawn,'#87a273'],[westPath,'#dedad1'],[court,'#bab6ad']]
  .map(([ring,color])=>[toCampus(ring),color]);

// Four ranks on either side of the east-west aisle. Reserve a full
// transfer strip beside the first accessible spaces and stagger the ends.
export const stallWidth=2.49,stallDepth=4.8,skew=.034;
export const parkingRows=[
  {x:12.84,z:-16.94,n:14,open:[2,7,12]},
  {x:12.84,z:-21.74,n:14,open:[0,4,9]},
  {x:14.32,z:-33.53,n:13,open:[1,5,10,11]},
  {x:14.32,z:-38.33,n:13,open:[3,7,12]}
];
export const libraryBays=parkingRows.flatMap(({x,z,n,open},row)=>
  Array.from({length:n},(_,i)=>({
    x:x+i*stallWidth,z:z-skew*i*stallWidth,accessible:i===0&&row!==1,
    model:open.includes(i)?null:[1,5,0,4,7,2,3,0,6,2,8][(i*7+row*3)%11],
    angle:(i+row*2)%3===0?Math.PI/2:-Math.PI/2
  })));
export function inLibraryCourt(x,z){
  const [u,v]=rearPoint(x,z);
  // Reserve the turning head beyond the last row as well. Otherwise
  // automatic parking places cars across the north end of the hatching.
  return u<46.65&&v> -49.85;
}
