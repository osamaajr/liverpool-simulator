import {offsetLine} from '../pavements.js';
import {line} from './exterior.js';
import {vernonRoad,refuges,northKerb,southKerb,greenKerb,terraceKerb,greenBank,sideWalk,serviceEdge} from './vernon-plan.js';

// Centres are measured along the kerbstone and then back onto the flags.
// Use the same stations for the tactile paving and the dropped kerb.
function pad(edge,i,t,inset){
  const f=line(edge[i],edge[i+1]);
  return {lip:f.xy(t*f.len,0),centre:f.xy(t*f.len,inset),angle:f.angle};
}
export const vernonPads=[
  pad(southKerb,7,.5,.88),pad(southKerb,9,.34,.88),pad(greenKerb,4,.5,-.88)
];
const refugePad=pad(refuges[1],1,.017,1.27);

// Both carriageways share the Low Hill terrain mesh. The two narrower
// approaches have separate radii and split pedestrian refuges.
export function vernonStreet({patch,strip,dash,kerb,symbol,cycleBox,tactile,mat,turf}){
  const {flags,asphalt}=mat;
  const amber=0xe4be43;
  patch([...northKerb,...sideWalk.slice().reverse()],.034,flags,0xdcd9d3);
  patch([...sideWalk.slice(0,6),[566,-129],[548,-116],[511.31,-111.25],[455,-119.04],[425,-126.3]],.031,turf,0xb9cb89);
  patch([...southKerb,...serviceEdge.slice().reverse()],.032,flags,0xd1cdca);
  patch([...greenKerb,[702,-98],[666,-98],[665,-109],[586,-165]],.032,flags,0xd6d2c9);
  patch(greenBank,.037,turf,0xb2cc88);
  strip([600,-98.42],[628.4,-136],2.08,.041,0xc6b9aa,flags);
  patch(Array.from({length:24},(_,i)=>[614.8+4.15*Math.cos(i*Math.PI/12),-117.6+4.15*Math.sin(i*Math.PI/12)]),.043,flags);
  patch([...terraceKerb,[682,6],[619,-16],[606,-32],[597,-68],[701,-67]],.031,flags,0xd5d4cf);
  patch(vernonRoad,.038,asphalt,0xb8b9bf);
  for(const ring of refuges){
    patch(ring,.073,flags,0xcbbfaf);
    kerb([...ring,ring[0]],0,.081);
  }
  // Terrace runs back west from North View, then south towards
  // Irvine Street. Its carriageway stays on the right through the turn.
  for(const edge of [northKerb,greenKerb,terraceKerb])kerb(edge,1);
  kerb(southKerb,-1);
  // The eastbound side fans out at the right-turn pocket. On the opposite
  // approach a fourth lane opens before the Minshull Street turn.
  function lane(points){
    let station=0;
    for(let i=1;i<points.length;i++){
      const f=line(points[i-1],points[i]);
      for(let x=-(station%6.34);x<f.len;x+=6.34){
        const a=Math.max(0,x),b=Math.min(x+2.68,f.len);
        if(b>a+.01)strip(f.xy(a,0),f.xy(b,0),.124,.054);
      }
      station+=f.len;
    }
  }
  lane([[394,-120.4],[450,-112.13],[480,-106.58],[534,-98.32],[555,-95.48]]);
  lane([[458,-107.88],[480,-102.64],[535,-94.72],[555,-91.85]]);
  lane([[400,-106.76],[452,-98.86],[479,-90.42],[533,-82.69],[565,-78.07]]);
  lane([[400.18,-103.29],[453,-95.01],[481,-86.7],[542,-77.74]]);
  lane([[444,-93.32],[484,-83.15],[529,-77.28]]);
  lane([[612,-78.36],[696,-77.68]]);
  lane([[592,-91.96],[696,-91.03]]);
  lane([[578.87,-112.1],[565.12,-167.8]]);
  lane([[586,-63],[591,-45],[596,-24],[601,-14],[611,-7],[636,-.52]]);
  for(const [x,z,a,turn] of [[449,-111,-1.73,'ahead'],[471,-106.7,-1.73,'right'],
    [504,-101.3,-1.72,'ahead'],[539,-92.11,-1.72,'right'],[543,-98.94,-1.72,'ahead'],
    [475,-93.05,1.42,'ahead'],[475,-89.28,1.42,'ahead'],[475,-85.77,1.42,'ahead'],
    [518,-85.9,1.42,'ahead'],[518,-82.24,1.42,'ahead'],[518,-78.67,1.42,'left'],
    [648,-81,1.57,'ahead'],[648,-75.42,1.57,'left'],[586.8,-46.4,.31,'left']])
    symbol(x,z,a,turn,1.55,4.12);
  for(const [x,z,a,label] of [[451,-99.9,1.42,'CITY'],[451,-96.23,1.42,'CITY'],[451,-92.61,1.42,'SOUTH'],
    [531,-85.04,1.45,'CITY'],[531,-81.36,1.45,'CITY'],[531,-77.83,1.45,'SOUTH'],
    [485,-104.04,-1.72,'KENSINGTON'],[485,-100.42,-1.72,'A5047'],[532,-93.18,-1.73,'IRVINE'],
    [628,-81.4,1.56,'A5047'],[628,-75.94,1.56,'CITY']])symbol(x,z,a,label,2.16,3.66);
  cycleBox([561.66,-84.98],[562.92,-97.86],-4.55);
  cycleBox([603.02,-85.7],[602.82,-71.94],-5.21);
  cycleBox([583.44,-62.82],[574.84,-58.48],-4.09);
  // Yellow box covers only the northern half, up to the opening in the median.
  const box=line([566.16,-96.75],[588.59,-94.84]),w=box.len,h=6.6;
  const yellow=(a,b)=>strip(box.xy(...a),box.xy(...b),.143,.059,amber);
  for(const d of [0,h])yellow([0,d],[w,d]);
  for(const u of [0,w])yellow([u,0],[u,h]);
  for(let t=2.72;t<w+h;t+=2.72){
    const l=Math.max(0,t-h),r=Math.min(w,t);
    yellow([l,t-l],[r,t-r]);yellow([l,h-t+l],[r,h-t+r]);
  }
  // Drainage strip and the curved cycle bypass on the hotel side.
  // Join the two edges at the same mitres to close the wedge-shaped
  // holes left by rotating each strip independently.
  const cycle=[[380.35,-72],[382.11,-78.46],[384.05,-82.92],[386.44,-86.49],
    [389.5,-89.31],[393.08,-92.35],[398.9,-94.62],[404.04,-95.12],[410,-94.48],...serviceEdge];
  const band=(l,r)=>[...offsetLine(cycle,l),...offsetLine(cycle,r).reverse()];
  patch(band(-1.235,1.235),.049,asphalt,0x989694);
  patch(band(1.202,1.418),.057,flags,0xe5ded1);
  const walk=cycle.slice(0,11);
  patch([...offsetLine(walk,1.39),...offsetLine(walk,3.47).reverse()],.045,flags,0xf5f2e9);
  for(const p of vernonPads)tactile(p,.064);
  tactile(refugePad,.079);
}
