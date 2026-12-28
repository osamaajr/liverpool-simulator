import {rng} from '../geom.js';
import {ashtonRoad as road} from './ashton-plan.js';

// Distances along Ashton and offsets from the centre of the planting strip.
const start=8,end=42,centre=-10.36,half=.985,rim=.12;
const at=(u,d)=>road.xy(u,centre+d);
export const gate=[21.7,27.7];
const beds=[[start,gate[0]],[gate[1],end]];
const trunks=[12.36,18.31,31.18,37.88];
export const energyTrees=trunks.flatMap(u=>at(u,0));

export function bark(T,{canvas,texture}){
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
  if(mat.map)mat.map.userData.footing='mulch';
  mat.userData.uv=true;
  return mat;
}

export function energyFrontage(T,model,materials,heightAt,stripe){
  const {matrix,box,solid,finish,root}=model;
  const level=(u,d)=>heightAt(...at(u,d));
  // Split the footway at both ends and down both sides. No pavement
  // triangles under the soil, even where the road changes gradient.
  const left=-12.2-centre,right=-4.38-centre;
  function pave(a,b,l,h){
    const d=(l+h)/2;
    stripe(at(a,d),at(b,d),h-l,0xac9683,.014);
  }
  for(const [l,h] of [[left,-half],[half,right]]){
    pave(5,start,l,h);pave(start,end,l,h);pave(end,46,l,h);
  }
  pave(...gate,-half,half);
  pave(5,start,-half,half);pave(end,46,-half,half);
  for(const d of [left,right])stripe(at(d===right?9:5,d),at(46,d),.158,0xb8afa2,.028);

  // Short stone lengths follow the downhill grade and crossfall.
  function edging(u,d,w,depth,tint){
    const [x,z]=at(u,d);
    matrix.makeRotationY(road.angle).setPosition(x,heightAt(x,z),z);
    matrix.elements[1]=(level(u+w/2,d)-level(u-w/2,d))/w;
    matrix.elements[9]=(level(u,d+depth/2)-level(u,d-depth/2))/depth;
    box(0,.035,0,w,.1,depth,tint);
  }
  const soilMat=bark(T,materials),base=.024;
  const [x,z]=at(0,0);
  for(const [start,end] of beds){
    for(const s of [-1,1]){
      for(let u=start;u<end;u++){
        const a=Math.max(u,start+rim/2),b=Math.min(u+1,end-rim/2);
        edging((a+b)/2,s*half,b-a,rim,[0xbeb7ab,0xb8b1a6,0xc4bdb1][u%3]);
      }
      edging(s<0?start:end,0,rim,2*half+rim,0xbeb7ab);
    }
    const soil=new T.PlaneGeometry(end-start,2*half,Math.ceil(2*(end-start)),4).rotateX(-Math.PI/2);
    const {position:p,uv}=soil.attributes;
    for(let i=0;i<p.count;i++){
      const u=p.getX(i)+(start+end)/2,d=p.getZ(i);
      p.setXYZ(i,u,level(u,d)+base,d);
      uv.setXY(i,u/1.65,d/1.65);
    }
    soil.computeVertexNormals();
    matrix.makeRotationY(road.angle).setPosition(x,0,z);
    solid(soil,0,0,0,1,1,1,0xffffff,soilMat);
  }
  finish('Ashton Street · Energy Centre planting bed',154);

  const r=rng(415),leaf=new T.SphereGeometry(1,10,7),v=leaf.attributes.position;
  for(let i=0;i<v.count;i++){
    const x=v.getX(i),y=v.getY(i),z=v.getZ(i);
    const k=1+.09*Math.sin(9*x+4*y)*Math.cos(7*z-2*y);
    v.setXYZ(i,k*x,k*y,k*z);
  }
  leaf.computeVertexNormals();
  const tints=[0xc0dfa9,0xfff5c4,0xa7d2bf,0xe1edbd];
  // Allow room for the outer crowns and their irregular leaf contours.
  for(let u=start+.96;u<end-.96;u+=.78+r()*.32){
    if(trunks.some(t=>Math.abs(t-u)<.84)||(u>gate[0]-.97&&u<gate[1]+.97))continue;
    const side=r()<.5?-1:1,tint=tints[Math.floor(r()*tints.length)];
    for(let j=0;j<3;j++){
      const a=u+(j-1)*.29,d=side*(j===1?-.24:.24)+r()*.18-.09;
      const h=.21+r()*.16;
      solid(leaf,a,level(a,d)+base+h*.5,d,.34+r()*.19,h,.34+r()*.18,
        tint,materials.shrub,[r(),r(),1.05,.53]);
    }
  }
  finish('Ashton Street · shrubs',88);

  // Bend each blade out from a shaded base. Keep the tips inside the rim.
  const pos=[],colors=[],index=[],colour=new T.Color();
  for(const side of [-1,1])for(let u=start+.4;u<end-.4;u+=.27+r()*.26){
    if(u>gate[0]-.45&&u<gate[1]+.45)continue;
    const d=side*(.44+r()*.18),y=level(u,d)+base-.009;
    const tint=r()<.6?0x76963e:0x9ba94a,size=.2+r()*.22;
    for(let i=0;i<32;i++){
      const a=r()*Math.PI*2,c=Math.cos(a),s=Math.sin(a),spread=.07+r()*.195;
      const h=size*(1.16-spread*2+r()*.32),k=pos.length/3;
      colour.set(tint).multiplyScalar(.66+r()*.61);
      function point(t,w,b,gain){
        pos.push(u+c*t*spread-s*w,y+h*b,d+s*t*spread+c*w);
        colors.push(colour.r*gain,colour.g*gain,colour.b*gain);
      }
      point(.24,-.014,0,.25);point(.24,.014,0,.25);
      point(.55,-.011,.78,.88);point(.55,.011,.78,.88);point(1,0,1,1.45);
      index.push(k,k+1,k+2,k+1,k+3,k+2,k+2,k+3,k+4);
    }
  }
  const grass=new T.BufferGeometry();
  grass.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  grass.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  grass.setIndex(index);grass.applyMatrix4(matrix);grass.computeVertexNormals();
  const blades=new T.Mesh(grass,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
  blades.name='Ashton Street · grasses';blades.userData.limit=44;root.add(blades);
  matrix.identity();
}
