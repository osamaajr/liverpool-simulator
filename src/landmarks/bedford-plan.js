import {line} from './exterior.js';
import {rendall,world,rect} from './rendall-plan.js';

// Local metres. The fronts of the houses face east, with u increasing north.
export const school=line([20.7,517.4],[22.7,493.5]),howie=line([18.3,480.8],[19.4,470.1]),
  music=line([55.2,503],[56.2,491.5]),studios=line([52.55,532.7],[53.8,516.9]);
export const street=line([-2.19,543.33],[-4.755,573.9]),back=line([27.96,469],[21.3,547.8]),
  place=line([-2.4,545.8],[21.3,547.8]);
export function uv(f,x,z){
  const [a,b]=f.xy(0,0),c=Math.cos(f.angle),s=Math.sin(f.angle);
  return [(x-a)*c-(z-b)*s,(x-a)*s+(z-b)*c];
}
export const quad=(f,...p)=>rect(...p).map(a=>f.xy(...a));

// Mitred sides let the asphalt, kerb and double yellow lines follow the
// same bend. Keep the width measured perpendicular to each leg.
export function side(path,d){
  const legs=path.slice(1).map(([x,z],i)=>{
    const dx=x-path[i][0],dz=z-path[i][1],l=Math.hypot(dx,dz);
    return [-dz/l,dx/l];
  });
  return path.map(([x,z],i)=>{
    const [a,b]=legs[i-1]||legs[0],[c,e]=legs[i]||legs.at(-1);
    const k=d/(1+a*c+b*e);
    return [x+k*(a+c),z+k*(b+e)];
  });
}
export const ribbon=(p,w)=>[...side(p,-w/2),...side(p,w/2).reverse()];

// The path on the west side of the green is a separate turn off the
// pedestrian route to the main doors. Its ends overlap the cross paths.
export const greenLink=[[58.7,550.9],[64.2,546.1],[65,539.7],[71.7,535.3],[76.2,535.5]];
export const musicWalk=[rendall.xy(-18,-13.98),rendall.xy(-18,50.9),greenLink[2]];
export const frontPaths=[
  quad(music,-11.62,-.14,11.65,4.49),quad(studios,-15.65,-.1,15.8,3.19),
  quad(music,-14.3,-.1,-11.5,4.49),
  ...[0,5.36,-5.36].map(x=>quad(music,x-1.19,4.44,x+1.19,8.23)),
  quad(studios,6.72,3.15,9.1,8.19),quad(studios,-9.1,3.15,-6.72,5.72),
  ribbon([studios.xy(-7.91,5.28),greenLink[2]],2.37),
  ribbon(musicWalk,2.72),ribbon(greenLink,2.4)
];

// Mulberry Place runs into OSM way 250002938. The bays stop short of
// the barrier. The southern part of the mapped lot is the service apron.
export const rathboneLot=250002938;
export const park=line([21,562],[35.7,563]);
export const bend=[place.xy(2.75,0),[21.3,547.8],[24.53,548.14],[25.86,548.7],
  [27.51,550.14],[28.59,551.36],[29.73,553.37],[30.43,555.03],park.xy(8.68,-4.8),park.xy(8.08,.28)];
