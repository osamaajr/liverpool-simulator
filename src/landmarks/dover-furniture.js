import {line} from './exterior.js';
import {inside,rng} from '../geom.js';
import {campusArt} from './campus-art.js';
import {along,garden,island,pocket,trees,serviceWall,bollards} from './dover-plan.js';

function bark(T,{canvas,texture}){
  const g=canvas(256,256),r=rng(503);
  g.fillStyle='#4d392c';g.fillRect(0,0,256,256);
  const chips=['#36271ed9','#75513bd6','#271c1780','#88694ba1','#493429'];
  for(let i=0;i<6500;i++){
    const a=r()*Math.PI,c=Math.cos(a),s=Math.sin(a);
    g.setTransform(c,s,-s,c,256*r(),256*r());
    g.fillStyle=chips[i%chips.length];
    g.fillRect(-2,-1,1+r()*8,1+r()*2);
  }
  const mat=new T.MeshLambertMaterial({map:texture(g),vertexColors:true});
  mat.userData.uv=true;
  return mat;
}

export function doverFurniture(T,m,mat,heightAt,{fill,mark,strip,setts}){
  const {matrix,box,rod,post,solid,obstacle,finish}=m;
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
  turf.userData.uv=true;turf.userData.metres=1.76;
  fill(island,turf,.028);fill(pocket,turf,.028);fill(garden,soil,.028);
  for(const [x,z] of trees.slice(0,4)){
    fill(Array.from({length:16},(_,i)=>[x+.68*Math.sin(i*.3927),z+.68*Math.cos(i*.3927)]),soil,.033);
  }
  const shrub=campusArt(T).shrub,leaf=new T.IcosahedronGeometry(1,1);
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
  for(const [x,z,a] of [[26.61,-79.96,-.089],[54.68,-83.29,.084],[11.3,-83.47,-.088],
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
}
