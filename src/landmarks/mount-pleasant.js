// Street frames. The café sits in the return between Reilly and reception.
// The opposite corner follows the Brownlow shopfront, with local +z south.
import {line} from './exterior.js';
import {inside} from '../geom.js';

export const court=line([59.18,98.1],[37.02,135.78]);
// Keep the south corner fixed. Recess the reception end of the wing
// behind the stop, with the steps, ramp and collision ring in this frame.
const receptionOrigin=[18.35,-1.92];
export const reception=line(court.xy(...receptionOrigin),court.xy(61.72,0));
export const stop={x:20.88,z:5.88,angle:-.014};
export const foundation=line([-46.7,72.5],[31.6,64]);
export const hart=line([-12.9,120.8],[21.4,116]);
export const street=[[50.8,50.9],[53,77.1],[52.3,83.2],[48.7,94.2],[16,148]];
export const bend=(r,t)=>[72+r*Math.cos(t),15.6+r*Math.sin(t)];
export const first=-1.13,last=.64,bays=16;
export const curve=(r,a=first,b=last,n=bays)=>Array.from({length:n+1},(_,i)=>bend(r,a+i*(b-a)/n));
const bow=curve(14.95);
export const foundationGround=[[.24,15.42],[0,0],[78.76,0],[78.76,2.5],...bow,[81.38,24.53],[81.38,33.65],[64.12,33.65],[63.76,14.97]].flatMap(p=>foundation.xy(...p));
export const tower=[[0,2.41],[-1.25,1.91],[-1.25,.55],
  ...Array.from({length:17},(_,i)=>[4.97*Math.cos(i*.136-1.088)-3.55,-3.85-4.97*Math.sin(i*.136-1.088)]),
  [-1.25,-10.8]];
// The office grid is nearly north/south. The pavement and bus cage follow
// the diagonal kerb. Keep the glazed corner common to the walls and map.
// Intersect the return with the office wall at a right angle. This also
// keeps both skins of the glass box joined when the setback changes.
const officeOrigin=[1.62,-8.15],officeAngle=Math.atan2(-4.86,11.18);
const span=(receptionOrigin[0]-officeOrigin[0])*Math.cos(officeAngle)
  +(receptionOrigin[1]-officeOrigin[1])*Math.sin(officeAngle);
export const offices=line(court.xy(...officeOrigin),court.xy(officeOrigin[0]+span*Math.cos(officeAngle),officeOrigin[1]+span*Math.sin(officeAngle)));
export const returnWall=line(offices.xy(offices.len,0),reception.xy(0,0));
export const brewDepth=returnWall.len-5.8,brewWidth=4.1;
export const brewOutline=[offices.xy(0,-4.7),offices.xy(0,0),
  offices.xy(offices.len-brewWidth,0),offices.xy(offices.len-brewWidth,brewDepth),
  returnWall.xy(brewDepth,0)];
// Each lowered apron uses the same outline for the hole in the terrain,
// the cut in the stone paving, and the player's surface height.
function recess(frame,points,height){
  const ring=points.map(p=>frame.xy(...p)),[x,z]=frame.xy(0,0);
  const c=Math.cos(frame.angle),s=Math.sin(frame.angle);
  return {ring,at:(u,v)=>height((u-x)*c-(v-z)*s,(u-x)*s+(v-z)*c)};
}
export const shopDepth=.59,wellDepth=1.26;
export const ramp={foot:21.68,head:28.75,stairs:30.34};
export const shop=recess(reception,[[19.74,-.18],[reception.len,-.18],[reception.len,3.72],[19.74,3.72]],(x,z)=>{
  if(z<1.95)return -shopDepth;
  if(x<ramp.stairs)return -shopDepth*Math.max(0,Math.min(1,(ramp.head-x)/(ramp.head-ramp.foot)));
  return Math.min(0,-shopDepth+Math.floor((z-1.95)/.36)*shopDepth/5);
});
export const well=recess(foundation,[[65,33.54],[76.35,33.54],[76.35,36.68],[65,36.68]],
  x=>-wellDepth*Math.min(8,1+Math.floor((x-65)/.34))/8);
// Each nosing follows the bow until it intersects the straight approach.
// Intersecting the two limits also gives the tread under either foot.
export const treads=[[17.33,26.72,-.09],[16.89,26.34,-.213],[16.45,25.96,-.335]];
export const nose=(r,z)=>[...curve(r,.29,Math.asin((z-15.6)/r),16),[81.32,z]];
export const doorstep=[[81.32,20.53],...nose(...treads[0])];
export const studio=recess(foundation,doorstep,(x,z)=>{
  const d=Math.hypot(x-72,z-15.6);
  for(let i=1;i<treads.length;i++){
    const [r,end]=treads[i];
    if(z>end||d>r)return treads[i-1][2];
  }
  return treads[2][2];
});
export const cuts=[shop,well,studio];
export function streetLevel(x,z){
  if(z<73||z>154||x<12||x>60)return;
  for(const cut of cuts)if(inside([cut.ring],x,z))return cut.at(x,z);
}
