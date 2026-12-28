// Ashton Street and the two corners of Brownlow Hill. Electrical Engineering
// faces the Victoria Gallery, with its long south wing along the road.
import {clearGlass,reflectPanes} from './glazing.js';
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {rng,toPts} from '../geom.js';
import {electricalEntrance} from './eee.js';
import {electronics} from './electronics.js';
import {engineeringFront} from './eee-south.js';
import {plaza} from './ashton-plaza.js';
import {scooters} from './scooters.js';
import {ashtonArt} from './ashton-art.js';
import {gallery,ashtonBay} from './gallery.js';
import {exterior} from './exterior.js';
import {cohenEntrance} from './cohen.js';
import {cohenCourt} from './cohen-court.js';
import {cohenExterior} from './cohen-exterior.js';

export default function ashton(data,buildings){
  const r=rng(1914),group=new T.Group(),m=new T.Matrix4(),batches=[[],[],[]];
  const materials=ashtonArt(T),model=exterior(T,buildings,materials);
  const ivory=0xd9d4c6,gray=0x888688,ink=0x232f36;
  const tile=document.createElement('canvas');tile.width=512;tile.height=512;
  const g=tile.getContext('2d');
  g.fillStyle='#c3bfb5';g.fillRect(0,0,512,512);
  for(let j=0;j<12;j++)for(let i=-1;i<6;i++){
    const v=227+Math.floor(27*r());
    g.fillStyle='rgb('+[v,v-1,v-2].join(',')+')';
    g.fillRect((i+j%2*.5)*512/6,j*512/12,84.65,42);
  }
  for(let i=0;i<8000;i++){g.fillStyle='#70563c13';g.fillRect(r()*512,r()*512,1.5,1.5)}
  const paneMap=document.createElement('canvas');paneMap.width=512;paneMap.height=512;
  const ctx=paneMap.getContext('2d');
  for(let i=0;i<4;i++){
    const grad=ctx.createLinearGradient(0,0,0,512);
    grad.addColorStop(0,'#243e48');grad.addColorStop(.24,'#57757f');grad.addColorStop(1,'#203640');
    ctx.fillStyle=grad;ctx.fillRect(i*128,0,128,512);
    for(let j=0;j<4;j++){ctx.fillStyle='#fdfae867';ctx.fillRect(i*128+r()*78,108+r()*140,30+r()*18,5)}
    if(i%2){ctx.fillStyle='#e8dbc732';for(let j=0;j<16;j++)ctx.fillRect(i*128,j*11,128,6)}
  }
  function add(geo,x,y,z,c,b=0){
    if(geo.index)geo=geo.toNonIndexed();
    geo.translate(x,y,z).applyMatrix4(m);
    const p=geo.attributes.position,uv=geo.attributes.uv,col=new T.Color(c),arr=new Float32Array(3*p.count),idx=Math.floor(r()*4);
    for(let i=0;i<p.count;i++){
      col.toArray(arr,i*3);
      if(b===1)uv.setXY(i,(p.getX(i)+p.getZ(i))*.18,p.getY(i)*.18);
      if(b===2)uv.setXY(i,(idx+.01+.98*uv.getX(i))*.25,uv.getY(i));
    }
    geo.setAttribute('color',new T.BufferAttribute(arr,3));batches[b].push(geo);
  }
  const box=(x,y,z,w,h,d,c,b=0)=>add(new T.BoxGeometry(w,h,d),x,y,z,c,b);
  const glass=(x,y,z,w,h,c=0xffffff)=>add(new T.PlaneGeometry(w,h),x,y,z,c,2);
  const clear=[];
  function pane(x,y,z,w,h,angle=0){
    clear.push(new T.PlaneGeometry(w,h).rotateY(angle).translate(x,y,z).applyMatrix4(m));
  }
  for(const [id,edge,span] of [['w42733274',2,6],['w42733276',3,5.51]]){
    const ring=toPts(data.buildings.find(b=>b.id===id).rings[0]);
    // Carve a light well behind the projecting glazed vestibule. Keep the
    // building's OSM outline for collision beyond the front steps.
    const [x0,z0]=ring[(edge+1)%ring.length], [x1,z1]=ring[edge];
    const length=Math.hypot(x1-x0,z1-z0),dx=(x1-x0)/length,dz=(z1-z0)/length;
    const shape=ring.map(([x,z])=>new T.Vector2(x,-z));
    const inset=[[span/2,0],[span/2,-2.5],[-span/2,-2.5],[-span/2,0]].map(([u,v])=>
      new T.Vector2(x0+dx*(length/2+u)-dz*v,-(z0+dz*(length/2+u)+dx*v)));
    shape.splice(edge+1,0,...inset);
    if(id==='w42733274'){
      cohenExterior(T,model,materials,ring,shape);
      cohenCourt(T,model,materials,ring);
      m.makeRotationY(-Math.atan2(dz,dx)).setPosition(x0,0,z0);
      cohenEntrance({group,buildings,m,mid:length/2,add,box,pane,glass});
      continue;
    }
    const h=23.8;
    m.identity();
    function shell(points,y,depth){
      const geo=new T.ExtrudeGeometry(new T.Shape(points),{depth,bevelEnabled:false});
      add(geo.rotateX(-Math.PI/2),0,y,0,0xe8e6df,1);
    }
    const lower=shape.map(p=>p.clone());
    for(const i of [2,3]){lower[i].x-=dx*1.32;lower[i].y+=dz*1.32}
    shell(lower,0,4.61);shell(shape,4.61,h-4.61);
    engineeringFront(T,model,materials,ring);
    model.finish('Ashton Street · EEE frontages');
    ring.forEach(([x,z],i)=>{
      const [X,Z]=ring[(i+1)%ring.length],w=Math.hypot(x-X,z-Z);
      m.makeRotationY(-Math.atan2(z-Z,x-X)).setPosition(X,0,Z);
      if(i===2)return;
      const entrance=i===edge;
      const band=(y,t,d,c)=>box(w/2,y,0,w+.19,t,d,c);
      if(entrance){
        const y=4.55;
        box(w/2,(y+h)/2,-1.25,span+.01,h-y,2.497,0xe8e6df,1);
        for(const s of [-1,1])box(w/2+s*(span+w)/4,.35,0,(w-span)/2,.7,.24,gray);
      }else band(.35,.7,.24,gray);
      if(!entrance)band(h,.28,.73,ink);
      // Repeating bands of bronze-framed glazing and bright ceramic spandrels.
      const n=Math.max(3,Math.round(w/7.8)),step=w/n;
      for(let j=0;j<n;j++){
        const u=(j+.5)*step;
        box(j*step,entrance?2.292:h/2,.12,.73,entrance?4.584:h,.43,ivory,1);
        for(let row=0;row<(entrance?1:6);row++){
          if(!row&&entrance&&j===1)continue;
          const y=row?4.11+row*3.08:2.76,k=row?1.72:3.36;
          box(u,y,.054,step-.55,k+.17,.15,0x602e26);
          for(let l=-2;l<=2;l++)glass(u+l*(step-.54)/5,y,.14,(step-.54)/5-.138,k,0xa9dfd6);
          box(u,y+k*.24,.169,step-.47,.08,.073,0x602e26);
          box(u,y-k/2-.14,.13,step-.36,.14,.27,0xaaa596);
        }
      }
      if(entrance)electricalEntrance({group,m,box,buildings,mid:w/2});
    });
  }
  for(const [i,parts] of batches.entries()){
    const mat=new T.MeshLambertMaterial({vertexColors:true});
    if(i){
      const map=new T.CanvasTexture(i===1?tile:paneMap);
      map.wrapS=map.wrapT=T.RepeatWrapping;map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;mat.map=map;
    }
    if(i===2)reflectPanes(mat,[],.36,1.44);
    group.add(new T.Mesh(mergeGeometries(parts),mat));
  }
  const vestibule=clearGlass(T,.27,1.18);
  vestibule.vertexColors=false;
  group.add(new T.Mesh(mergeGeometries(clear),vestibule));
  gallery(T,model,materials);
  ashtonBay(T,model,materials);
  model.finish('Ashton Street · Victoria Gallery & Museum');
  plaza(T,model,materials);
  model.finish('Ashton Street · museum signs and garden',157);
  scooters(T,model,materials,buildings);
  model.finish('Brownlow Hill · scooter parking',101);
  electronics(T,model,materials);
  group.add(model.root);
  return group;
}
