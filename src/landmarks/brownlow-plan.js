import {line} from './exterior.js';

// One baseline for the west side of the bridge, the engineering laboratories
// and the Victoria Building. Station 135 is Walker's corner at the arch.
const victoria=line([-12.9,49],[54.1,41.3]);
export const hillFront=line(victoria.xy(-135,0),victoria.xy(0,0));
export const tower={west:22.94,east:55.86,front:2.12,back:-24.78,bottom:12.72,top:25.66};
export const linkStart=107.55,walkerStart=114.85;
export const walkerPlan=[[135,0],[walkerStart,0],[walkerStart,-12.93],
  [107.04,-13.38],[106.565,-26.72],[134.759,-26.803]];
export const labPlan=[[walkerStart,0],[3,0],[3,-23.8],[64.87,-23.8],
  [64.85,-11.48],[107.04,-13.38],[walkerStart,-12.93]];
export const toStreet=points=>points.flatMap(([x,z])=>hillFront.xy(x,z));

// The street displays are two distinct formats. Intervals below are the
// outside edges of the frames. The gap in the last pair contains windows.
export const boards=[[14.56,26.28],[32.53,44.25],[51.3,63.02],[68.91,80.63],[88.34,100.06]];
export const cases=[9.18,27.24,46.11,63.97,101.06];
export const boardHeight=3.94;
export const planeTree=[82.93,3.14];
export const shelterWidth=4.08;
export const busStops=[
  {x:105.72,z:2.97,side:1,from:88.35,to:112.32},
  {x:39.88,z:17.19,side:-1,from:37.51,to:61.05}
];
export const lampSites=[[-45.89,17.26,-1],[-15.3,4.89,1],[36.68,4.2,1],[93.26,3.83,1],[9.64,15.94,-1],
  [68.48,15.13,-1],[115.12,13.86,-1],[155.97,4.15,1]];
export const engineeringScooters=[
  64.2,65.47,66.34,67.76,68.7,69.52,70.92,72.41,73.52,74.3,75.38,76.36,
  78.17,79.23,80.19,81.45,85.62,86.59,88.03,131.89,132.91,134.13
].map((x,i)=>[x,.84+.15*Math.cos(i*4.1),.55+.47*Math.sin(i*8.42)]);
engineeringScooters.push([-5.6,.96,.49],[-4.28,1.05,.61]);

export const loadingBay=[67.8,86.3];
export const newtonCentre=v=>-31+.049*(v-11.6);
export const cornerHouses=Array.from({length:6},(_,i)=>'w'+(277508497+i));
export function hillPosition(x,z){
  const a=hillFront.angle,c=Math.cos(a),s=Math.sin(a);
  return [135+(x+12.9)*c-(z-49)*s,(x+12.9)*s+(z-49)*c];
}
export function inNewtonJunction(x,z){
  if(x> -139||x< -229||z<22||z>91)return false;
  const [u,v]=hillPosition(x,z);
  return u> -76&&u<3&&v> -31&&v<15;
}
export const westLot=264205722;
// The curved corner is common to the wall, its collider and the plan.
export const courtWall=[[-26.18,-29.46],...Array.from({length:9},(_,i)=>{
  const t=i*Math.PI/16;
  return [-21.58-3.99*Math.cos(t),-3.43+3.99*Math.sin(t)];
}),[-8,.01],[3,.01]];
export const westGround=[...courtWall,[3,-29.97]];
// Each tuple describes the first bay centre, pitch, row angle and occupancy.
// The paired ends of the access hatch must stay clear of parked cars.
export const westBays=[
  [-22.93,-25.32,2.405,.022,[1,4,0,2,null,5,1,3,4]],
  [-10.94,-26.58,2.43,-.014,[2,0,null,4,1,null,3]],
  [-.02,-23.92,2.44,0,[4,2,0,null,1]],
  [-19.93,-2.37,2.41,Math.PI/2+.041,[3,1,null,4,0]]
].map(([x,z,pitch,angle,cars])=>({
  pitch,angle,cars,point:(i,d=0)=>[x+i*pitch*Math.sin(angle)+d*Math.cos(angle),
    z+i*pitch*Math.cos(angle)-d*Math.sin(angle)]
}));
export const westCars=westBays.flatMap(({point,angle,cars},j)=>cars.flatMap((type,i)=>
  type===null?[]:[[...point(i),angle+((i+j)%3===0?Math.PI:0),type]]));

// Station and offsets to the north and south kerbs. The two long straight
// stretches are the bus clearways. The shallow inset is the arch driveway.
function driveway(a,b,from,to){
  return Array.from({length:11},(_,i)=>{
    const t=i/10;
    return [a+(b-a)*t,from+(to-from)*t*t*(3-2*t),13.68];
  });
}
export const sections=[
  [-66,8.84,17.2],[-57.48,8.53,16.89],[-50.85,8.29,16.65],
  [-35.8,7.736,16.096],[-26.55,7.398,15.758],[-24.17,7.31,15.67],[-18.5,7.105,15.465],
  [-12.933,6.902,15.262],[6,5.29,15.06],[29,5.05,15.18],[62,5.05,15.18],
  [88,4.76,13.67],[115,4.76,13.53],
  ...driveway(135.46,138.17,4.76,3.63),...driveway(140.93,143.64,3.63,4.76),
  [157.112,4.988,13.346]
];
export function kerbAt(x,side){
  const idx=side===1?1:2;
  if(x<sections[0][0])return sections[0][idx];
  for(let i=1;i<sections.length;i++){
    const a=sections[i-1],b=sections[i];
    if(x<=b[0])return a[idx]+(b[idx]-a[idx])*(x-a[0])/(b[0]-a[0]);
  }
  return sections.at(-1)[idx];
}
