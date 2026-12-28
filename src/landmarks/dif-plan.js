// Digital Innovation Facility. Street-facing offsets run west from the
// short eastern end. The rear terrace faces the opposite direction.
import {line} from './exterior.js';

export const front=line([-52.6,-77.9],[-106,-82.6]);
export const portal=28.77;
const back=line([-106.8,-70.9],[-63.8,-67.3]);
export const rear=line(back.xy(24.77,0),back.xy(25.77,0));
export const datum=.046,rise=.16,steps=5,going=.287,landing=datum+steps*rise;
export const deck=[-6.05,0,7.64,4.26];
export const flights=[
  {x:deck[0],z:.37,width:2.08,side:true},
  {x:-1.53,z:deck[3],width:2.56,side:false}
];
// Half-turn at the planted end of the ramp. Station increases downhill.
// The short link turns across the foot of the two runs on level paving.
export const ramp={left:2.94,right:6.65,turn:8.32,top:4.26,mid:5.93,end:7.6};
export const area=([a,b,c,d])=>[[a,b],[c,b],[c,d],[a,d]].map(p=>rear.xy(...p));
export const planters=[[-5.86,4.43,-2.07,8.31],[3.02,7.74,5.17,9.02],[8.52,5.69,10.05,8.93],
  [-8.17,2.83,-6.25,4.27],[8.43,1.23,9.68,5.56]];
export const court=[[-107.1,-71.35],[-63.73,-67.96],[-63.42,-70.35],[-53.04,-69.38],[-53.64,-57.73],
  [-72.31,-56.23],[-74.84,-42.69],[-96.98,-45.47],[-97.91,-55.63],[-108.2,-67.49]];
export const difMap=[[court,'#c5c2bb'],[area(deck),'#eee5d3'],[area([1.18,ramp.top,ramp.turn,ramp.end]),'#fff9ed'],
  ...planters.map(p=>[area(p),'#839966'])];
export function rampHeight(u,v){
  const {left,right,mid}=ramp;
  const t=Math.min(1,Math.max(0,(u-left)/(right-left)));
  return datum+steps*rise*.5*(v<mid?2-t:t);
}
export function terraceLevel(x,z){
  if(x< -91||x> -72||z< -70||z> -59)return;
  const [X,Z]=rear.xy(0,0),c=Math.cos(rear.angle),s=Math.sin(rear.angle);
  const u=(x-X)*c-(z-Z)*s,v=(x-X)*s+(z-Z)*c;
  if(u>=deck[0]&&u<=deck[2]&&v>=0&&v<=deck[3])return landing;
  for(const f of flights){
    const d=f.side?f.x-u:v-f.z,w=f.side?v-f.z:u-f.x;
    if(w>=0&&w<=f.width&&d>=0){
      if(d<steps*going)return landing-rise*Math.floor(d/going);
      // Ease the side apron into the path so the surveyed grade and the
      // 46 mm paving lip cannot combine into a sixth step.
      const remaining=steps*going+1.08-d;
      if(remaining>0)return f.side?datum*Math.min(1,remaining/.54):datum;
    }
  }
  if(v>=ramp.top&&v<=ramp.end&&u>=1.18&&u<=ramp.turn)return rampHeight(u,v);
  if(v>=ramp.top&&v<ramp.mid&&u>=1&&u<1.18)return landing;
}
