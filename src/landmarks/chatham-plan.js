import {towerLevel} from './chadwick-tower-plan.js';
import {lodgeFloor} from './lodge-plan.js';
import {eastGardenLevel} from './chemistry-walk-plan.js';
import {line} from './exterior.js';

// Station zero is the intersection with the Hub entrance walk. Stations grow
// south, offsets east. Tie both ends to the mapped track (way 857746266).
export const axis=line([217.9,166.2],[330.4,176.3]);
export const at=axis.xy;
const c=Math.cos(axis.angle),s=-Math.sin(axis.angle);
export function station(x,z){return (z-166.2)*c-(x-217.9)*s}
export function offset(x,z){return (x-217.9)*c+(z-166.2)*s}
// The long south wall of way 502458717 is a degree off the track grid.
// x runs towards Oliver Lodge, depth runs out from the atrium towards the track.
export const mifFront=line(at(48.18,93.65),at(49.126,148.65));
// Coordinates follow the long south elevation. The western end steps out
// twice, with the covered door between the office bay and the stair core.
export const factoryOutline=[
  [2.56,-61.73],[2.56,-56.22],[13.18,-56.22],[13.18,-47.44],
  [23.35,-47.44],[23.35,7.22],[8.05,7.22],[8.05,4.68],
  [3.45,4.68],[3.45,0],[1.99,0],[1.99,1.52],[-2.16,1.52],[-2.16,0],
  [-11,0],[-11,-19],[-18.1,-19],[-18.1,-56.1],[-10.36,-56.1],[-10.36,-61.73]
];

export const landing=.21;
export function mifRise(x,d){
  return .18*Math.max(0,Math.min(1,(8.4-d)/6.2,(x+11)/7.5,(8-x)/4.5));
}
const [mx,mz]=mifFront.xy(0,0),mc=Math.cos(mifFront.angle),ms=Math.sin(mifFront.angle);
export const inWalk=(x,z)=>{
  const t=station(x,z),u=offset(x,z);
  if(u> -61&&u< -8&&t>=105.4&&t<133.4)return true;
  return t>-40&&t<194&&u>(t<5?-27:-10)&&u<(t<0?10:t<70?22.5:t<133?40:14);
};
export const kiosk=[[-6.3,-20],[-1.55,-20],[-1.55,-10.4],[-6.3,-10.4]];
export const pit=[[-26.6,-10.5],[-9.8,-10.5],[-9.8,4.95],[-26.6,4.95]];
export const world=points=>points.map(p=>at(...p));
export const walkCuts=[pit].map(points=>({ring:world(points)}));
export const walkPaving=world([[-26.7,-34],[10,-34],[10,2],[22.5,2],[22.5,68],[72,68],[72,72],[104,72],[104,121],[40,121],
  [40,133],[14,133],[14.32,191],[-6,191],[-9,179],[-9,70],[-18,70],[-18,5],[-26.7,5]]).flat();
// In the office photograph the front rail continues past the door. Enter
// from the south end, walk along the wall, then turn on the level landing.
export const support={wall:-8.12,edge:-5.6,door:69.91,end:68.65,head:71.84,foot:79.15,rise:.375};
export const supportLevel=t=>support.rise*Math.max(0,Math.min(1,(support.foot-t)/(support.foot-support.head)));
export function walkLevel(x,z){
  if(x>265)return eastGardenLevel(x,z);
  if(x>247&&x<259&&z>251&&z<273){
    const d=(x-mx)*ms+(z-mz)*mc;
    if(d>=0&&d<=8.4)return mifRise((x-mx)*mc-(z-mz)*ms,d);
  }
  if(x<144||x>225||z<149||z>365)return;
  const u=offset(x,z),t=station(x,z);
  const court=towerLevel(u,t);
  if(court!==undefined)return court;
  if(u>=support.wall&&u<=support.edge&&t>=support.end&&t<=support.foot)return supportLevel(t);
  if(t>=120)return lodgeFloor(u,t);
  if(u>=-26.6&&u<=-9.8&&t>=-10.5&&t<=4.95){
    if(Math.abs(t)<2.12)return .04+(-9.8-u)*.017;
    return -1.75;
  }
}
