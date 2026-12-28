import {line} from './exterior.js';

// Origin on Oxford Street. +x follows the east elevation north, +z faces
// University Place. The short loop is separate from the 100 m sprint track.
export const sportsFront=line([65.5,342.4],[71.7,256.4]);
// The street frontage is not perpendicular to University Place. The west
// corner is 0.67 m behind a square return from the eastern wall.
export const poolFront=line([19.3,338.4],[65.5,342.4]);
export const poolSetback=4*Math.sin(sportsFront.angle)-46.2*Math.cos(sportsFront.angle);
export const hallStart=51.2, door=70.55, tower=61.6;
export const roofHeight=x=>9.66+2.47*((x-hallStart)*2/(sportsFront.len-hallStart)-1)**2;
export const loop={a:32.14,b:45.13,z:10.68,r:2.36,lane:.98};
export const tables=[[42.46,5.53],[76.62,2.55]];
export const gymPads=[
  [26.9,1.3,9.08,5.99,'#34373d'],
  [35.98,1.3,12.91,5.99,'#659252']
];
// Distances measured down each painted court from the base of its post.
export const rim={height:3.073,depth:1.442,radius:.229},freeThrowLine=5.7;
export const baskets=[
  {x:56.46,z:2.1,angle:0,width:6.22,length:9.56},
  {x:17.6,z:9.48,angle:Math.PI/2,width:6.64,length:9.28}
];
export const beds=[[63.54,68.45,8.92,13.65],[68.45,73.62,10.72,13.65],[75.45,86.25,10.72,13.65]];
export const sportsPlanting=[
  [65.22,11.9,1.29,1.72],[68.93,12.37,.98,1.29],[81.87,12.19,1.28,1.72],
  [38.57,10.65,.82,1.06],[3.3,4.46,2.02,2.37],[5.5,9,1.51,2.11],
  [10.32,3.69,1.69,1.88],[13.4,9.42,1.6,2.02]
].map(([x,z,s,h])=>[...sportsFront.xy(x,z),0,s,h]);

export function loopPath(r=loop.r,n=24){
  const {a,b,z}=loop;
  return [b,a].flatMap((x,j)=>Array.from({length:n+1},(_,i)=>{
    const t=Math.PI*(j-.5+i/n);
    return [x+Math.cos(t)*r,z+Math.sin(t)*r];
  }));
}
export const courts=baskets.map(({x,z,angle,width,length})=>
  [[-1,0],[1,0],[1,length],[-1,length]].map(([s,d])=>
    [x+Math.cos(angle)*s*width/2+Math.sin(angle)*d,z-Math.sin(angle)*s*width/2+Math.cos(angle)*d]));
export const sportsMap=[
  ...courts.map(p=>[p,'#627680']),
  ...gymPads.map(([x,z,w,d,col])=>[[[x,z],[x+w,z],[x+w,z+d],[x,z+d]],col]),
  [loopPath(loop.r+loop.lane),'#d6b575'],[loopPath(loop.r-loop.lane),'#627680'],
  ...beds.map(([a,b,c,d])=>[[[a,c],[b,c],[b,d],[a,d]],'#88ad83'])
].map(([p,col])=>[{rings:[p.flatMap(v=>sportsFront.xy(...v))]},col]);

const c=Math.cos(sportsFront.angle),s=Math.sin(sportsFront.angle);
export function sportsLevel(x,z){
  if(x<65||x>89||z<256||z>344)return 0;
  const u=(x-65.5)*c-(z-342.4)*s,v=(x-65.5)*s+(z-342.4)*c;
  return u>=0&&u<=86.4&&v>=0&&v<=16.2?.023:0;
}
