import {line} from './exterior.js';
import {inside} from '../geom.js';
import {lowHillNorthPaving} from './lowhill-north.js';
import {pembroke,end,road} from './pembroke-plan.js';

// The main road changes name at Crown Street and divides into two separate
// carriageways by the end of the Royal. Positive offset is the university side.
const spine=[road(end),[143.4,-201.5],[195.78,-180.93],[208.1,-176.1],
  [247.2,-162.2],[251.4,-160.7],[293.3,-143.8]];
const stations=[0];
const sections=spine.slice(1).map((p,i)=>{
  const f=line(spine[i],p);
  stations.push(stations[i]+f.len);
  return f;
});
export const [,crown,signal,drop,exit,corner,split]=stations;
const normal=a=>[Math.sin(a),Math.cos(a)];
const vectors=spine.map((_,i)=>{
  if(!i)return normal(pembroke.angle);
  const a=sections[i-1].angle,b=sections[i]?.angle??a;
  return normal((a+b)/2).map(k=>k/Math.cos((b-a)/2));
});
export function derby(u,d=0){
  let i=0;
  while(i<sections.length-1&&stations[i+1]<u)i++;
  const t=(u-stations[i])/sections[i].len;
  // Pembroke's final cross section is oblique. Ease back into the normal
  // over the first ten metres, keeping the kerbs joined at either end.
  const a=i?vectors[i]:normal(sections[0].angle),b=vectors[i+1];
  const q=Math.max(0,1-u/10);
  return spine[i].map((v,k)=>v+(spine[i+1][k]-v)*t+
    d*((1-t)*a[k]+t*b[k]+(i?0:q*(vectors[0][k]-a[k]))));
}
export const yaw=u=>line(derby(u-.3),derby(u+.3)).angle;
export const derbyExtent=[...stations.map(u=>derby(u,-10.02)),...stations.slice().reverse().map(u=>derby(u,10.02))];
export const eastTurn=[[293,-170],[351,-170],[351,-206],[399,-206],[399,-146],[456,-105],
  [449,-82],[369,-79],[364,2],[342,3],[345,-88],[294,-111]];
export function onApproach(x,z){
  // The divided road has its own lamp and tree rows on both pavements.
  if(lowHillNorthPaving(x,z))return true;
  if(x<116||x>450||z< -222||z>5)return false;
  if(x>348&&x<398&&z> -204&&z<5)return true;
  if(x>293&&z< -84&&z> -168)return true;
  return x<296&&Math.abs(z+210.7-.388*(x-120.9))<10.7;
}
export const busBays=[
  {side:1,u:151.03,a:142.53,b:184.82,letter:174.74},
  {side:-1,u:166.32,a:143.84,b:174.46,letter:157.95}
];
const strip=(a,b,c,d)=>[derby(a,c),derby(b,c),derby(b,d),derby(a,d)];
export const derbyMap=[
  [derbyExtent,'#fffcf6'],
  ...stations.slice(1).map((u,i)=>[strip(stations[i],u,-5.5,5.5),'#d6d2ce']),
  [strip(signal-1.89,signal+1.89,-5.55,5.55),'#f8f5ea'],
  ...busBays.map(({u,side:s})=>[strip(u-3.06,u+3.06,s*7.2,s*8.5),'#727f85'])
];
export const derbyStops=[
  ['Pembroke Place · eastbound',...road(81.23,.13),pembroke.angle-Math.PI/2-.249,.029,'towards Crown Street Clatterbridge'],
  ['West Derby Street',...derby(34,1.53),yaw(34)-Math.PI/2,.041,'A5047 towards the Royal hospital'],
  ['West Derby Street · crossing',...derby(signal,7.13),yaw(signal),.076,'pedestrian crossing hospital drop off'],
  ['West Derby Street · bus stops',...derby(160,-.77),yaw(160)+Math.PI/2,.025,'A5047 westbound towards Dentistry'],
  ['Crown Street · north junction',...derby(crown-1.8,1.18),yaw(crown)+Math.PI-.06,.035,'junction with Pembroke Place and West Derby Street'],
  ['West Derby Street · westbound',...derby(128,.1),yaw(128)+Math.PI/2,.042,'towards Dentistry and Pembroke Place']
];
// The break between the two north bays is the service entrance. The
// southern kerb stays clear from Crown all the way up to the signals.
export const northBays=[[0,4.05],[13.87,35.17]];
// Road station and lateral offset of the opening between the two hospitals.
export const courtMouth=[northBays[1][1],55.6];
export const serviceCourt=[[30.4,-15.6],[courtMouth[0],-9],[courtMouth[0],-5.5],
  [courtMouth[1],-5.5],[courtMouth[1],-9],[60.4,-15.4],[60.4,-40],[52,-46],
  [40,-42],[42,-31],[38,-28],[30.4,-28]].map(p=>derby(...p));
export const taxiBay=[114.6,139.12];
export const derbyCars=[
  [1.13,-4.28,0,2],[16.71,-4.25,0,3],[22.67,-4.29,0,1],
  [104.18,4.22,Math.PI,5],[110.89,4.27,Math.PI,2]
].map(([u,d,r,k])=>[...derby(u,d),yaw(u)+r,k]);

export function derbyName(x,z){
  if(x>150&&x<192&&z< -196&&z> -236&&inside([serviceCourt],x,z))return 'West Derby Street · service court';
  if(x<74||x>296||z< -218||z> -84)return;
  if(x>=103&&x<113&&z> -211&&z< -107)return 'Elizabeth Street';
  if(x>76&&x<111&&z> -160&&z< -102)return 'Sherrington courtyard';
  if(x>114&&x<138&&z> -168&&z< -119)return 'Research Technology Building';
  if(x>134&&z> -196&&z< -85&&Math.abs(x-(z< -174.5?139:141.7+(z+174.5)*.695))<6.65)return 'Crown Street';
  if(x>213&&x<246&&z< -169&&z> -192&&z< -185+.36*(x-210))return 'Royal Liverpool · taxi rank';
  if(x>243&&x<257&&z> -193&&z< -172)return 'Royal Liverpool · main entrance';
  if(x<119||Math.abs(z+210.7-.388*(x-120.9))>10.9)return;
  if(x<143.4)return 'Pembroke Place';
  if(Math.abs((x-195.78)*.931+(z+180.93)*.365)<2.3)return 'West Derby Street · crossing';
  return 'West Derby Street';
}
