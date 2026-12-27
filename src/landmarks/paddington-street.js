import {line,exterior} from './exterior.js';
import {smith,groveX,green,smithFootway,northLawn,refuge,square} from './paddington-plan.js';
import {crossingArt} from './crossing-art.js';
import {surface} from '../garden.js';
import {villageDetails} from './paddington-square.js';

const world=line([0,0],[1,0]),pi=Math.PI;
const cream=0xe5e1d3,yellow=0xe1bf59,edge=0xb6b4ac,asphalt=0xb8b9bf;
const at=(z,d)=>[groveX(z)+d,z];
const smithWest=[[380.14,40.64],[382.12,41.61],[384.96,43.49],[387.86,46.27],smith.xy(2.5,3.35)];
const smithEast=[[370.94,21.45],[371.5,23.34],[372.84,24.28],[383.42,28.73],[387.83,31.1],[391,33.86],[393.82,37.7],smith.xy(0,-3.27)];
const elmNorth=[[426.25,97.8],[434.06,95.09],[442,94.56],[492.67,94.09],[498,95.8],[501.2,99.88],[512.63,124]];
const elmSouth=[[432.25,108.59],[437.91,105.61],[444.27,104.13],[491.29,103.2],[493.45,104.56],[505.13,127.61]];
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
  function kerb(points,side=0){
    along(points,w=>{
      box(w/2,.064,0,w+.055,.086,.137,edge);
      for(let x=1.21;x<w;x+=1.21)paint(x,0,.013,.145,.109,0x727273);
      if(side)for(const d of [.267,.487])paint(w/2,d*side,w+.097,.083,.054,yellow);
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
  const westN=[at(-94,-10),at(-42,-9.95),[350.45,13.66],[349.74,17.42],[348.72,19.74],[347.14,20.94],[344.46,20.69],[340.7,20.68],[314.64,23.84]];
  const westS=[[340.98,31.264],[344.42,31.38],[346.88,32.37],[348.94,34.23],[350.04,36.26],[350.3,39.94],at(59,-9.28),at(104,-8.6),[350.76,149.8]];
  const eastS=[at(149.8,10.1),at(111,9.27),at(57,9.72),[369.62,47.1],[370.16,44.62],[371.14,42.89],[372.98,41.08],[375.3,40.23],[377.83,40.01],smithWest[0]];
  const eastN=[at(-72,10.34),at(-51,10.18),at(-38,10.2),at(-27,10.5),[371.51,8.12],smithEast[0]];
  patch([[345.48,32.48],[373.07,27.31],[368.98,154.96],[346.21,151.56]],.017,flags,0xc5c5c1);
  patch([[337.13,-88.86],[396,-86.68],[441.74,-83.5],[443.32,3.55],[371.07,37.44],[339.26,29.32]],.0174,flags);
  patch([[439,-82],[532,-70],[531,61.64],[433,25.17]],.021,tar,0xc6a880);
  patch(square,.0263,flags,0xfff9e8);
  patch([[373,24],[404.1,28.3],[421.7,34.6],[440,94.49],[427,111],[388,47]],.0248,flags,0xdedbd3);
  patch([[421,93.94],[474.14,92.4],[474.63,67.03],[492.82,63.22],[508.93,93.33],[522,134],[471,175],[444,142]],.0256,flags,0xe1dcd3);
  patch([[383,30],[402,31],[432,103],[477,184],[450,183],[384.8,66]],.0218,tar,0xefedeb);
  patch(smithFootway,.0274,tar,0xebe8e2);
  patch(green,.036,turf,0xd1dfb3);
  patch(northLawn,.032,turf,0xbcd299);
  patch([...westN.slice(0,6),[345.72,18.88],[347.21,13.39],[351.18,-42.09],[356.36,-94]],.0345,tar,0xd1cfcc);
  patch([[374.1,79.76],[392.87,80.18],[400.9,115.82],[397.14,140.99],[369,132],[367.7,123.59]],.0411,flags,0xe6e1d3);
  path([[390.64,109.85],[396.35,108.5],[398.62,114.62],[398.35,142.46],[393.23,140.8],[394.2,118.74],[391.07,117.29]],.0432);
  path([...westN,[315.1,32.2],...westS,...eastS,...smithWest.slice(1),...smithEast.slice(1).reverse(),...eastN.slice().reverse()],.0394);
  kerb(westN,-1);kerb(westS,-1);kerb(eastS,-1);kerb(eastN,1);
  kerb(smithWest,-1);kerb(smithEast,1);
  path([[374.3,-43.7],[385.44,-40.94],[434.21,-33.76],[432.89,-27.25],[385.49,-34.09],[374.12,-33.69]],.0418);
  path([[380.57,-37.63],[385.73,-74.46],[391.41,-73.89],[385.82,-36.07]],.0423);
  kerb([[390.82,-71.6],[385.73,-40.84],[431.12,-34.26]]);
  kerb([[380.41,-41.28],[386.12,-76.83]]);
  kerb([[380.32,-35.26],[430.51,-27.59]]);
  patch([[364.9,5.21],[373.1,5.72],[372.76,10.52],[364.67,10.17]],.046,flags,0xe0cfaf);
  for(const [l,r] of [[-6.53,-5.96],[-3.26,-2.84],[2.86,2.46],[6.41,5.8]]){
    broken(at(-83,l),at(4.2,r),3,2);
    broken(at(57.09,r),at(125,l),2,4);
  }
  for(const [a,b] of [[-93,2],[56,112],[118,149]]){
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
  strip([339.72,22.19],[339.77,26.21],.213,.059,cream);
  strip(at(4.81,-9.51),at(4.81,-.53),.238,.059,cream);
  strip(at(51.85,.59),at(51.85,9.44),.238,.059,cream);
  for(const [x,z,a] of [[349.43,7.71,.057],[372.43,8.11,.057],[349.09,48.85,.066],[370.05,48.92,.067],[342.23,19.95,pi*.5],[342.24,32.08,pi*.5],[380.89,41.81,-1.08],[386.26,29.45,-1.079]])pad(x,z,a);
  broken([313.8,25.31],[339.8,24.28],2.14,2.05);
  arrow(333.71,22.71,-pi*.5,art.turn);
  arrow(331.84,25.95,-pi*.5);
  for(const z of [-17,-39,-63]){
    arrow(groveX(z)+7.71,z,.068);
    arrow(groveX(z)+4.51,z,.067);
    arrow(groveX(z)-4.48,z,pi+.064);
  }
  for(const z of [60.03,93,117]){
    arrow(groveX(z)-7.49,z,pi+.06);
    arrow(groveX(z)-4.42,z,pi+.06);
    arrow(groveX(z)+7.24,z,.068);
  }
  // Keep the lay-by at constant offset through the whole run of buildings.
  orient(smith);
  path([[-1.75,-3.27],[1.18,-3.27],[2.9,-5.477],[61.2,-5.477],[63.21,-3.24],
    [157,-3.24],[157,3.35],[-1.77,3.35]],.04);
  kerb([[0,-3.27],[1.18,-3.27],[2.9,-5.477]],1);
  kerb([[2.9,-5.477],[61.2,-5.477]]);
  kerb([[61.2,-5.477],[63.21,-3.24],[64.4,-3.24]],1);
  kerb([[75,-3.24],[153,-3.24]],1);
  kerb([[2.5,3.35],[154,3.35]],-1);
  broken([2.97,-3.26],[61.2,-3.26],.78,.76);
  broken([4.5,.04],[145,.04],2.41,3.2);
  for(const u of [3.1,14.18,32.91,49.48,60.96])paint(u,-4.32,.09,2.01,.054,cream);
  arrow(7.8,1.72,pi*.5,art.turn);
  paint(2.41,1.67,.241,3.31,.056,cream);
  paint(-2.3,1.66,.149,3.25,.056,cream);
  for(const u of [-3.8,-.8])broken([u,-3.19],[u,3.19],.23,.47,.164);
  orient(world);
  path([...elmNorth,...elmSouth.slice().reverse()],.0418);
  kerb(elmNorth,1);kerb(elmSouth,-1);
  broken([426.16,99.14],[430.44,107.72],.71,.39,.184);
  broken([426.45,99.03],[430.73,107.61],.71,.39,.105);
  path([[473.31,91.63],[474.03,80.1],[478.31,62.63],[494.26,68.22],[490.96,81.11],[490.51,95.08],[476.16,95.56]],.0428);
  for(const u of [75,77.55,80.1,82.65,85.2,87.75,90.3])strip([473.51,u],[478.71,u],.077,.059,cream);
  for(let i=0;i<5;i++)strip([480.26+2.41*i,63.86+i*1.01],[478.32+2.41*i,68.58+1.01*i],.088,.06,cream);
  // Broad, pale granite bands run from the Spine into the public space.
  for(const [a,b] of [[[386.2,.04],[399.78,30.04]],[[394.13,.66],[406.44,28.59]],
    [[402.51,1.68],[417.04,30.97]],[[410.34,3.35],[427.61,39.13]],[[418.59,4.13],[437.74,44.33]],
    [[426.38,5.78],[445.43,46.56]],[[434.26,5.12],[454.95,51.9]],[[454.64,30.73],[466.64,55.38]]])
    strip(a,b,1.29,.031,0x919297);
  strip([315.05,21.46],[351.29,-12.4],2.07,.0461,0xe2d0b6,flags);
  strip([371.96,132.75],[423.66,117.94],1.89,.0457,0xd5d2c6,flags);
  // Tactile strip and a continuous border at the paving joints.
  kerb(green);
  // Beyond the southern turn the carriageway narrows between the
  // car park and the service entrance. The tree belt hides the city edge.
  patch([[366.4,121.74],[401,126.14],[424,116.21],[457,181],[449.18,210.03],[403.66,201.17],[363.9,164]],.0184,turf,0xc4d4aa);
  patch([[447,170],[488,165],[492,190],[475,198],[451,186]],.022,flags,0xdfddd6);
  strip([394,141],[441.09,137.61],5.04,.043,0xbdbbbc,tar);
  strip([398,149],[448.4,159.27],2.33,.037,0xc3c3ba,flags);
  strip([411,136.57],[407.13,201.78],2.03,.041,0xbabbb7,flags);
  patch([[367.75,54.54],[369.6,45.61],[373.35,39.77],[388,42.91],[389.33,55.8]],.029,tar,0xe4dfd8);
  patch([[347.04,16.69],[349.59,7.6],[350.49,12.35],[348.1,20.9],[339.13,20.91],[340.38,19.64]],.0351,tar,0xd1cfcc);
  patch([[345.6,-92.4],[395.32,-101.77],[448.56,-88.44],[440.31,-76.15],[357,-83.02]],.0156,flags,0xd5d1c7);
  // Mount Vernon Road and the foot of Low Hill continue past the hotel.
  const mount=line([375.9,-106.3],[538.4,-80.8]);
  orient(mount);
  path([[44,-20.5],[178,-19.89],[178,5.93],[44,5.89]],.0361);
  patch([[16,-8.61],[178,-9],[178,-6.31],[21.77,-6.23]],.073,tar,0xc3b6ad);
  patch([[44,-25],[178,-25],[178,-19.87],[44,-20.48]],.029,flags,0xe0ded8);
  patch([[44,-26.31],[178,-26.3],[178,-23.13],[44,-22.9]],.033,turf,0xbed394);
  patch([[44,5.86],[178,5.9],[178,10.45],[44,10.61]],.03,flags,0xe6e0d4);
  kerb([[178,-9],[16,-8.61],[21.77,-6.23],[178,-6.31]]);
  // Set the kerbed opening back from the service apron south of the road.
  patch([[97,9.75],[102.4,6.12],[121,6.09],[125,10.33],[126,13.3],[103,13]],.043,flags,0xd6cec3);
  for(const v of [-16.69,-12.76,-2.31,1.68])broken([23,v],[176,v],3.23,3.89,.131);
  kerb([[44,5.89],[174,5.89]],-1);
  kerb([[44,-20.5],[174,-19.84]],1);
  for(let j=0;j<4;j++){
    const u=27.05+j*34.5;
    arrow(u,-14.69,-pi*.5);arrow(u,-.32,pi*.5);
  }
  orient(world);
  // Continue the southern kerb towards the main campus with a gentle taper.
  path([[345.87,149.79],[365.1,149.8],[360.31,174.23],[350.9,174.22]],.0393);
  kerb([[345.87,149.79],[350.9,174.22]],-1);kerb([[365.1,149.8],[360.31,174.23]],1);
  broken([356.29,149.1],[355.58,174.14]);
  orient(smith);
  path([[151,-3.16],[205,-5.53],[205,1.13],[155,3.34]],.0389);
  kerb([[153,-3.24],[205,-5.51]],1);
  kerb([[154,3.35],[205,1.13]],-1);
  broken([148,0],[205,-2.13]);
  orient(world);
  finish('Grove Street, Brownlow Hill and Smithdown Lane · roads and crossings');
  villageDetails(T,m,mat,{patch,strip,shrub,turf,flags,kerb});
  return root;
}
