import {bayPoint,verge} from './waterhouse-plan.js';
import {line} from './exterior.js';
import {inside,rng} from '../geom.js';
import {campusArt} from './campus-art.js';
import {bark} from './ashton-planting.js';
import {whelanGarden} from './whelan-garden.js';
import {laboratoryYard} from './laboratory-yard.js';
import {along,museumLawn,labLawn,museumSign,garden,island,pocket,trees,serviceWall,bollards} from './dover-plan.js';

export function doverFurniture(T,m,mat,heightAt,paving){
  const {fill,mark,strip,setts,edge}=paving;
  const {matrix,box,post,solid,obstacle,finish}=m;
  const r=rng(2506),iron=0x272a30,slate=0x58535a,stone=0xa6917c;
  function at(x,z,angle=0){
    matrix.makeRotationY(angle).setPosition(x,heightAt(x,z),z);
    const grade=(heightAt(x,z+.3)-heightAt(x,z-.3))/.6;
    matrix.elements[1]=-Math.sin(angle)*grade;
    matrix.elements[9]=Math.cos(angle)*grade;
  }
  // Brown paving runs between the parked vehicles and the wall. Stone
  // copings cover the brick length while ashlar courses turn west.
  const ends=[[-12.18,-73.62],...serviceWall];
  for(let i=1;i<ends.length;i++){
    const edge=line(ends[i-1],ends[i]),n=Math.ceil(edge.len/2.65),w=edge.len/n;
    for(let j=0;j<n;j++){
      at(...edge.xy((j+.5)*w,0),edge.angle);
      if(i<=2){
        box(0,.56,0,w,1.13,.33,0x6c5343);
        for(let k=0;k<4;k++)for(let l=0;l<3;l++)
          box(w*(l-1)/3,.168+k*.268,0,w/3-.012,.254,.368,[0x95816c,0xa38b75,0x887769][(j*3+k+l)%3]);
      }else box(0,.565,0,w,1.13,.34,0x82483a,mat.brick);
      box(0,.166,0,w,.259,.393,slate);
      box(0,1.108,0,w-.008,.116,.411,0x79553e);
      for(let l=-1;l<=1;l++)box(w*l/3,1.207,0,w/3-.012,.102,.469,stone);
      if(j%2===0){
        box(-w/2,.64,0,.474,1.28,.471,0x8d4937,mat.brick);
        box(-w/2,1.31,0,.536,.107,.53,stone);
      }
      obstacle(0,0,w,.395,1.32,-.1);
    }
  }
  finish('George Holt · service wall',132);
  matrix.identity();
  const soil=bark(T,mat);
  soil.userData.metres=1.86;
  const lawn=mat.canvas(128,128);
  lawn.fillStyle='#728337';lawn.fillRect(0,0,128,128);
  for(let i=0;i<7300;i++){
    lawn.fillStyle=i%2?'#b4c96a66':'#33351c69';
    lawn.fillRect(r()*128,r()*128,.9,1.3+r()*2.1);
  }
  const turf=new T.MeshLambertMaterial({map:mat.texture(lawn),vertexColors:true});
  turf.map.userData.footing='grass';
  turf.userData.uv=true;turf.userData.metres=1.76;
  const [l,t,right,b]=verge;
  fill([bayPoint(l,t),bayPoint(right,t),bayPoint(right,b),bayPoint(l,b)],turf,.039);
  fill(island,turf,.028);fill(pocket,turf,.028);fill(garden,soil,.028);
  for(const [x,z] of trees.slice(0,4)){
    fill(Array.from({length:16},(_,i)=>[x+.68*Math.sin(i*.3927),z+.68*Math.cos(i*.3927)]),soil,.033);
  }
  const shrub=campusArt(T).shrub,leaf=new T.IcosahedronGeometry(1,1);
  // The iron railings belong to the opposite side of Dover. Here a
  // low hedge separates the grass from the continuous brick footway.
  for(const lawn of [museumLawn,labLawn]){
    fill(lawn,turf,.032);
    edge([...lawn,lawn[0]],.091,.047);
  }
  whelanGarden(T,m,mat,paving,turf,soil);
  at(-34.84,-52.79);
  post(0,1.938,0,.059,3.924,0x85898b);
  post(0,3.927,0,.344,.095,0xe8e3d4);
  post(0,4.022,0,.391,.102,0x454646);
  obstacle(0,0,.155,.155,4.07);
  matrix.identity();
  const border=line(...museumLawn.slice(0,2));
  at(...border.xy(border.len/2,.34),border.angle);
  box(0,.302,0,border.len-.3,.564,.561,0x62602e);
  for(let j=0;j<32;j++)
    solid(leaf,(j-15.5)*.28,.417,0,.386,.289+.04*Math.sin(4*j),.358,j%4?0x997e43:0x839349,shrub);
  obstacle(0,0,border.len-.27,.6,.69,-.2);
  const west=line([-26.9,-75.9],[-28,-62.7]);
  m.orient(west);
  const {decals,art}=campusArt(T),plane=new T.PlaneGeometry();
  solid(plane,7.061,5.042,.213,3.245,.849,1,0x272932,decals,art.brand);
  // The freestanding name board and lamp share the grass edge, clear
  // of the crossing and the approach to the entrance doors.
  at(...museumSign,west.angle);
  const plaque=mat.canvas(512,704);
  plaque.fillStyle='#f6f5ef';plaque.fillRect(0,0,512,704);
  plaque.drawImage(decals.map.image,0,0,1160,303,26,28,294,77);
  plaque.fillStyle='#142047';plaque.font='bold 49px Arial';
  plaque.fillText('Thompson Yates',24,191);plaque.fillText('Building',24,252);
  plaque.fillStyle='#21376d';plaque.fillRect(0,333,512,371);
  plaque.fillStyle='#ffffff';plaque.font='26px Arial';
  plaque.fillText('School of Veterinary Science',22,388);
  plaque.font='bold 24px Arial';plaque.fillText('NORTH CAMPUS',274,668);
  const board=new T.MeshLambertMaterial({map:mat.texture(plaque)});
  for(const i of [-1,1])post(i*.529,1.072,0,.039,2.15,0xadaeaa);
  box(0,1.458,0,1.021,1.379,.062,0x999a9b);
  solid(plane,0,1.459,.036,1.007,1.369,1,0xffffff,board,m.full);
  obstacle(0,0,1.11,.137,2.15,-.1);
  at(-35.19,-68.44,west.angle);
  post(0,2.401,0,.065,4.81,0x85898b);
  post(0,.52,0,.104,1.06,0x717379);
  m.rod(0,4.78,0,.362,4.83,0,.045,0x48494d);
  solid(new T.CylinderGeometry(.17,.346,.168,16),.49,4.835,0,1,1,1,iron);
  post(.49,4.729,0,.273,.066,0xfbf1ca);
  obstacle(0,0,.21,.21,4.88,-.1);
  finish('Thompson Yates · veterinary entrance and lawn',119);
  matrix.identity();
  for(let x=23.7;x<47.45;x+=.69)for(let z=-94.8;z< -86;z+=.73){
    const X=x+r()*.34,Z=z+r()*.34;
    if(!inside([garden],X,Z)||trees.some(([u,v])=>Math.hypot(X-u,Z-v)<.56))continue;
    const h=(Z< -90?.18:.32)+r()*.32;
    solid(leaf,X,heightAt(X,Z)+h*.62,Z,.42+r()*.3,h,.55,
      [0x8b9a50,0xa1ab65,0x718639,0x627444,0x9caa54][Math.floor(r()*5)],shrub);
  }
  // The return outside the glazed plant is a continuous hedge.
  const hedge=line([23.68,-89.24],[37.94,-87.96]);
  for(let i=0;i<=14;i++){
    const [x,z]=hedge.xy(i,0);
    solid(leaf,x,heightAt(x,z)+.81,z,.99,.719,.89,i%3?0xc1c775:0xb1bc75,shrub);
  }
  at(...hedge.xy(7,0),hedge.angle);
  obstacle(0,0,14.79,1.59,1.46,-.5);
  at(42.44,-90.5);
  obstacle(0,0,6.37,4.54,1,-.7);
  finish('Dover Street · Energy Centre gardens',129);
  matrix.identity();
  // Round black bollards with a ribbed stainless lamp just below the cap.
  const dome=new T.SphereGeometry(1,12,6);
  for(const [x,z] of bollards){
    at(x,z);
    post(0,.437,0,.095,.846,iron);post(0,.154,0,.119,.278,0x353438);
    post(0,.86,0,.103,.281,0xced2c8);
    for(let i=0;i<=5;i++)post(0,.747+.047*i,0,.109,.017,i===5?iron:0x717779);
    for(const y of [.312,.717,1.008])post(0,y,0,.121,.047,iron);
    solid(dome,0,1.032,0,.126,.076,.126,iron);
    obstacle(0,0,.224,.224,1.13,-.5);
  }
  // Square iron manholes, recessed channels and transverse trench drains.
  matrix.identity();
  for(const [x,z,a] of [[-32.02,-64.58,-.08],[-7.43,-63.34,.089],[5.36,-68.21,.089],[26.61,-79.96,-.089],[54.68,-83.29,.084],[11.3,-83.47,-.088],
    [41.91,-66.62,.092],[22.3,-66.11,.096],[-8.29,-82.68,-.089]]){
    const edge=line([x,z],[x+Math.cos(a),z-Math.sin(a)]);
    mark(edge.xy(-.36,0),edge.xy(.36,0),.69,slate,.038);
    mark(edge.xy(-.32,0),edge.xy(.32,0),.617,iron,.041);
    for(let k=-4;k<=4;k++)mark(edge.xy(-.279,k*.061),edge.xy(.279,k*.061),.042,slate,.044);
  }
  for(const [x,z] of [along(-14,-2.72),along(27,-2.71),[40.66,-83.19],[40.34,-78.32],[52.4,-65.54]]){
    const grate=line([x,z],[x+.54,z+.042]);
    mark([x,z],grate.xy(.54,0),.344,iron,.038);
    for(let i=0;i<=9;i++)mark(grate.xy(.06*i,-.159),grate.xy(.06*i,.159),.026,0x656269,.043);
  }
  strip([51.42,-70.04],[51.98,-64.08],.42,setts,.037);
  mark([51.42,-70.04],[51.98,-64.08],.135,iron,.043);
  for(let i=0;i<75;i++){
    const x=51.42+i*.0075,z=-70.04+i*.0798;
    mark([x-.064,z+.006],[x+.064,z-.006],.023,0x787678,.047);
  }
  finish('Dover Street · cast iron and drainage',84);
  matrix.identity();
  laboratoryYard(T,m,mat,paving,turf,heightAt);
}
