import {wardCourts} from './waterhouse-courts.js';
import {exterior} from './exterior.js';
import {surfaces} from './surfaces.js';
import {ashtonRoad} from './ashton-plan.js';
import {carriageway,serviceLane,parking,along,outer,inner,pocket,island,garden,crossing,stripes,lane,bay,bays,tangent} from './dover-plan.js';
import {doverSurfaces} from './dover-surfaces.js';
import {drawBump,doverBump} from './speed-bumps.js';
import {doverFurniture} from './dover-furniture.js';

export function doverStreet(T,buildings,heightAt){
  const mat=surfaces(T),m=exterior(T,buildings,mat);
  const paving=doverSurfaces(T,m,mat,heightAt);
  const {fill,strip,mark,edge,tar,flags,pavers,setts}=paving;
  const road=ashtonRoad.xy,white=0xebe8d8,yellow=0xf4c95b;
  const west=-41.3,north=x=>along(x,-3.02),south=x=>along(x,3.04);
  const kerb=u=>road(u,3.53);
  // Forecourts, then the carriageway between them. Clip the inside
  // return back to meet the service lane at the hatched threshold.
  fill([[west,-93.9],[7,-90],[20,-92.41],[39,-95.35],road(tangent,-12.19),
    outer.at(-1),...outer.slice(0,-1).reverse(),north(west)],pavers,.017);
  fill([south(west),...inner,[54,-70.63],[53.4,-68.87],[29.8,-68.37],
    [8.21,-70.31],[-20,-72.82],[-37.51,-76.55]],pavers,.014);
  fill([[7,-74.05],[31,-70.21],[53.5,-71.35],[53.67,-60.18],[38,-58.7],
    [14.65,-58.65],[9.94,-60.44],[6.12,-60.03],[-7.7,-60.06],[-6.4,-74.79]],flags,.017);
  // The recess behind Thompson Yates and the Waterhouse vehicle entrances.
  fill([[-18.1,-70.74],[-5.61,-69.26],[-3.92,-61.46],[-.94,-39.16],[-18.1,-39.16]],flags,.016,0xe6e0d9,.09);
  fill([[-42,-80.4],[-26,-78],[-27.9,-62.38],[-30.22,-62.66],[-31.96,-41.32],[-37.28,-42],[-41.7,-73.72]],pavers,.012);
  // The grey apron continues across both the museum and the lab door.
  fill([[-38.19,-67.07],[-27.52,-66.19],[-27.91,-62.55],[-30.32,-62.79],
    [-32.08,-41.23],[-34.93,-41.54],[-33.72,-53.16],[-38.51,-53.55],[-39.1,-61.68]],flags,.027,0x999a9b,-.083);
  strip([-30.79,-62.46],[-32.41,-42.04],.259,setts,.034);
  // The eastern end of the single-storey museum opens onto a service
  // court behind the wall, continuous through to the long light well.
  fill([[-5.46,-74.33],[8.85,-72.16],[9.44,-62.63],[-4.34,-60.58],
    [-5.42,-47.9],[-15.33,-48.73],[-16.14,-68.58],[-5.92,-68.77]],tar,.02,0xe0dedb);
  strip([-15.64,-67.96],[-5.09,-67.23],.36,setts,.029);
  strip([-5.43,-60.88],[-3.86,-46.48],.24,setts,.031);
  strip([-4.68,-62.59],[9.43,-64.21],1.23,flags,.027);
  fill([[5.42,-90],[8.31,-119.63],[16.53,-120.17],[14.7,-90]],pavers,.012);
  fill([[50.11,-72.18],kerb(7),road(7,9.61),road(-21,9.6),[47.73,-59.11]],flags,.013,0xfdf9ec,ashtonRoad.angle);
  fill(carriageway,tar,.021);
  // The footprint narrows at Waterhouse. Keep both drive openings
  // flush with the road and stop the kerbs either side of the drives.
  const drives=[[-24.84,-18.29,-21.6],[8.08,14.93,11.4]];
  let last=west;
  for(const [a,b,x] of drives){
    const q=[x+.65,north(x)[1]-7.6];
    fill([north(a),[q[0]-2.36,q[1]],[q[0]+2.36,q[1]],north(b)],tar,.021);
    edge([north(last),north(a),[q[0]-2.36,q[1]]]);edge([[q[0]+2.36,q[1]],north(b)]);
    last=b;
  }
  edge([north(last),...outer]);
  edge(inner);
  edge([kerb(0),kerb(-18.65)]);
  edge([road(-18.65,-3.48),inner.at(-1)]);
  // The footway continues behind the parked cars. The painted lines
  // stop at the kerb at the rear and do not extend into the street.
  fill(parking,tar,.021,0xdbdada);
  for(let i=0;i<=bays;i++)mark(bay(i,.07),bay(i,4.92),.075,white);
  for(let i=0;i<bays;i++){
    const u=i+.5;
    mark(bay(u-.31,4.49),bay(u+.31,4.49),.209,0x27282c);
    for(const t of [-.221,0,.221])mark(bay(u+t-.049,4.49),bay(u+t+.049,4.49),.132,white,.044);
  }
  edge([bay(0,0),bay(0,5.01),bay(bays,5.01),bay(bays,0),inner[0]]);
  edge([south(west),bay(0,0)]);
  // Short zebra between the two western walks, past Thompson Yates.
  for(let j=-3;j<=3;j++){
    const x=-38.98-.089*j*.84;
    mark(along(x-1.02,j*.84-.09),along(x+1.02,j*.84+.09),.44,white);
  }
  // Keep the granite hump and contrasting shoulders square to Dover.
  drawBump(paving,doverBump);
  for(const x of [31.73,34.42])mark(along(x,-2.94),along(x-.52,2.98),.14,0xb89685,.041);
  // Parallel stripes perpendicular to the diagonal walking route.
  for(const u of stripes){
    mark(crossing.xy(u,-1.44),crossing.xy(u,1.44),.46,white);
  }
  // Carry the existing Sherrington kerb markings up to the yellow box.
  mark(road(0,3.38),road(-12.74,3.38),.14,0x88847f,.032);
  for(const d of [3.02,3.19])mark(road(0,d),road(-12.74,d),.093,0xe3b744);
  // Yellow box where the service drive opens into the precinct.
  const a=-18.62,b=-12.74,d=3.39;
  for(const s of [-1,1])mark(road(a,s*d),road(b,s*d),.1,yellow);
  for(const u of [a,b])mark(road(u,-d),road(u,d),.1,yellow);
  for(const s of [-1,1])for(let j=-2;j<=2;j++){
    const centre=(a+b)/2+j*2.22;
    const x=Math.max(a,centre-d),z=Math.min(b,centre+d);
    mark(road(x,s*(x-centre)),road(z,s*(z-centre)),.079,yellow);
  }
  // The loading lane follows the change of alignment between the two
  // wings. A square apron joins the narrow gap beside Johnston.
  fill([[9.2,-62.7],[15.7,-61.2],[18.85,-34],[11.95,-33.58]],flags,.018,0xd4ccc0,lane.angle);
  strip([10.74,-57.29],[15.41,-57.57],.49,setts,.034);
  fill(serviceLane,tar,.026,0xe6e4e3,lane.angle);
  edge(serviceLane.slice(0,4),.14);
  edge(serviceLane.slice(4,-1),.14);
  // Narrow channel and line of inlaid setts at the pedestrian edge.
  strip(road(-18.92,-3.56),road(-18.92,3.56),.42,setts,.032);
  for(const bed of [island,pocket,garden])edge([...bed,bed[0]],.136,.053);
  m.finish('Dover Street · bends, crossings and bays',178);
  wardCourts(T,m,mat,heightAt,paving);
  doverFurniture(T,m,mat,heightAt,paving);
  return m.root;
}
