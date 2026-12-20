// Street frames. The café sits in the return between Reilly and reception.
// The opposite corner follows the Brownlow shopfront, with local +z south.
import {line} from './exterior.js';
import {inside} from '../geom.js';

export const court=line([59.18,98.1],[37.02,135.78]);
// The street and the retail wing diverge by about 26 degrees. The latter
// follows the survey roof edges, with a 60.6 m run down to The Sphinx.
export const reception=line([39.46,122.6],[34.4,183]);
export const stop={x:23.4,z:5.5,angle:-.027};
export const foundation=line([-46.7,72.5],[31.6,64]);
export const hart=line([-12.9,120.8],[21.4,116]);
export const street=[[50.8,50.9],[53,77.1],[52.3,83.2],[48.7,94.2],[16,148]];
export const bend=(r,t)=>[72+r*Math.cos(t),15.6+r*Math.sin(t)];
export const first=-1.13,last=.64,bays=16;
export const curve=(r,a=first,b=last,n=bays)=>Array.from({length:n+1},(_,i)=>bend(r,a+i*(b-a)/n));
const bow=curve(14.95);
export const foundationGround=[[.24,15.42],[0,0],[78.76,0],[78.76,2.5],...bow,[81.38,24.53],[81.38,33.65],[64.12,33.65],[63.76,14.97]].flatMap(p=>foundation.xy(...p));
// Circle fitted to the five mapped points on the Reilly stair drum.
// The fire exit projects towards the terrace at the crown of the arc.
export const drum={x:2.83,z:-11.94,r:5.35,sweep:1.1};
const arc=Array.from({length:25},(_,i)=>{
  const angle=drum.sweep*(i/12-1);
  return [drum.x+drum.r*Math.sin(angle),drum.z+drum.r*Math.cos(angle)];
});
export const tower=[[0,2.41],[arc[0][0],1.91],...arc];
// The café projects off the north face of the Guild, not the kerb line.
export const offices=line([57.6,111.4],[56.24,124.33]);
export const returnWall=line(offices.xy(offices.len,0),reception.xy(0,0));
export const brewDepth=7.335,brewWidth=8.78;
export const brewOutline=[offices.xy(0,-4),offices.xy(0,0),
  offices.xy(offices.len-brewWidth,0),offices.xy(offices.len-brewWidth,brewDepth),
  returnWall.xy(brewDepth,0)];
// Each lowered apron uses the same outline for the hole in the terrain,
// the cut in the stone paving, and the player's surface height.
function recess(frame,points,height){
  const ring=points.map(p=>frame.xy(...p)),[x,z]=frame.xy(0,0);
  const c=Math.cos(frame.angle),s=Math.sin(frame.angle);
  return {ring,at:(u,v)=>height((u-x)*c-(v-z)*s,(u-x)*s+(v-z)*c)};
}
// Stations along the Guild wall. Depth is measured east into The Street.
// Its two ends meet the existing Guild Walk landing and the lower shop
// pavement. Interpolate the difference between the two local street datums.
export const shopDepth=.51,wellDepth=1.26,walkRise=1.26;
export const ramp={head:16.35,foot:25.35,inner:4.04,outer:6};
export const pub={start:44.4,door:52.35,left:50.8,right:53.9,end:60.3,turn:62.12};
// Door leaves swing towards the street. Keep the landing clear of the
// swing while allowing for the diagonal kerb at the north end.
export const entrance={outer:-.45,inner:-3.75,leaf:1.02,clear:2.06};
export const mainSteps={left:4.95,right:12.45,start:entrance.outer+entrance.leaf+entrance.clear,run:.39,
  get end(){return this.start+3*this.run}};
