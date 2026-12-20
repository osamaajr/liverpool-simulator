import {seating} from './interactions.js';
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {rng,toPts} from './geom.js';
import {quadLawn} from './quad-lawn.js';
import {quadCourt} from './landmarks/quad-court.js';
import {planting} from './planting.js';
const rand=rng(1892);
export function surface(grass){
  const c=document.createElement('canvas');c.width=c.height=512;
  const g=c.getContext('2d');
  g.fillStyle=grass?'#88a045':'#827f74';g.fillRect(0,0,512,512);
  if(!grass)for(let y=0;y<512;y+=32)for(let x=y%64?-64:0;x<512;x+=64){
    g.fillStyle='hsl(36,18%,'+(65+rand()*10)+'%)';g.fillRect(x+1,y+1,63,31);
    g.fillStyle='#ffffff44';g.fillRect(x+1,y+1,63,1)
  }
  if(grass){
    g.fillStyle='#dfe98d19';g.fillRect(0,0,256,512);
    for(let i=0;i<43000;i++){
      const x=rand()*512,y=rand()*512;
      g.fillStyle=['#263e1c63','#61793199','#eef38870','#c3c8635a'][i%4];
      g.beginPath();g.moveTo(x,y);g.lineTo(x+1.7,y);g.lineTo(x+rand()*6-3,y-rand()*8);g.fill();
    }
  }else{
    for(let i=0;i<2000;i++){
      g.fillStyle=rand()>.5?'#392c241b':'#f5f1db2a';
      g.fillRect(rand()*512,rand()*512,.8+rand()*2,.8+rand()*1.9);
    }
  }
  const d=g.getImageData(0,0,512,512);
  for(let i=0;i<d.data.length;i+=4){
    const x=i/4%512,y=i>>11;
    const v=(rand()-.5)*(grass?58:24)+(grass?8*Math.sin(x*.049)*Math.sin(y*.086):0);
    for(let j=0;j<3;j++)d.data[i+j]+=v;
  }
  g.putImageData(d,0,0);
  const map=new T.CanvasTexture(c);map.wrapS=map.wrapT=T.RepeatWrapping;map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;map.repeat.setScalar(.165);
  return new T.MeshLambertMaterial({map,side:T.DoubleSide});
}
export function garden(plaza,buildings){
  const group=new T.Group(),stone=surface(false),turf=surface(true);
  const cx=10.5,cz=-5.2;
  const court=new T.Shape(toPts(plaza.rings[0]).map(([x,z])=>new T.Vector2(x,-z)));
  group.add(new T.Mesh(new T.ShapeGeometry(court).rotateX(-Math.PI/2).translate(0,.012,0),stone));
  const floor=quadLawn(group,plaza.rings.slice(1),cx,cz,stone,turf);
  buildings.quadFloor=floor;
  const parts=[];
  function part(g,color,x,y,z,a=0){
    g.rotateY(a).translate(x,y+floor(x,z),z);const c=new T.Color(color),col=[];
    for(let i=0;i<g.attributes.position.count;i++)col.push(c.r,c.g,c.b);
    g.setAttribute('color',new T.Float32BufferAttribute(col,3));parts.push(g.index ? g.toNonIndexed() : g);
  }
  const box=(x,y,z,w,h,d,c,a)=>part(new T.BoxGeometry(w,h,d),c,x,y,z,a);
  function obstacle(x,z,w,d,a,h){
    const ring=[[-w,-d],[w,-d],[w,d],[-w,d]].map(([u,v])=>[x+(u*Math.cos(a)+v*Math.sin(a))/2,z+(v*Math.cos(a)-u*Math.sin(a))/2]);
    buildings.grid.add({rings:[ring],base:0,top:h+floor(x,z)},x-w-d,z-w-d,x+w+d,z+w+d);
  }
  planting(group,floor,part,obstacle);
  group.add(quadCourt(T,buildings,turf));
  // Leave gaps in the seats where the two approaches reach the central disk.
  for(const a of [-1.2,-.12,.96,2.47,3.65]){
    const x=cx+3.6*Math.sin(a),z=cz+3.6*Math.cos(a);
    const slat=(u,y,v,w,h,d,c)=>box(x+u*Math.cos(a)+v*Math.sin(a),y,z-u*Math.sin(a)+v*Math.cos(a),w,h,d,c,a);
    for(const s of [-.84,.84]){slat(s,.25,0,.1,.48,.5,'#495458');slat(s,.68,.26,.07,.62,.075,'#394449')}
    for(let j=0;j<6;j++)slat(0,.515,.1*j-.25,2.16,.06,.085,'#ab7040');
    for(let j=0;j<4;j++)slat(0,.65+.095*j,.2,2.16,.082,.06,'#be8351');
    obstacle(x,z,2.16,.6,a,1);
    seating(buildings,new T.Matrix4().makeRotationY(a).setPosition(x,floor(x,z),z),0,.545,-.05,2.16,0);
  }
  part(new T.CylinderGeometry(.083,.12,5.42,12),'#c3bfaf',cx,2.71,cz);
  part(new T.CylinderGeometry(.105,.105,1.3,12),'#fffae4',cx,6,cz);
  obstacle(cx,cz,.22,.22,0,6.7);
  group.add(new T.Mesh(mergeGeometries(parts),new T.MeshLambertMaterial({vertexColors:true})));
  return group;
}
