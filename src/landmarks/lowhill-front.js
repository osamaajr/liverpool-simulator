import {groveBank} from './grove-bank.js';
import {fitStreet,fitBlock} from './fit-street.js';
import {exterior,line} from './exterior.js';
import {crossingArt} from './crossing-art.js';
import {surface} from '../garden.js';
import {junctionPaint} from './lowhill-paint.js';
import {crossings,islands,north,west,east,hotel,carriageway,mount,reserve,verge,lawn} from './lowhill-plan.js';
import {streetFurniture} from './lowhill-details.js';
export {mapAreas,trees,stops,ids,streetName,lowhillPaving} from './lowhill-plan.js';

const pi=Math.PI,white=0xf3f3ed,amber=0xd9bb53,edge=0xb7b2a6,road=0xb8b9bf;
export default function lowHill(T,data,buildings,heightAt){
  const mat=crossingArt(T),m=exterior(T,buildings,mat,heightAt),{solid,local,box,finish}=m;
  const {flags,asphalt}=mat,turf=surface(true),markings=junctionPaint(T,mat);
  const sheet=new T.PlaneGeometry().rotateX(-pi/2);
  turf.vertexColors=turf.userData.uv=true;
  function patch(ring,y,material,tint=0xffffff){
    const shape=new T.Shape(ring.map(([x,z])=>new T.Vector2(x,-z)));
    const geometry=new T.ShapeGeometry(shape).rotateX(-pi/2);
    solid(geometry,0,y,0,1,1,1,tint,material);
  }
  function strip(a,b,w,h=.053,col=white,material){
    const f=line(a,b);
    local(...a,f.angle,()=>solid(sheet,f.len/2,h,0,f.len+.012,1,w,col,material));
  }
  function dash(a,b,length=3.1,gap=2.44,width=.112,col=white){
    const f=line(a,b);
    for(let x=0;x<f.len-.08;x+=length+gap)strip(f.xy(x,0),f.xy(Math.min(f.len,x+length),0),width,.054,col);
  }
  function kerb(points,side=0,dy=.073){
    for(let i=1;i<points.length;i++){
      const f=line(points[i-1],points[i]);
      local(...points[i-1],f.angle,()=>{
        box(f.len/2,dy,0,f.len+.045,.089,.147,edge);
        for(let u=1.04;u<f.len;u+=1.04)box(u,dy+.045,0,.015,.006,.127,0x827e74);
        if(side){
          for(const v of [.27,.464])strip([0,v*side],[f.len,v*side],.088,.052,amber);
          if(f.len>8)solid(sheet,f.len*.47,.057,side*.335,.377,1,.529,0x8b8784,mat.decals,mat.art.drain);
        }
      });
    }
  }
  function symbol(x,z,a,tex,w=1.39,h=3.8){
    local(x,z,a,()=>solid(sheet,0,.06,0,w,1,h,0xebeae5,markings.paint,markings.tiles[tex]));
  }
  // Pale flags run from the hospital to the Low Hill return. The lower
  // section beside Novotel is split into asphalt and curved granite bands.
  patch(reserve,.03,flags,0xf5efe0);
  patch([...west,[357.58,-79],[334,-83.32],[283,-120.54],verge[0]],.031,flags);
  patch(verge,.034,turf,0xc4dba3);
  patch(lawn,.035,turf,0xbacc85);
  const eastBack=[[428.4,-96.1],[396.3,-78.1],[388.73,-60.9]];
  patch([...hotel,...eastBack,[377.79,-63.5]],.028,flags,0xd8d8d6);
  patch([...east,[401.1,-121],[390.23,-122.28],[383.64,-165.88]],.025,flags);
  patch([[390.04,-184],[413,-179],[435,-126],[400,-127],[388,-155]],.031,turf,0xc3d79a);
  patch([...east,[424,-119],[404.74,-127.66],[396.42,-134.64],[391,-144.41],[388.95,-158.27],[389.34,-178.38]],.034,flags);
  patch([...hotel,[415.23,-85.36],[397.65,-87.66],[388,-83.25],[384.36,-78.22],[382.89,-71.98]],.033,asphalt,0x8d8988);
  const band=[[381.38,-71.45],[383.18,-78.51],[386.52,-84.44],[390.21,-87.65],[394.63,-90.47],
    [399.62,-91.91],[403.73,-92.25],[409.67,-91.93],[419.47,-90.47]];
  for(let i=1;i<band.length;i++)strip(band[i-1],band[i],2.38,.0345,0xf9f9ef,flags);
  strip([390.11,-88],[406,-69.71],1.28,.037,0xcbc4b5,flags);
  strip([391.94,-84.43],[385.38,-40.2],1.51,.032,0xb7b4ac,flags);
  patch(carriageway,.0376,asphalt,road);
  kerb(north,1);kerb(east,1);kerb(west,-1);kerb(hotel,-1);
  for(const [k,p] of islands.entries()){
    patch(p,.073,k===3?asphalt:flags,k===3?0xb7aaa2:0xddd6c4);
    kerb([...p,p[0]],0,.082);
  }
  // The northbound reservation narrows into two separate crossing points.
  // One pedestrian route follows the curve around the slip lane.
  for(const [i,[a,b]] of crossings.entries()){
    const f=line(a,b),w=i===2?2.68:3.19;
    for(const side of [-1,1])dash(f.xy(.27,side*w/2),f.xy(f.len-.22,side*w/2),.17,.48,.143);
    for(const x of [-.69,f.len+.69]){
      const y=(x<0&&[1,2,4,5,7,8,9].includes(i))||(x>0&&[0,1,3,4,6,8].includes(i))?.08:.045;
      local(...a,f.angle,()=>solid(sheet,x,y,0,1.29,1,w,0xdd967e,mat.decals,mat.art.tactile));
    }
  }
  // Liverpool's stop boxes include a gap for cyclists between stop lines.
  function cycleBox(a,b,depth){
    const f=line(a,b);
    strip(a,b,.198);strip(f.xy(0,depth),f.xy(f.len,depth),.209);
    symbol(...f.xy(f.len/2,depth/2),f.angle,'cycle',1.68,2.29);
  }
  cycleBox([343.98,-134.91],[341.39,-124.54],4.11);
  cycleBox([374.92,-143.94],[384.17,-143.74],-4.59);
  cycleBox([359.7,-89.02],[369.57,-88.77],4.24);
  cycleBox([393.83,-99.09],[395.63,-109.96],4.49);
  strip([388.71,-135.86],[398.42,-140.14],.211);
  for(const [a,b] of [
    [[294.68,-144.92],[323.6,-134.96]],[[316.12,-134.89],[341.35,-127.57]],
    [[294.31,-143.52],[328.82,-125.35]],[[329.19,-125.36],[337.72,-122.45]],
    [[324.66,-128.5],[338.08,-124.59]],[[359.69,-131.11],[364.22,-130.18]],
    [[369.43,-178.41],[367.85,-144.47]],
    [[379.62,-177.61],[378.67,-148.39]],[[382.7,-177.64],[382.39,-148.12]],
    [[386.68,-177.23],[386.18,-148.04]],[[390.37,-157.19],[388.42,-144.8]],
    [[380.91,-90.77],[377.6,-79.11]],[[400.18,-103.29],[419.26,-100.14]]
  ])dash(a,b,2.66,2.37);
  for(const [a,b] of [[[298.6,-140.13],[325.04,-127.93]],[[309.22,-135.29],[333.04,-125.93]]])
    strip(a,b,.105);
  const lo=line([307.36,-136.08],[337.51,-122.79]);
  for(let i=0;i<7;i++){
    const x=lo.len-2.07-i*2.23;
    strip(lo.xy(x,-.23),lo.xy(x+1.08,.99-i*.069),.124);
  }
  // North-side bus cage extends beyond the start of the flare.
  const bus=line(north[0],[301.08,-147.19]);
  dash(bus.xy(0,3.19),bus.xy(bus.len,3.19),1.02,.83,.13,amber);
  dash(bus.xy(bus.len,.32),bus.xy(bus.len,3.19),.71,.53,.131,amber);
  for(const [x,z,tile] of [[308.42,-141.78,'ahead'],[309.11,-138.95,'ahead'],
    [311.48,-137.02,'right'],[333.74,-128.7,'ahead']])symbol(x,z,-1.91,tile);
  for(const [x,t] of [[377.28,'right'],[380.86,'ahead'],[384.36,'ahead'],[387.61,'left']])symbol(x,-162.46,pi+.061,t,1.45,4.75);
  for(const [x,t] of [[361.65,'left'],[364.92,'ahead'],[368.04,'right']])symbol(x,-78.71,-.079,t);
  for(const [z,t] of [[-4.31,'SOUTH'],[-.41,'CITY'],[3.45,'CITY']])symbol(...mount.xy(40,z),1.415,t,2.15,3.12);
  finish('Low Hill · fork, traffic islands, cycle boxes and crossings',300);
  groveBank(T,m);
  streetFurniture(T,m,mat,markings);
  for(const mesh of m.root.children){
    if(mesh.name.startsWith('Low Hill · hospital'))fitBlock(mesh.geometry,heightAt,heightAt(367,-280));
    else fitStreet(T,mesh.geometry,heightAt);
  }
  return m.root;
}