export const accessBays=Array.from({length:5},(_,i)=>2.4+3.6*i);
export const eastBays=Array.from({length:10},(_,i)=>-3.6+2.4*i);
export const rathboneCars=[
  [2.39,accessBays[3],4,true],[12.3,eastBays[1],6,false],[12.3,eastBays[3],1,true],
  [12.3,eastBays[4],0,false],[12.3,eastBays[6],7,false],[12.3,eastBays[9],3,true]
].map(([u,v,type,reverse])=>[...park.xy(u,v),park.angle+(reverse?Math.PI:0),type]);
export const carPark=quad(park,0,0,14.72,32.13);
export const parkingHead=quad(park,8.55,-4.8,14.72,.07);
export const rearLane=quad(park,5.67,31.97,10.27,42.75);
export const rearPath=quad(park,-1.71,-1.37,.04,32.22);
export const lawns=[
  // Tuck the turf under the flags around the bend and the corner of the
  // bays. A straight chord here exposes the old paving below the lawn.
  [[2,549.1],...side(bend,3.34).slice(1,-1),park.xy(5.42,-1.39),park.xy(-1.51,-1.39),
    [16.6,597.6],park.xy(5.68,32.1),park.xy(5.68,42.69),[2.4,606.4],[-1.5,601.7]],
  quad(park,14.68,-4.86,18.36,32.1),quad(park,10.25,32.09,18.36,39.26),
  [[26.02,503.1],[42.56,504.5],[39.37,548.53],[24.69,547.03]],
  world(rect(-25.83,-13.76,-16.61,68.41))
];
// Leave a flagged landing for the school ramp. Positive depth is west
// when measuring from the north end of Back Bedford Street.
export const schoolEdge=[[0,2.42],[37.82,2.42],[43.28,-.012],[56.84,-.012],[60.14,2.42],[back.len-2.19,2.42]];
export const backSetts=[[0,-2.42],[back.len-2.19,-2.42],...schoolEdge.slice().reverse()].map(p=>back.xy(...p));
// Centre and extent of each path towards the west-facing rear elevations.
export const rearDoors=[[40.26,-12.51],[54.65,-19.15],[65.57,-12.6]];
export const backPaving=[
  quad(back,0,-3.43,back.len-2.17,3.74),quad(howie,-5.04,-.15,5.04,7.3),
  quad(school,-9.8,-.1,13.7,4.23),quad(back,57.83,2.12,67.14,8.76),
  quad(back,24.15,-5.45,33.51,-2.29),quad(back,34.32,-15.22,36.39,-2.27),
  quad(back,44.82,-20.59,47.02,-2.31),quad(back,53.33,-19.27,56.07,-2.27),
  quad(back,65.13,-10.46,67.39,-2.27),quad(back,36.33,-15.22,44.88,-12.47),
  quad(back,36.33,-12.54,44.88,-10.62),quad(back,64.52,-12.69,67.39,-10.4)
];
export const servicePaving=[
  quad(street,0,-5.25,street.len,5.26),ribbon(bend,7.45),
  [[24,546.08],[40.91,547.86],[39.84,558.71],[34.92,558.59],[31.86,555.01]],
  rearPath,quad(park,-1.67,-1.61,7.7,.04),quad(park,14.67,-4.8,15.43,32.1)
];
export const asphalt=[quad(street,0,-2.91,street.len,2.91),ribbon(bend,4.5),parkingHead,carPark,rearLane];
const hard=[...servicePaving,...backPaving,...frontPaths];
export const bedfordPaving=[...hard,backSetts,...asphalt].map(r=>({k:'paving',rings:[r.flat()]}));
export const bedfordMap=[
  ...lawns.map(r=>[r,'#88ad7c']),...hard.map(r=>[r,'#f7f1e8']),
  [backSetts,'#d4bcb0'],...asphalt.map(r=>[r,'#c8c6c2']),
  ...accessBays.map(z=>[quad(park,.09,z-1.16,4.65,z+1.16),'#8cabbf']),
  ...eastBays.map(z=>[quad(park,10.08,z-1.13,14.56,z+1.13),'#e5e1d8'])
];
export const bedfordExtent=[[-4,467],[69,468],[63,536],[66,548],[40,548],[36,606],[-6,601],[-11,573]];
export const bedfordTrees=[
  [22.4,474.3,1],[21.45,487.6,1.16],[31.8,490.66,1.06],[32.1,509.1,1.38],
  [30.2,518.8,1.29],[29.2,529.1,1.14],[31.6,540.32,1.1],[37.5,542.68,1.45],
  [60.2,487.8,1.33],[61.5,495.6,1.42],[60.12,511.2,1.36],[58.7,520.7,1.51],[57.16,535.22,1.24],
  [37.82,560.11,1.48],[37.28,568.2,1.69],[36.64,576.8,1.42],[35.72,587.6,1.33],
  [5.4,590,1.49],[11.8,586.3,1.31],[16.23,589.8,1.58],[19.5,598,1.5],[32.79,598.5,1.19]
].map(([x,z,r],i)=>[x,z,i%2?2:0,r,r*1.19]);
export const lamps=[
  back.xy(15,-2.96),back.xy(42.1,-2.94),back.xy(68.45,-2.94),
  place.xy(17.48,3.34),[33.49,551.88],park.xy(-1.96,4.26),park.xy(-1.96,15.04),
  rendall.xy(-19.89,25.69),rendall.xy(-19.89,46.91)
];
export function bedfordName(x,z){
  if(x< -11||x>71||z<466||z>606)return;
  const [u,v]=uv(back,x,z);
  if(u>0&&u<back.len-2.19&&Math.abs(v)<4.55)return 'Back Bedford Street';
  const [a,b]=uv(place,x,z);
  if(a>2.87&&a<27.44&&Math.abs(b)<3.72||x>=24&&x<33&&z>=548&&z<558)return 'Mulberry Place';
  const [p,q]=uv(park,x,z);
  if(p>=-1.72&&p<15.44&&q>=-4.8&&q<32.25)return 'Mulberry Place Car Park';
  const [s,t]=uv(street,x,z);
  if(s>0&&s<street.len&&Math.abs(t)<5.28)return 'Mulberry Street';
  const [i,j]=uv(rendall,x,z);
  if(i>=-25.97&&i< -16.56&&j> -14&&j<68.32)return 'Bedford Street South';
}
