import {line} from './exterior.js';

// Use the same frame for the deck, gates, match and map. From the near
// baseline, +x is the player's right and the far court is at negative z.
export const padelAxis=line([104.3,202.1],[145.1,205.4]);
export const courtRise=.7;
// Top of the blue playing surface above the raised deck.
export const courtSurface=courtRise+.024;
export const padelCourts=[10.23,30.77].map((mid,index)=>{
  const [x,z]=padelAxis.xy(mid,6.72);
  return {kind:'padel',number:index+1,mid,x,z,yaw:padelAxis.angle+Math.PI/2};
});

export function padelAt(p,datum=0){
  if(Math.abs(p.y-datum-courtRise)>.12)return;
  for(const court of padelCourts){
    const c=Math.cos(court.yaw),s=Math.sin(court.yaw);
    const dx=p.x-court.x,dz=p.z-court.z;
    const across=Math.abs(dx*c-dz*s),depth=Math.abs(dx*s+dz*c);
    if(depth<=10 && (across<=5 || depth<1.12 && across<6.45))return court;
  }
}
