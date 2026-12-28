// OSM 264339741 and aisles 42733277/8. Use the same metre frame as
// Peach Street's dropped kerbs. The aerial predates the new court plinth:
// keep the northern island and the single row against Maths only.
import {inside} from '../geom.js';
import {southPeach,fromPeach} from './peach-plan.js';

export const mathsLot=264339741;
export const mouths=[-40.56,-24.81];
export const bollard=[-37.06,-40.82];
export const island={left:-36.95,right:-4.47,mid:-32.55,depth:4.8,count:14};
export const backRow={z:-47.64,depth:4.8,start:-36.95,accessEnd:-24.95,end:-5.59};
export const carPark=[
  [-37.06,-47.64],[-4.33,-47.64],[-4.33,-42.8],[-3.23,-42.8],
  [-3.23,-38.32],[-4.33,-37.35],[-4.33,-27.75],[-3.23,-27.05],
  [-3.23,-22.57],[-36.44,-22.57],[-37.12,-23.3]
];
export const mathsParkingRing=carPark.flatMap(p=>southPeach.xy(...p));
export const mathsPits=[
  [-44.2,-48.96,1.08,1.4],[-39.19,-49.07,1.38,1.53],
  [-30.38,-55.3,1.53,1.76],[-24.98,-52.73,1.26,1.4],
  [-19.56,-58.55,.8,1.19],[-3.33,-45.63,.91,1.32]
];
export const mathsTrees=mathsPits.map(([u,v,w,h])=>[...southPeach.xy(u,v),3,w,h]);
export const mathsMap=[
  ['paving',[[-53.8,-48],[-37,-48],[-37,-37.45],[-54,-37.45]]],
  ['paving',[[-37,-22.6],[-11,-22.6],[-11,-18.09],[-37,-18.35]]],
  ['grass',[[-51.44,-37.45],[-37.12,-37.45],[-37.12,-18.35],[-51.44,-18.45]]]
].map(([k,ring])=>({k,rings:[ring.flatMap(p=>southPeach.xy(...p))]}));
export function inMathsClose(x,z){
  if(x<102||x>156||z<148||z>207)return false;
  const [u,v]=fromPeach(x,z);
  return u>=-52.3&&u< -2.4&&v> -68&&v< -18.5;
}
export function inMathsLot(x,z){
  if(x<118||x>156||z<173||z>203)return false;
  const [u,v]=fromPeach(x,z);
  return inside([carPark],u,v);
}

// Each cell controls both the linework and the car's transform. The sign
// records which vehicles have reversed in. A zero leaves the bay clear.
export const mathsBays=[];
function row(start,end,z,slots){
  const w=(end-start)/slots.length;
  slots.forEach((slot,i)=>mathsBays.push({x:start+w*(i+.5),z,w,slot}));
}
const {left,right,mid,depth}=island;
row(left,right,mid-depth/2,[6,-2,0,4,-1,0,-7,3,8,-6,0,5,-2,1]);
row(left,right,mid+depth/2,[-3,0,1,-8,5,7,0,2,0,-4,-3,8,6,0]);
const {start,accessEnd,end,z}=backRow;
for(const [i,slot] of [0,-7,0].entries())
  mathsBays.push({x:start+2.4+3.6*i,z:z+2.4,w:2.4,accessible:true,slot});
row(accessEnd,end,z+2.4,[-3,5,0,1,0,-6,8,0]);
export const mathsCars=mathsBays.filter(b=>b.slot).map(({x,z,slot},i)=>
  [x+.029*(i%3-1),z+.052*(i%4-1.5),Math.sign(slot)*Math.PI/2,Math.abs(slot)-1]);
mathsCars.push([-48.95,-46.15,Math.PI,3],[-42.48,-46.15,0,0]);
