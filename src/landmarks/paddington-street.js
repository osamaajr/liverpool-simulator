import {practiceArt} from './practice-art.js';
import {courtLines} from './college-court.js';
import {practiceId,veterinaryPractice} from './grove-practice.js';
import {smithdownStreet} from './smithdown-street.js';
import {smithdownArt} from './smithdown-art.js';
import {westKerb,eastKerb,lanePads,alongLane,smithCrossing,elmNorth,elmSouth,elmRoad} from './smithdown-plan.js';
import {westReturn,westPads,hillCorner,brickWalk} from './hill-corner.js';
import {offsetLine} from '../pavements.js';
import {groveCutting} from './grove-cutting.js';
import {line,exterior} from './exterior.js';
import {hotelId,spineId,smith,groveX,green,smithFootway,northLawn,shortcut,refuge,square,eastWalk,squareLevel,hotelDrive} from './paddington-plan.js';
import {spineApproach,squarePaving} from './paddington-paving.js';
import {crossingArt} from './crossing-art.js';
import {surface} from '../garden.js';
import {villageDetails} from './paddington-square.js';
import {hotelArrival} from './paddington-arrival.js';

const world=line([0,0],[1,0]),pi=Math.PI;
const cream=0xe5e1d3,yellow=0xe1bf59,edge=0xb6b4ac,asphalt=0xb8b9bf;
const at=(z,d)=>[groveX(z)+d,z];
const smithWest=[[380.14,40.64],[382.12,41.61],[384.96,43.49],[387.86,46.27],smith.xy(2.5,3.35)];
const smithEast=[[370.94,21.45],[371.5,23.34],[372.84,24.28],[383.42,28.73],[387.83,31.1],[391,33.86],[393.82,37.7],smith.xy(0,-3.27)];
export function paddingtonStreet(T,buildings,mat,heightAt){
  const m=exterior(T,buildings,mat,heightAt),{root,box,solid,orient,local,finish}=m;
  const {art}=mat,{flags,asphalt:tar,art:tiles,decals,shrub}=crossingArt(T);
  const turf=surface(true);
  turf.vertexColors=true;turf.userData.uv=true;
  const flat=new T.PlaneGeometry().rotateX(-pi/2);
  const patch=(points,h,material,tint=0xffffff)=>{
    const polygon=new T.Shape(points.map(([x,z])=>new T.Vector2(x,-z)));
    solid(new T.ShapeGeometry(polygon).rotateX(-pi/2),0,h,0,1,1,1,tint,material);
  };
  const paint=(x,z,w,d,h,col)=>solid(flat,x,h,z,w,1,d,col);
  function strip(a,b,w,h,col,mat){
    const f=line(a,b);
    if(f.len<.01)return;
    local(...a,f.angle,()=>solid(flat,f.len/2,h,0,f.len+.022,1,w,col,mat));
  }
  function along(points,fn){
    for(let i=1;i<points.length;i++){
      const f=line(points[i-1],points[i]);
      local(...points[i-1],f.angle,()=>fn(f.len,i));
    }
  }
  // The sign of the offset is the side on which the carriageway lies.
  const pads=[westPads[0],[372.43,8.11,.057],[349.3,48.85,.026],[370.36,48.92,.05],
    westPads[1],[342.24,32.08,pi*.5],
    ...[0,smithCrossing.len].map(u=>[...smithCrossing.xy(u,0),smithCrossing.angle])];
  const drop=m.walks.landings([...pads,...alongLane(lanePads)],2.44);
  function kerb(points,side=0,bay=0){
    if(side){
      const e=m.matrix.elements;
      const path=points.map(([x,z])=>[e[0]*x+e[8]*z+e[12],e[2]*x+e[10]*z+e[14]]);
      m.walks.add(path,-side,{width:2.35,road:.034,base:.021,drop});
      // Use common vertices through the tight turns into the hotel drive.
      for(const d of [.267,.487]){
        const stripe=offsetLine(points,d*side);
        for(let i=1;i<stripe.length;i++)if(i!==bay)strip(stripe[i-1],stripe[i],.083,.054,yellow);
      }
    }
    along(points,w=>{
      if(!side){
        box(w/2,.064,0,w+.055,.086,.137,edge);
        for(let x=1.21;x<w;x+=1.21)paint(x,0,.013,.145,.109,0x727273);
      }
      if(w>8)for(let j=5;j<w;j+=22.8){
        paint(j,side*.336,.449,.388,.057,0x323437);
        for(let k=-3;k<=3;k++)paint(j+k*.055,side*.336,.025,.321,.058,0x686767);
      }
    });
  }
  function broken(a,b,len=2,space=4,w=.118){
    const f=line(a,b);
    local(...a,f.angle,()=>{
      for(let x=0;x+len<f.len;x+=len+space)paint(x+len/2,0,len,w,.052,cream);
    });
  }
  function pad(x,z,a,w=1.31,d=3.24){
    local(x,z,a,()=>solid(flat,0,.065,0,w,1,d,0xbd8276,decals,tiles.tactile));
  }
  function arrow(x,z,a,tile=art.go){
    local(x,z,a,()=>solid(flat,0,.057,0,1.274,1,3.63,cream,mat.decals,tile));
  }
  const path=(p,h=.034)=>patch(p,h,tar,asphalt);
  // The original 8 m road widens to two eastbound lanes and a single
  // westbound lane. Both halves of Grove Street meet at the hatched box.
  const westN=westReturn;
  const westTurn=[[340.98,31.264],[344.42,31.38],[346.88,32.37],[348.94,34.23],[350.04,36.26],[350.3,39.94]];
  const westS=[...westTurn,...westKerb];
  const eastS=[...eastKerb.slice().reverse(),[370.16,44.62],[371.14,42.89],[372.98,41.08],[375.3,40.23],[377.83,40.01],smithWest[0]];
  const {northTurn,southTurn}=hotelDrive;
  const beforeDrive=[at(-72,10.34),at(-51,10.18)],afterDrive=[at(-27,10.5),[371.51,8.12],smithEast[0]];
  const eastN=[...beforeDrive,northTurn[0],southTurn.at(-1),...afterDrive];
  patch([[345.48,32.48],[373.07,27.31],[367.81,143.8],[346.21,151.56]],.017,flags,0xc5c5c1);
  patch([[337.13,-88.86],[396,-86.68],[441.74,-83.5],[443.32,3.55],[371.07,37.44],[339.26,29.32]],.0174,flags);

  patch(square,squareLevel,squarePaving(T,mat));
  spineApproach(m,buildings.records.find(b=>b.id===spineId).rings[0]);
  patch(eastWalk,squareLevel,flags,0xfff9e8);
  patch([[373,24],[404.1,28.3],[421.7,34.6],[440,94.49],[427,111],[388,47]],.0248,flags,0xdedbd3);
  patch([[421,93.94],[474.14,92.4],[474.63,67.03],[492.82,63.22],[508.93,93.33],[522,134],[471,175],[444,142]],.0256,flags,0xe1dcd3);
  patch([[383,30],[402,31],[432,103],[477,184],[450,183],[384.8,66]],.0218,tar,0xefedeb);
  patch(smithFootway,.037,flags,0xc2c1ba);
  patch([...westKerb,[341.81,217.29],[345.01,166.81],[346.14,106],[343.66,46]],.0325,flags,0xdcd9d3);
  patch([...eastKerb.slice(0,6),[369.73,128.88],[372.15,81.12],[373.42,47.13]],.0348,flags,0xc7c6c0);
  patch(green,.036,turf,0xd1dfb3);
  patch(northLawn,.043,turf,0xc6d69e);


  path([...westN,[315.1,32.2],...westS,...eastS,...smithWest.slice(1),...smithEast.slice(1).reverse(),...eastN.slice().reverse()],.0394);
  hillCorner(m.walks,tar.map);
  // Paired kerb tabs on Minshull Street. The continuous lines only
  // wrap around the radius, ending just south of the tactile crossing.
  const edgeRun=[[350.67,11.42],...westN.slice(2)];
  for(const d of [-.209,-.396]){
    const pts=offsetLine(edgeRun,d);
    for(let i=1;i<pts.length;i++)strip(pts[i-1],pts[i],.076,.054,0xd2ad55);
  }
  // Cast covers and small tarmac reinstatements just inside the kerb.
  function cover(x,z,a){
    local(x,z,a,()=>{
      paint(0,0,.693,.523,.059,0x393b3b);
      for(const s of [-1,1]){
        paint(.167*s,0,.302,.475,.061,0x555554);
        for(let i=-2;i<=2;i++)paint(.167*s,.085*i,.248,.012,.063,0x3e3e3d);
      }
    });
  }
  cover(346.12,18.03,.75);cover(326.28,21.07,.13);cover(349.53,1.56,-.11);
  for(const [x,z,w,d,a] of [[327.84,24.79,2.35,.871,.074],[339.6,29.61,1.83,.86,.05],
    [353.2,15.34,1.06,3.64,-.09],[351.72,1.73,1.31,3.27,-.09],[319.6,26.87,2.29,1.06,.038]]){
    local(x,z,a,()=>solid(flat,0,.046,0,w,1,d,0xa5a5a7,tar,[0,0,w,d]));
  }
  const run=line(westN[1],westN[2]);
  local(...westN[1],run.angle,()=>{
    for(let u=1.84;u<47;u+=7.46)for(const v of [u,u+.19])paint(v,-.153,.078,.31,.052,0xc9a350);
    for(const u of [8.7,27.14,46.18,53.2]){
      paint(u,-.259,.483,.358,.054,0x363638);
      for(let j=-4;j<=4;j++)paint(u+.051*j,-.26,.024,.322,.056,0x70706e);
    }
  });
  kerb([...westTurn,...westKerb.slice(0,7)],-1);kerb(westKerb.slice(7),-1);kerb(eastS,-1);
  kerb([...beforeDrive,...northTurn],1);kerb([...southTurn,...afterDrive],1);
  kerb(smithWest,-1);kerb(smithEast,1);
  path(hotelDrive.surface,.0418);
  path([[380.57,-37.63],[385.73,-74.46],[391.41,-73.89],[385.82,-36.07]],.0423);
  kerb([[390.82,-71.6],[385.73,-40.84],[434.21,-33.76]]);
  kerb([northTurn.at(-1),[379.96,-42.95],[380.43,-43.45],[380.81,-44.4],[386.12,-76.83]]);
  kerb([southTurn[0],[432.89,-27.25]]);
  hotelArrival(T,m,buildings.records.find(b=>b.id===hotelId).rings[0],{patch,flags,flat,shrub});
  patch([[364.9,5.21],[373.1,5.72],[372.76,10.52],[364.67,10.17]],.046,flags,0xe0cfaf);
  for(const [l,r] of [[-6.53,-5.96],[-3.26,-2.84],[2.86,2.46],[6.41,5.8]])
    broken(at(-83,l),at(4.2,r),3,2);
  {
    const a=-93,b=2;
    for(const s of [-1,1])strip(at(a,s*1.24),at(b,s*1.24),.114,.053,cream);
    for(let z=a+1;z<b;z+=3.12)strip(at(z,-1.18),at(z+.92,1.18),.115,.052,cream);
  }
  // Both islands have dark asphalt infill. The two flush tactile strips
  // across each refuge sit above the road studs and below the kerb lips.
  const nose=[[359.66,20],[360.53,5.72],[360.79,5.36],[362.17,5.44],
    [362.44,5.87],[361.59,20.14]];
  for(const [ring,x,z] of [[refuge,359.63,48.88],[nose,361.37,7.74]]){
    patch(ring,.078,tar,0xbdbab6);kerb([...ring,ring[0]]);
    for(const s of [-1,1])local(x+s*.476,z+s*.031,-.062,()=>{
      solid(flat,0,.089,0,.747,1,3.17,0xc77964,decals,tiles.tactile);
    });
  }
  local(355.05,28.25,-1.608,()=>{
    const w=29.33,d=6.21;
    for(const s of [-1,1]){
      paint(0,s*d/2,w,.114,.063,yellow);
      paint(w*s/2,0,.114,d,.063,yellow);
      for(let i=-6;i<=6;i++){
        const u=i*2.57,a=Math.max(-w/2,u-d/2),b=Math.min(w/2,u+d/2);
        strip([a,s*(a-u)],[b,s*(b-u)],.108,.063,yellow);
      }
    }
  });
  for(const z of [6.05,9.43,47.34,50.46])broken(at(z,-9.3),at(z,9.3),.189,.45,.157);
  for(const x of [340.58,343.91])broken([x,22.6],[x,30.8],.21,.51,.142);
  strip([339.72,21.24],[339.87,26.98],.213,.059,cream);
  strip(at(4.81,1.23),at(4.81,9.51),.238,.059,cream);
  strip([350.28,51.85],[358.48,51.85],.238,.059,cream);
  for(const site of pads){
    if(!westPads.includes(site)){pad(...site);continue}
    // Use the flat part of the drop for the 8 x 3 field. Turn a
    // two-tile-wide tail back to the grass on the signal side.
    const [x,z,a]=site;
    local(x,z,a,()=>{
      const side=site===westPads[0]?1:-1;
      solid(flat,0,.058,0,1.19,1,3.19,0xd7958c,decals,tiles.tactile);
      local((side===1?-1:1)*1.493,side*1.19,pi/2,()=>solid(flat,0,.059,0,.797,1,1.795,
        0xd7958c,decals,[tiles.tactile[0],tiles.tactile[1],tiles.tactile[2]*2/3,tiles.tactile[3]*.5625]));
    });
  }
  for(const v of [-1.49,1.49])broken(smithCrossing.xy(.88,v),smithCrossing.xy(smithCrossing.len-.76,v),.22,.444,.153);
  broken([315.62,25.94],[339.72,24.01],1.89,1.96);
  // Ahead or left in the nearside lane, ahead in the middle.
  local(331.26,23.061,-pi*.5+.069,()=>{
    solid(flat,0,.057,0,1.91,1,3.87,cream,mat.decals,art.turn);
  });
  arrow(331.28,26.037,-pi*.5+.042);
  for(const z of [-17,-39,-63]){
    arrow(groveX(z)+7.71,z,.068);
    arrow(groveX(z)+4.51,z,.067);
    arrow(groveX(z)-4.48,z,pi+.064);
  }
  const signs=smithdownArt(T);
  smithdownStreet(T,m,signs,{patch,strip,paint,path,kerb,arrow,flags,tar,turf,tiles,decals,flat});
  path(elmRoad,.0418);
  kerb(elmNorth,1);kerb(elmSouth,-1);
  for(const v of [-3.44,-3.85])broken(smith.xy(64.91,v),smith.xy(73.68,v),.71,.39,.151);
  path([[473.31,91.63],[474.03,80.1],[478.31,62.63],[494.26,68.22],[490.96,81.11],[490.51,95.08],[476.16,95.56]],.0428);
  for(const [a,b] of courtLines)strip(a,b,.077,.059,cream);
  // Clip the ends of the block path to the back of each pavement.
  // World-space UVs hold the brick courses together across terrain cells.
  const diagonal=line(shortcut[0],shortcut[1]);
  const blocks=new T.ShapeGeometry(new T.Shape(shortcut.map(([x,z])=>new T.Vector2(x,-z)))).rotateX(-pi/2);
  const {position,uv}=blocks.attributes;
  for(let i=0;i<position.count;i++){
    const x=position.getX(i),z=position.getZ(i),c=Math.cos(diagonal.angle),s=Math.sin(diagonal.angle);
    uv.setXY(i,x*c-z*s,x*s+z*c);
  }
  solid(blocks,0,.052,0,1,1,1,0xf5ece5,brickWalk(T));
  strip(shortcut[0],shortcut[1],.077,.055,0xc0afa2);
  strip(shortcut[2],shortcut[3],.077,.055,0xc0afa2);

  // A low edging returns around the grass point behind the crossing.
  kerb(green.slice(0,11));
  // Beyond the southern turn the carriageway narrows between the
  // car park and the service entrance. The tree belt hides the city edge.
  patch([[447,170],[488,165],[492,190],[475,198],[451,186]],.0256,flags,0xdfddd6);
  patch([[367.75,54.54],[369.6,45.61],[373.35,39.77],[388,42.91],[389.33,55.8]],.029,tar,0xe4dfd8);

  patch([[345.6,-92.4],[395.32,-101.77],[448.56,-88.44],[440.31,-76.15],[357,-83.02]],.0156,flags,0xd5d1c7);
  finish('Grove Street, Brownlow Hill and Smithdown Lane · roads and crossings');
  groveCutting(T,m,mat,{patch,strip,tar,flags,turf,paint,kerb,shrub,signs});
  villageDetails(T,m,mat,{patch,strip,shrub,turf,flags,tar,kerb,signs});
  veterinaryPractice(T,m,mat,buildings.records.find(b=>b.id===practiceId),practiceArt(T,mat));
  return root;
}
