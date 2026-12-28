import {line} from './exterior.js';
import {smith,section,groveStops,stopArea,collegeKerb,garageKerb,practiceKerb,driveMouth,driveNorth,
  driveSouth,lanePads,crossingU,alongLane,bank,bankProfile} from './smithdown-plan.js';
import {clinicWalk} from './grove-court-plan.js';

const white=0xede8d7,yellow=0xedc757,pi=Math.PI;
const world=line([0,0],[1,0]);

export function smithdownStreet(T,m,art,{patch,strip,paint,path,kerb,arrow,flags,tar,turf,tiles,decals,flat}){
  const {local,orient,solid}=m;
  function stencil(x,z,a,w,d,tile,col=white,y=.064){
    local(x,z,a,()=>solid(flat,0,y,0,w,1,d,col,art.material,tile));
  }
  // Sample the lawn in metres so the grass grain continues over the crest.
  const hill=new T.PlaneGeometry(16.5,30.32,18,32).rotateX(-pi/2);
  const {position,uv}=hill.attributes;
  for(let i=0;i<position.count;i++){
    const x=position.getX(i),z=position.getZ(i),[X,Z]=bank.xy(x,z);
    position.setXYZ(i,X,.029+bankProfile((x/8.25)**2+(z/15.16)**2),Z);
    uv.setXY(i,X,-Z);
  }
  hill.computeVertexNormals();
  solid(hill,0,0,0,1,1,1,0xd1dfb3,turf);
  // Sample each dash at both ends so the markings stay on the changing
  // cross section through the merge. Keep a full running lane past the buses.
  function dash(point,start,end,len,step,width,col=white,h=.055){
    for(let p=start;p<end-.04;p+=step)strip(point(p),point(Math.min(p+len,end)),width,h,col);
  }
  const mid=(z,i,j)=>(section(z)[i]+section(z)[j])*.5;
  for(const i of [2,3])dash(z=>[section(z)[i],z],54.19,198,4.24,5.68,.127);
  for(let z=55.28;z<196;z+=3.19)
    strip([section(z)[2]+.065,z],[section(z+1.33)[3]-.065,z+1.33],.174,.055,white);
  dash(z=>[mid(z,1,2),z],52.4,152.41,2.1,5.6,.112);
  dash(z=>[mid(z,3,4),z],51.52,96.65,2.09,5.6,.112);
  dash(z=>[section(z)[2],z],198.7,217.24,2.4,5.8,.113);
  for(const z of [60.05,99.52]){
    const [,w,a]=section(z);
    arrow(w+.75*(a-w),z,.048);
    stencil(w+.25*(a-w),z,.042,2.1,4.56,art.aheadLeft);
  }
  for(const z of [62.47,86.24]){
    const [,,,,e]=section(z),centre=mid(z,3,4);
    arrow(centre-(e-centre)/2,z,pi+.044);
    if(z<70)arrow((centre+e)/2,z,pi+.044);
    else stencil((centre+e)/2,z,pi+.056,1.85,4.87,art.merge);
  }
  stencil(354.48,137.88,.046,1.86,4.67,art.merge);
  for(const stop of groveStops){
    const {start,end,side,z}=stop;
    const at=(z,offset)=>[section(z)[side>0?1:4]+offset*side,z];
    patch(stopArea(stop),.058,tar,0xef8979);
    for(let u=start;u<end;u+=4)strip(at(u,.27),at(Math.min(u+4,end),.27),.18,.066,yellow);
    dash(u=>at(u,2.94),start,end,1.03,1.89,.123,yellow,.066);
    for(const u of [start,end])strip(at(u,.2),at(u,2.94),.13,.067,yellow);
    stencil(...at(z,1.63),side===1?.009:pi+.094,1.84,5.45,art.bus,yellow,.068);
  }
  patch(driveMouth,.061,tar,0xc6c4c4);
  kerb(driveNorth);kerb(driveSouth);
  // The pedestrian route crosses the vehicle apron behind the kerb.
  patch(alongLane([[102.22,4.01],[110.57,4.01],[109.44,5.93],[102.6,5.93]]),.063,flags,0xbfb8ad);
  patch([clinicWalk[3],smith.xy(128.89,5.72),smith.xy(131.77,5.72),clinicWalk[4]],.071,flags,0xe0dfd6);
  // The shortcut across the grass widens at each kerb.
  const track=line([398.97,133.69],smith.xy(crossingU,5.61));
  local(398.97,133.69,track.angle,()=>{
    const l=track.len;
    patch([[0,-.88],[3,-.61],[9,-.54],[17,-.71],[l-3,-.53],[l,-1.08],
      [l,.96],[l-3,.57],[18,.79],[7,.51],[3,.63],[0,.99]],.053,tar,0xffdfb2);
    strip([.14,0],[l-.1,0],.84,.054,0xe0c79e);
  });
  orient(smith);
  const w=practiceKerb,e=collegeKerb;
  path([[-1.74,-3.27],...e,...garageKerb,...w.slice().reverse(),[-1.72,3.35]],.045);
  patch([[135,-3],[153,-3],[205,-5.47],[205,-8.02],[151,-6.3],[135,-6.25]],.038,flags,0xccc8bf);
  // Skip the yellow lines in the two parking recesses. Both pavements
  // continue along their back edges, with no posts in the running lanes.
  kerb(e,1,3);
  kerb(w.slice(0,6),-1,3);
  kerb(garageKerb,1);kerb(w.slice(6),-1);
  for(const [a,b,v,d,divisions] of [
    [2.9,61.2,-3.27,-5.477,[3.04,14.18,33.15,49.48,61.04]],
    [5.8,59.54,3.35,5.54,[5.96,18.54,26.14,38.75,51.18,59.4]]
  ]){
    dash(u=>[u,v],a,b,.77,1.54,.103);
    for(const u of divisions)paint(u,(v+d)/2,.094,2.04,.056,white);
  }
  dash(u=>[u,.04-Math.max(0,u-154)*.043],2.6,205,2.41,5.61,.106);
  // Cycle reservoir ahead of the northbound stop line.
  paint(2.41,1.67,.24,3.31,.058,white);
  paint(-1.97,1.66,.17,3.25,.058,white);
  stencil(.24,1.67,pi/2,1.69,2.55,art.cycle);
  stencil(7.83,1.74,pi/2,2.36,4.16,art.fork);
  for(const v of [3.68,4.04])dash(u=>[u,v],103,109,.51,.83,.115,white,.071);
  dash(v=>[105.95,v],6,11.86,1.34,2.45,.102,white,.067);
  for(const [u,v] of lanePads){
    const across=u===crossingU;
    solid(flat,u,.081,v,across?2.39:1.13,1,across?1.56:1.88,0xd4b783,decals,tiles.tactile);
  }
  orient(world);
  // Give way at Elm Grove. Two offset rows of broken lines and an
  // elongated open triangle read from the westbound approach.
  local(434.25,103.2,.45,()=>{
    const p=[[0,0],[3.17,-.95],[3.17,.95]];
    for(let i=0;i<3;i++)strip(p[i],p[(i+1)%3],.142,.057,white);
  });
}
