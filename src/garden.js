import {pavingMaterial} from './paving-stone.js';
import {court as plan} from './quad-plan.js';
import {courtSurface} from './quad-stone.js';
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {rng,toPts} from './geom.js';
import {quadLawn} from './quad-lawn.js';
import {quadCourt} from './landmarks/quad-court.js';
import {planting} from './planting.js';

function paintGrass(){
  const rand=rng(1892),c=document.createElement('canvas');c.width=c.height=512;
  const g=c.getContext('2d');
  g.fillStyle='#8ba247';g.fillRect(0,0,512,512);
  for(let i=0;i<43000;i++){
    const x=rand()*512,y=rand()*512;
    g.fillStyle=['#263e1c63','#61793199','#eef38870','#c3c8635a'][i%4];
    g.beginPath();g.moveTo(x,y);g.lineTo(x+1.7,y);g.lineTo(x+rand()*6-3,y-rand()*8);g.fill();
  }
  const d=g.getImageData(0,0,512,512);
  for(let i=0;i<d.data.length;i+=4){
    const x=i/4%512,y=i>>11,u=x*Math.PI/256,v=y*Math.PI/256;
    // The clipped garden edges meet soft turf, without a repeated
    // checkerboard or a hard change halfway across every six metres.
    const n=(rand()-.5)*57+2.3*Math.sin(u+3*v)+1.7*Math.sin(5*u-2*v);
    for(let j=0;j<3;j++)d.data[i+j]+=n;
  }
  g.putImageData(d,0,0);
  const map=new T.CanvasTexture(c);map.wrapS=map.wrapT=T.RepeatWrapping;map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;map.repeat.setScalar(.165);
  map.userData.footing='grass';
  return map;
}

// The blades and grain always use the same seed. Share one image but
// let each garden change its tint, repeat and rotation independently.
let grassMap;
export function surface(grass,kind='york'){
  if(!grass)return pavingMaterial(kind);
  grassMap??=paintGrass();
  return new T.MeshLambertMaterial({map:grassMap.clone(),side:T.DoubleSide});
}

export function garden(plaza,buildings){
  const group=new T.Group(),stone=courtSurface('flags'),turf=surface(true);
  const {cx,cz,paving}=plan;
  turf.color.set(0xe4f1cc);
  const court=new T.Shape(toPts(plaza.rings[0]).map(([x,z])=>new T.Vector2(x,-z)));
  group.add(new T.Mesh(new T.ShapeGeometry(court).rotateX(-Math.PI/2).translate(0,paving,0),stone));
  const floor=quadLawn(group,plaza.rings.slice(1),cx,cz,stone,turf,courtSurface('gravel'),courtSurface('setts'));
  buildings.quadFloor=floor;
  const parts=[];
  function part(g,color,x,y,z,a=0){
    g.rotateY(a).translate(x,y+floor(x,z),z);const c=new T.Color(color),col=[];
    for(let i=0;i<g.attributes.position.count;i++)col.push(c.r,c.g,c.b);
    g.setAttribute('color',new T.Float32BufferAttribute(col,3));parts.push(g.index ? g.toNonIndexed() : g);
  }
  function obstacle(x,z,w,d,a,h){
    const ring=[[-w,-d],[w,-d],[w,d],[-w,d]].map(([u,v])=>[x+(u*Math.cos(a)+v*Math.sin(a))/2,z+(v*Math.cos(a)-u*Math.sin(a))/2]);
    buildings.grid.add({rings:[ring],base:0,top:h+floor(x,z)},x-w-d,z-w-d,x+w+d,z+w+d);
  }
  planting(group,floor,part,obstacle);
  group.add(quadCourt(T,buildings,turf));
  group.add(new T.Mesh(mergeGeometries(parts),new T.MeshLambertMaterial({vertexColors:true})));
  return group;
}
