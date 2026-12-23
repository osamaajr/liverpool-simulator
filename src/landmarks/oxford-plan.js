import {flagsY,terraceLevel,shelter} from './terrace-plan.js';
export {school,doors,terraceLevel,flagsY} from './terrace-plan.js';
import {line} from './exterior.js';
import {inside} from '../geom.js';

// The survey puts the push-button crossing at OSM node 534380618.
// Keep eastings along Oxford Street and offsets towards Abercromby Square.
export const crossing=line([77.02,353.44],[142.79,359.45]);
const c=Math.cos(crossing.angle),s=Math.sin(crossing.angle);
export function fromStreet(x,z){
  return [(x-77.02)*c-(z-353.44)*s,(x-77.02)*s+(z-353.44)*c];
}
export const westEnd=-58.85,eastEnd=crossing.len;
export const limits=[westEnd,-49,44,61,eastEnd];
export const radius=4.86;
export function roadEdge(x){
  // The general road mesh follows the simplified centreline. Return to
  // its width and offset before Mulberry Street and the next junction.
  return x< -49?4+(radius-4)*(x-westEnd)/(-49-westEnd):
    x>61?4+(radius-4)*(eastEnd-x)/(eastEnd-61):radius;
}
export const centreOffset=x=>x< -49?-.31968*(-49-x)/(-49-westEnd):x>61?.04884*(x-61)/(eastEnd-61):0;
export const kerb=(x,side)=>centreOffset(x)+side*roadEdge(x);
export const poles=[[-2.33,-5.38],[2.32,5.38]];
export const stopBars=[-3.95,3.88];
export const posts=[-1.08,.78,2.64,4.5];
export const directory=[6.87,-10.84];
export const wood=[[65.5,342.38],[76.45,343.23],[77.76,326.54],[66.81,325.68]].map(p=>fromStreet(...p));
export const lawn=[[84.17,341.01],[90.61,341.38],[91.75,327.46],[85.32,326.93]].map(p=>fromStreet(...p));
// Retain the rounded garden corner and connect to the opening between
// the west terrace and the park without covering the lawn itself.
const curve=Array.from({length:10},(_,i)=>{
  const a=Math.PI*(1+i/18),x=-47.4+4*Math.cos(a),z=-32.3+4*Math.sin(a);
  return fromStreet(137.75+.99647*x-.0839*z,404.2+.0839*x+.99647*z);
});
export const north=[
  [westEnd,-10.14],[-12.56,-10.14],[-12.11,-26.74],[12.55,-27.36],[12.82,-9.25],
  [56.18,-9.91],[eastEnd,-9.89],...limits.map(x=>[x,kerb(x,-1)]).reverse()
];
export const south=[
  ...limits.map(x=>[x,kerb(x,1)]),[eastEnd,8.75],...curve.slice().reverse(),
  [13.66,22.56],[-2.11,22.56],[-2.13,8.14],[-3.6,8.14],[-20.93,8.26],
  [-21,11.72],[-31.81,11.72],[-31.81,10.53],[westEnd,10.53]
];
export const eastWalk=[[eastEnd,-9.89],[117.98,-10.07],[118,-4.23],[eastEnd,kerb(eastEnd,-1)]];
export const roadway=[...limits.map(x=>[x,kerb(x,-1)]),...limits.map(x=>[x,kerb(x,1)]).reverse()];
// Continue the base paving beyond the detailed kerbs. These strips meet
// the west end of the pool, the west terrace and the north park fence.
const footways=[north,south,eastWalk].map(r=>r.flatMap(p=>crossing.xy(...p)));
footways.push(
  [9.1,333,20,333,20,344.5,9.1,343.8],
  [71.6,374,78.6,375.2,73.7,434.7,66.1,434],
  [140,362,191.5,366,191.5,372.6,140,368.43]
);
const paving=ring=>({k:'paving',rings:[ring]});
const asphalt=paving(roadway.flatMap(p=>crossing.xy(...p)));
export const oxfordPaving=[...footways.map(paving),asphalt];
const waitingArea=[[-1.56,-.58],[1.56,-.58],[1.56,.58],[-1.56,.58]]
  .flatMap(([x,z])=>crossing.xy(x+shelter[0],z+shelter[1]));
export const oxfordMap=[...oxfordPaving.slice(0,-1).map(p=>[p,'#fffdf1']),
  ...[wood,lawn].map(r=>[{rings:[r.flatMap(v=>crossing.xy(...v))]},'#88ad83']),
  [asphalt,'#fffffb'],[paving(waitingArea),'#667f86']];
export const scooters=[
  [-8.33,-9.48,.67],[-5.73,-9.43,.99],[-3.89,-9.43,2.54],
  [6.44,-9.92,1.11],[7.27,-9.94,1.48],[8.35,-10.37,1.22],
  [9.19,-10.55,1.88],[9.92,-10.31,2.04]
];
export const flowerTubs=[[3.92,11.26],[11.49,11.22],[4.16,16.8],[11.44,16.96]];
export const plazaTrees=flowerTubs.map(([x,z],i)=>[...crossing.xy(x,z),0,.41+.06*(i%2),.63]);
export const roadY=.013;
export function inOxford(x,z){
  if(x<16||x>196||z<325||z>378)return false;
  const [u,d]=fromStreet(x,z);
  if(u>eastEnd)return inside([eastWalk],u,d);
  return u>=westEnd&&u<=eastEnd&&(Math.abs(d)<7||inside([north],u,d)||inside([south],u,d));
}
export function oxfordLevel(x,z){
  if(x<16||x>196||z<325||z>378)return 0;
  const [u,d]=fromStreet(x,z);
  if(u<westEnd)return 0;
  if(u>eastEnd)return inside([eastWalk],u,d)?terraceLevel(x,z)||flagsY:0;
  if(Math.abs(d-centreOffset(u))<=roadEdge(u))return roadY;
  return (u>21&&d< -6.5?terraceLevel(x,z):0)||(inside([north],u,d)||inside([south],u,d)?flagsY:0);
}
