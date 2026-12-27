import {directory} from './landmarks/dover-plan.js';
import {more} from './map.js';
import {inside} from './geom.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Blue directory pylons with a local plan and directions from each side.
// Positions are estimated in the broad pavements near street junctions.
const sites=[
  [...directory,'Ashton Street',['School of Medicine',11,'School of Dentistry',8,6]],
  [-101.18,-97.36,1.45,'Dover Street',[8,'Brodie Tower',9,3,1]],
  [51,-219,.03,'Pembroke Place',['School of Dentistry','Liverpool Dental Hospital','School of Medicine',11,6]],
  [152,-191,-.37,'West Derby St',[11,'School of Medicine',12,'School of Dentistry',13]],
  [105.15,83.8,3.03,'University Square',[6,5,1,4,17]],
  [169.38,83.17,3.07,'Peach Street',[16,6,17,14,21]],
  [266,37,3.1,'Brownlow Hill',[13,14,16,17,5]],
  [381.06,9.92,1.38,'Grove Street',[14,15,16,17,18]],
  [161,178,-.1,'Peach Street',[17,18,19,21,22]],
  [31,246,-.13,'Mount Pleasant',[19,20,21,6,22]],
  [197,373,3.06,'Chatham Street',[23,22,24,25,21]],
  [184,451,-.08,'Abercromby Sq',[22,23,25,26,27]],
  [186.2,618.55,-.08,'Myrtle Street',[29,27,'Chatham Building',25,28]],
  // On the west pavement, parallel to the kerb, clear of the through lane.
  [67.55,452.9,1.487,'Bedford St South',[22,25,23,27,28]]
];
export function wayfinding(T,data,buildings,stops){
  const atlas=document.createElement('canvas');atlas.width=atlas.height=2048;
  const g=atlas.getContext('2d'),pieces=[],matrix=new T.Matrix4();
  g.fillStyle='#183454';g.fillRect(0,0,2048,2048);
  const diagram=document.createElement('canvas');diagram.width=224;diagram.height=205;
  const m=diagram.getContext('2d');
  m.fillStyle='#e0ddd4';m.fillRect(0,0,224,205);
  for(const b of data.buildings){
    if(b.backdrop)continue;
    m.beginPath();m.fillStyle='#415c75';
    for(const p of b.rings){
      m.moveTo(68+p[0]*.157,81+p[1]*.157);
      for(let i=2;i<p.length;i+=2)m.lineTo(68+p[i]*.157,81+p[i+1]*.157);
    }
    m.fill('evenodd');
  }
  function side(x,z,yaw,site,ids,slot){
    matrix.makeRotationY(yaw).setPosition(x,buildings.heightAt(x,z),z);
    const tx=(slot%8)*256,ty=Math.floor(slot/8)*512;
    g.save();g.translate(tx,ty);
    g.fillStyle='#ecbf5a';g.fillRect(0,6,256,7);
    g.font='bold 15px Arial';g.fillText('UNIVERSITY OF LIVERPOOL',15,41,226);
    g.fillStyle='white';g.font='bold 25px Arial';g.fillText(site,15,79,222);
    for(const [j,id] of ids.entries()){
      const [name,u,v]=typeof id==='string'?more.find(s=>s[0]===id):stops[id-1];
      const angle=Math.atan2(u-x,z-v)+yaw;
      const y=112+j*32;
      g.save();g.translate(26,y-5);g.rotate(Math.round(angle/(Math.PI/4))*Math.PI/4);
      g.strokeStyle='#fdcf69';g.lineWidth=3;g.beginPath();g.moveTo(0,9);g.lineTo(0,-8);
      g.moveTo(-7,-1);g.lineTo(0,-8);g.lineTo(7,-1);g.stroke();g.restore();
      g.fillStyle='white';g.font='bold 16px Arial';g.fillText(name,47,y,193);
    }
    g.drawImage(diagram,16,264);g.beginPath();g.arc(84+x*.157,345+z*.157,5,0,7);
    g.strokeStyle='white';g.lineWidth=2;g.stroke();g.fillStyle='#de5e3b';g.fill();g.restore();
    const plane=new T.PlaneGeometry(1.08,2.16);
    plane.translate(0,1.29,.083).applyMatrix4(matrix);
    const uv=plane.attributes.uv;
    for(let j=0;j<uv.count;j++)uv.setXY(j,(tx+1+uv.getX(j)*254)/2048,1-(ty+1+(1-uv.getY(j))*510)/2048);
    pieces.push(plane);
  }
  const post=(x,y,z,w,h,d)=>{
    const block=new T.BoxGeometry(w,h,d).translate(x,y,z).applyMatrix4(matrix);
    const uv=block.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,252/2048,42/2048);
    pieces.push(block);
  };
  for(const [index,[x,z,a,label,ids]] of sites.entries()){
    if(buildings.grid.at(x,z).some(b=>inside(b.rings,x,z)))continue;
    side(x,z,a,label,ids,index*2);
    side(x,z,a+Math.PI,label,ids,index*2+1);
    post(0,1.29,0,1.1,2.19,.16);post(0,.13,0,1.13,.26,.23);
    const r=[[-.55,-.1],[.55,-.1],[.55,.1],[-.55,.1]].map(([u,v])=>[x+u*Math.cos(a)+v*Math.sin(a),z-u*Math.sin(a)+v*Math.cos(a)]);
    const base=buildings.heightAt(x,z);
    buildings.grid.add({rings:[r],base,top:base+2.4},x-.65,z-.65,x+.65,z+.65);
  }
  const map=new T.CanvasTexture(atlas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  const mesh=new T.Mesh(mergeGeometries(pieces),new T.MeshLambertMaterial({map}));
  mesh.name='Campus directories';
  return mesh;
}