export const signWall=[[12.45,.59],[15.55,1.4]];
export const gardenGrade={foot:5.77,head:8.49};
export const passage=[ // depth, north wall, south wall
  [-.47,4.95,12.45],[3,5.98,12.45],[9.5,7.36,12.58],
  [12,7.85,18.72],[22,8.78,19.47],[32.7,8.4,18.78],
  [36,8,14.87],[43,6.62,12.3],[49.5,5.8,11.8],[52.02,5.8,11.8]
];
const unit=t=>Math.max(0,Math.min(1,t));
export const passageHeight=d=>-shopDepth+(walkRise+shopDepth)*unit((d-9.5)/33.5);
export const bridgeHeight=x=>-shopDepth*Math.max(unit((pub.left-x)/(pub.left-pub.start)),unit((x-pub.right)/(pub.end-pub.right)));
const steps=(z,start,run=.38)=>Math.min(3,Math.max(0,Math.floor((z-start)/run)+1))*shopDepth/3;
// One cut, including the below-ground part of the passage, prevents strips
// of terrain coming through either the doors or the parallel access ramps.
// The Courtyard links both shop gates to the side entrance of the pub.
export const retail={front:20.85,gates:[26.4,33.8],back:12,link:41.3,side:44.75};
export function retailHeight(x,d){
  if(x>=retail.link && d>=2 && d<retail.back)
    return passageHeight(retail.back)*unit((d-5.5)/(retail.back-5.5));
  return passageHeight(d);
}
export const shop=recess(reception,[[mainSteps.left,-20],[retail.side,-20],[retail.side,-.42],
  [reception.len,-.42],[reception.len,1.46],[pub.turn,1.46],[pub.turn,gardenGrade.head],
  [pub.start,gardenGrade.head],[pub.start,7.14],[mainSteps.right,7.14],
  [mainSteps.right,mainSteps.end],[mainSteps.left,mainSteps.end]],(x,z)=>{
  if(z<0 && x<retail.side)return retailHeight(x,-z);
  if(x<mainSteps.right)return -shopDepth+steps(z,mainSteps.start,mainSteps.run);
  if(x<ramp.head)return z<ramp.inner?-shopDepth:0;
  if(z>=ramp.inner && x<ramp.foot)return z>ramp.outer?0:-shopDepth*unit((x-ramp.head)/(ramp.foot-ramp.head));
  if(x>=pub.start&&z>gardenGrade.foot){
    if(x<pub.left||x>pub.right)return 0;
    return -shopDepth*unit((gardenGrade.head-z)/(gardenGrade.head-gardenGrade.foot));
  }
  if(x<pub.start&&z>6)return x<28.12?-shopDepth+steps(z,6):0;
  if(x>=pub.start&&x<=pub.end){
    if(z<1.46 && (x<pub.left||x>pub.right))return -1.38;
    if(z<3.57)return bridgeHeight(x);
    if(x>=pub.left&&x<=pub.right)return -steps(z,3.57);
  }
  return -shopDepth;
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
const streetRooms=[...passage.map(([d,x])=>reception.xy(x,-d)),
  ...passage.map(([d,,x])=>reception.xy(x,-d)).reverse()];
export function guildLocation(x,z){
  if(x<9||x>93||z<97||z>195)return;
  if(inside([streetRooms],x,z))return 'The Street';
  const [a,b]=reception.xy(0,0),c=Math.cos(reception.angle),s=Math.sin(reception.angle);
  const u=(x-a)*c-(z-b)*s,v=(x-a)*s+(z-b)*c;
  if(u>=pub.start&&u<pub.turn&&v>-10&&v<6.4)return 'The Sphinx';
  if(u>49.6&&u<71.5&&v>=8.51&&v<21.68)return 'Sphinx Garden';
  if(u>=19.5&&u<=55&&v<=-32.8&&v>=-50.8)return 'Mountford Hall';
  if(u>18.7&&u<retail.side&&v<=-retail.back&&v>-32.8)return 'The Courtyard';
  if(u>15.5&&u<38.22&&v>-retail.back&&v<5.9)return 'Guild Shop';
  if(x>47.6&&x<63.5&&z>98&&z<115)return 'Union Brew';
}
export const cuts=[shop,well,studio];
export function streetLevel(x,z){
  if(z<73||z>186||x<12||x>62)return;
  for(const cut of cuts)if(inside([cut.ring],x,z))return cut.at(x,z);
}
