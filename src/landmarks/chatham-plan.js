import {line} from './exterior.js';

// Station zero is the intersection with the Hub entrance walk. Stations grow
// south, offsets east. Tie both ends to the mapped track (way 857746266).
export const axis=line([217.9,166.2],[330.4,176.3]);
export const at=axis.xy;
const c=Math.cos(axis.angle),s=-Math.sin(axis.angle);
export function station(x,z){return (z-166.2)*c-(x-217.9)*s}
export function offset(x,z){return (x-217.9)*c+(z-166.2)*s}
export const inWalk=(x,z)=>{
  const t=station(x,z),u=offset(x,z);
  return t>-40&&t<194&&u>(t<5?-27:-10)&&u<(t<0?10:t<70?22.5:t<133?40:14);
};
export const westWing=[[-62,133],[-4.55,133],[-4.55,150],[-6,151.5],[-6,157.6],[-61.5,157.6]];
export const eastWing=[[4.55,133],[39.5,132],[40,190],[5.8,190],[5.1,176.5],[14,176.5],[14,148],[4.55,148]];
export const kiosk=[[-6.3,-20],[-1.55,-20],[-1.55,-10.4],[-6.3,-10.4]];
export const pit=[[-26.6,-10.5],[-9.8,-10.5],[-9.8,4.95],[-26.6,4.95]];
export const dip=[[-4.55,116],[4.55,116],[4.55,165],[-4.55,165]];
export const world=points=>points.map(p=>at(...p));
export const walkCuts=[dip,pit].map(points=>({ring:world(points)}));
export const walkPaving=world([[-26.7,-34],[10,-34],[10,2],[22.5,2],[22.5,68],[40,81],
  [40,133],[14,133],[14,191],[-6,191],[-9,179],[-9,70],[-18,70],[-18,5],[-26.7,5]]).flat();
export const grades=[[116,0],[133,-.86],[148,-.86],[165,0]];
// Level landing and the ramp south of the student support doors.
export const supportLevel=t=>.215-Math.max(0,t-72)*.032;
export function walkLevel(x,z){
  if(x<184||x>225||z<149||z>333)return;
  const u=offset(x,z),t=station(x,z);
  if(u>=-7.9&&u<=-6.15&&t>=68&&t<=78)return supportLevel(t);
  if(Math.abs(u)<=4.55&&t>=116&&t<=165){
    for(let i=1;i<grades.length;i++){
      const [a,y]=grades[i-1],[b,Y]=grades[i];
      if(t<=b)return y+(Y-y)*(t-a)/(b-a);
    }
  }
  if(u>=-26.6&&u<=-9.8&&t>=-10.5&&t<=4.95){
    if(Math.abs(t)<2.12)return .04+(-9.8-u)*.017;
    return -1.75;
  }
}
