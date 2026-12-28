import {inRange} from './flight-view.js';
// Shared instanced tree meshes. The high and low variants use the same branch
// tips, trunk and atlas coordinates to avoid a change of silhouette at distance.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { toPts, inside, rng } from './geom.js';

const CELL = 100, FAR = 241;
const V = THREE.Vector3;
function treeAtlas() {
  const r=rng(839);
  const c=document.createElement('canvas'); c.width=1024; c.height=512;
  const g=c.getContext('2d');
  // Dense leaf tile, then a transparent spray of leaves for the edges of each crown.
  for(let i=0;i<2;i++) {
    const dx=i*448;
    if(!i){g.fillStyle='#324927';g.fillRect(0,0,448,512)}
    const count=i?243:7700;
    g.save();g.beginPath();g.rect(dx,0,448,512);g.clip();
    for(let k=0;k<count;k++){
      const a=r()*Math.PI*2, length=i?10+13*r():3.75+6*r(), radius=Math.sqrt(r());
      const x=dx+(i?224+191*Math.cos(a)*radius:448*r());
      const y=i?255+218*Math.sin(a)*radius:512*r();
      const angle=i?a+Math.PI*.5+(r()-.5)*2.2:a;
      const light=23+13*k/count+24*r()+5*Math.cos(x*.054+y*.02);
      g.setTransform(Math.cos(angle),Math.sin(angle),-Math.sin(angle),Math.cos(angle),x,y);
      g.fillStyle='#15301ba8';g.beginPath();g.ellipse(2,2,length*.56,length*.92,0,0,Math.PI*2);g.fill();
      g.fillStyle='hsl('+(75+33*r())+',47%,'+light+'%)';
      g.beginPath();g.moveTo(0,-length);g.quadraticCurveTo(length,length*.05,0,length);
      g.quadraticCurveTo(-length,-length*.1,0,-length);g.fill();
      g.fillStyle='#132d174a';
      g.beginPath();g.moveTo(0,-length);g.quadraticCurveTo(length,length*.05,0,length);g.fill();
    }
    g.restore();
  }
  // Bark strip with long fissures and paler plates.
  g.fillStyle='#6d543f';g.fillRect(896,0,128,512);
  for(let j=0;j<1400;j++){
    const x=898+124*r(),y=512*r();
    g.strokeStyle=r()<.56?'#2e29214a':'#c6a57d42';g.lineWidth=1+r()*2.4;
    g.beginPath();g.moveTo(x,y);g.lineTo(x+2,y+8);g.lineTo(x-1,y+14+43*r());g.stroke();
  }
  const map=new THREE.CanvasTexture(c);map.colorSpace=THREE.SRGBColorSpace;
  return map;
}

function matureBroadleaf(limb,patch,directions,r,close){
  // Open-grown broadleaf. Several irregularly spaced leaders split low
  // on the trunk. Independent seeds keep the branch ends fixed across LODs.
  const fork=new V(.06,1.21,-.091);
  limb(new V(0,-.16,0),fork,.156,.113);
  limb(fork,new V(-.16,3.48,.15),.118,.064);
  if(close)for(let i=0;i<7;i++){
    const a=i*.898;
    limb(new V(.32*Math.cos(a),.035,.32*Math.sin(a)),new V(0,.353,0),.037,.068);
  }
  for(let i=0;i<9;i++){
    const a=i*2.4+directions()*.57,t=i/9;
    const y=3.36+t*2.87+directions()*.37,span=(1.81+directions()*.54)*(1-t**3);
    const center=new V(Math.cos(a)*span,y,Math.sin(a)*span);
    const joint=new V(.49*center.x,1.95+1.42*t,.54*center.z);
    const branch=new V(.061-.155*t,1.21+1.42*t,-.085+.14*t);
    limb(branch,joint,.08-.031*t,.045);limb(joint,center,.052,.019);
    for(let j=-1;j<2;j++){
      const u=a+.49*j,reach=span*(j?.936:1.09);
      const tip=new V(Math.cos(u)*reach,y+directions()*.99+(j===0?.41:-.27),Math.sin(u)*reach);
      if(close&&j)limb(joint,tip,.041,.015);
      const radius=.76+directions()*.418,tint=[0xd3dcaa,0xbacb9b,0xcdda91,0xe9e9a8][(i+j+1)%4];
      const crown=new THREE.SphereGeometry(1,close?8:6,close?6:4),p=crown.attributes.position;
      for(let k=0;k<p.count;k++){
        const x=p.getX(k),b=p.getY(k),z=p.getZ(k);
        const d=radius*(.92+.161*Math.sin(x*16+b*19+z*9+a));
        p.setXYZ(k,tip.x+x*d,tip.y+b*d*1.17,tip.z+z*d);
      }
      patch(crown,0,tint,.76+.54*t);
      if(close)for(let j=0;j<32;j++){
        const phi=j*2.4+r()*.4,v=1-2*(j+.5)/32,k=Math.sqrt(1-v*v);
        const dir=new V(k*Math.cos(phi),v,k*Math.sin(phi));
        const spray=new THREE.PlaneGeometry(.632+r()*.49,.719+r()*.379);
        spray.rotateZ(phi).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V(0,0,1),dir));
        spray.translate(tip.x+dir.x*radius,tip.y+dir.y*radius*1.13,tip.z+dir.z*radius);
        patch(spray,1,tint,1.02+.33*t+.25*v);
      }
    }
  }
}

function prototypes(type,close){
  // Street trees have open crowns, with smaller cores and more leaf sprays
  // to let the sky and the buildings show between branches at walking height.
  const kind=type===1?1:0,street=type===2,sprays=street?41:15;
  const parts=[],r=rng(151+kind),directions=rng(721+kind);
  function patch(geo,tile,tint,shade) {
    const p=geo.attributes.position,uv=geo.attributes.uv,c=new THREE.Color(tint);
    const colors=new Float32Array(p.count*3);
    for(let i=0;i<p.count;i++){
      const u=tile===0?Math.abs(uv.getX(i)*2-1):uv.getX(i),v=uv.getY(i);
      uv.setXY(i,(tile===2?903+u*114:tile*448+9+u*430)/1024,.018+.964*v);
      const k=shade*(tile===2?.65+.54*v:.66+.71*v);
      colors.set([c.r*k,c.g*k,c.b*k],i*3);
    }
    geo.setAttribute('color',new THREE.BufferAttribute(colors,3));
    parts.push(geo);
  }
  const up=new V(0,1,0);
  function limb(a,b,w,v){
    const step=b.clone().sub(a),center=a.clone().lerp(b,.5);
    const geo=new THREE.CylinderGeometry(v,w,step.length(),close?7:4,1,true);
    geo.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(up,step.normalize()));
    patch(geo.translate(center.x,center.y,center.z),2,0xffffff,1.14);
  }
  function finish(){
    const geo=mergeGeometries(parts);
    parts.forEach(p=>p.dispose());
    return geo;
  }
  if(type===3){
    matureBroadleaf(limb,patch,directions,r,close);
    return finish();
  }
  const count=kind?13:11;
  limb(new V(0,0,0),new V(.08,kind?7.68:5.9,-.04),.215,.048);
  if(close){
    for(let i=0;i<5;i++){
      const a=i*1.26;
      limb(new V(.51*Math.cos(a),.04,.51*Math.sin(a)),new V(0,.59,0),.089,.118);
    }
  }
  for(let i=0;i<count;i++){
    const a=i*2.39+.31*directions(),t=i/(count-1);
    const y=kind?3.4+t*4.9:4.12+2.34*t+.32*directions();
    const width=kind?1.48-1.05*t:1.28+.45*directions();
    const spread=kind?1.02*(1-t):(1.58+.42*directions())*Math.sqrt(1-t*t);
    const x=spread*Math.cos(a),z=spread*Math.sin(a),h=kind?1.03:1.22+.29*directions();
    const tint=kind?0xaed8b6:i%3===1?0xe5efb7:0xf6ffdc;
    const light=.76+.37*t+.19*directions();
    if(close||i%2===0) {
      const b=new V(x,y,z);
      const joint=new V(x*.65,kind?y-.23:y-1.12,z*.65);
      const base=new V(.055,kind?y-.46:y-1.95,-.03);
      limb(base,joint,kind?.073:.108,.059);
      if(close){
        limb(joint,b,.067,.027);
        limb(joint,new V(x+.61*Math.sin(a),y-.46,z-.61*Math.cos(a)),.043,.022);
      }
    }
    const crown=new THREE.SphereGeometry(1,close?8:5,close?6:4),p=crown.attributes.position;
    for(let k=0;k<p.count;k++){
      const u=p.getX(k),v=p.getY(k),w=p.getZ(k);
      const d=(.96+.128*Math.sin(14*u+15*v-17*w+a))*(kind?1-v*.36:street&&close?.77:1);
      p.setXYZ(k,x+u*d*width,y+v*d*h,z+w*d*width);
    }
    patch(crown,0,tint,light);
    if(close)for(let j=0;j<sprays;j++){
      // Leaf sprays tilted across the tangent, with holes against the sky.
      const phi=2.4*j+r()*.35,vy=1-2*(j+.5)/sprays,horizontal=Math.sqrt(1-vy*vy);
      const dir=new V(horizontal*Math.cos(phi),vy,horizontal*Math.sin(phi));
      const size=.97+.47*r();
      const tuft=new THREE.PlaneGeometry(size,size*.89);
      tuft.rotateZ(phi);
      tuft.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V(0,0,1),dir));
      tuft.rotateY(.53);
      tuft.translate(x+dir.x*width*.89,y+dir.y*h*.89,z+dir.z*width*.89);
      patch(tuft,1,tint,light*(1.12+.21*vy));
    }
  }
  return finish();
}

// A single translucent instanced plane batch supplies soft contact shade
// outside the directional light's high-resolution Quadrangle shadow area.
function shadePatches(transforms){
  const c=document.createElement('canvas');c.width=c.height=128;
  const g=c.getContext('2d'),r=rng(720);
  for(let i=0;i<23;i++){
    const a=2.39*i,d=r()*36,x=67+d*Math.sin(a),z=65+d*Math.cos(a),w=18+r()*13;
    const gradient=g.createRadialGradient(x,z,0,x,z,w);
    gradient.addColorStop(0,'rgba(255,255,255,.092)');gradient.addColorStop(1,'rgba(255,255,255,0)');
    g.fillStyle=gradient;g.fillRect(0,0,128,128);
  }
  const trunk=g.createRadialGradient(49,49,0,49,49,15);
  trunk.addColorStop(0,'rgba(255,255,255,.68)');trunk.addColorStop(1,'rgba(255,255,255,0)');
  g.fillStyle=trunk;g.fillRect(0,0,128,128);
  const mat=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),color:0x132435,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
  const mesh=new THREE.InstancedMesh(new THREE.PlaneGeometry(7.4,7.4).rotateX(-Math.PI/2),mat,transforms.length);
  transforms.forEach((m,i)=>mesh.setMatrixAt(i,m));
  mesh.computeBoundingSphere();return mesh;
}

export function buildTrees(data, heightAt, buildings, ground) {
  const r = rng(42), pts = [];
  const inBuilding = (x, z) => buildings.grid.at(x, z).some(b => inside(b.rings, x, z));
  const free = (x, z) => !ground.blocked(x, z) && ![[0, 0], [2.5, 0], [-2.5, 0], [0, 2.5], [0, -2.5]].some(([a, b]) => inBuilding(x + a, z + b));
  for (let i = 0; i < data.trees.length; i += 2) if (!inBuilding(data.trees[i], data.trees[i + 1])) pts.push([data.trees[i], data.trees[i + 1], r() < 0.15 ? 1 : 0]);

  // clustered scatter: jittered grid, kept where a low-frequency noise field is high (groves) and the ground is free
  const ph = [r() * 6.3, r() * 6.3, r() * 6.3];
  const grove = (x, z) => (Math.sin(x / 37 + ph[0]) + Math.sin(z / 29 + ph[1]) + Math.sin((x + z) / 53 + ph[2])) / 3;
  const scatter = (ring, step, keep, conifers) => {
    let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
    for (const [x, z] of ring[0]) { x0 = Math.min(x0, x); z0 = Math.min(z0, z); x1 = Math.max(x1, x); z1 = Math.max(z1, z); }
    for (let x = x0; x < x1; x += step) for (let z = z0; z < z1; z += step) {
      const px = x + r() * step, pz = z + r() * step;
      if (grove(px, pz) + r() * 0.5 < keep || !inside(ring, px, pz) || !free(px, pz)) continue;
      pts.push([px, pz, r() < conifers ? 1 : 0]);
    }
  };
  for (const a of data.areas) {
    if (a.k === 'wood') scatter(a.rings.map(toPts), 6, -0.35, 0.35);
    else if (a.k === 'park' || (a.k === 'grass' && data.trees.length === 0)) scatter(a.rings.map(toPts), 13, 0.25, 0.1);
  }

  // The old garden tree position is now part of the resurfaced apron.
  // Replace legacy scatter before adding the surveyed Whelan group.
  for(let i=pts.length-1;i>=0;i--){
    const [x,z]=pts[i];
    if(x> -53&&x< -37&&z> -77&&z< -54)pts.splice(i,1);
  }
  // Fixed street planting uses the same mesh batches and LOD switch.
  pts.push(...(data.fixedTrees??[]));
  const fixedRandom=rng(4071);
  // The surveyed garden has mature broadleaf trees planted around its perimeter.
  const mature=new Map(toPts(data.matureTrees??[]));
  // one InstancedMesh per prototype per cell
  const protos = [0,1,2,3].map(k=>[prototypes(k,true),prototypes(k,false)]);
  const material=new THREE.MeshLambertMaterial({map:treeAtlas(),vertexColors:true,alphaTest:.43});
  // The first two tiles of the atlas are foliage. Ease them out when
  // the chase camera travels inside a crown. Bark, distant trees and
  // their shadows stay solid. Keep the coverage pattern fixed on screen.
  material.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <alphatest_fragment>',`
      #include <alphatest_fragment>
      #if defined(USE_LOGDEPTHBUF) && defined(USE_MAP)
        float eyeDistance=vFragDepth-1.;
        if(vIsPerspective>0. && eyeDistance<2.4 && vMapUv.x<.875){
          float coverage=smoothstep(1.35,2.4,eyeDistance);
          float threshold=fract(52.982*fract(dot(floor(gl_FragCoord.xy),vec2(.06711,.00584))));
          if(coverage<=threshold)discard;
        }
      #endif
    `);
  };
  // Each instance is rooted at its trunk. Keep its whole crown on the same
  // side of the campus tint even when branches overhang the boundary.
  material.defines={...material.defines,CITY_AT_INSTANCE_ORIGIN:1};
  const cells=new Map(),shadows=[],lod=[];
  for (const p of pts) {
    const k = `${Math.floor(p[0] / CELL)},${Math.floor(p[1] / CELL)}`;
    if (!cells.has(k)) cells.set(k, protos.map(()=>[]));
    cells.get(k)[mature.get(p[0])===p[1]?0:p[2]].push(p);
  }
  const group = new THREE.Group(), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), col = new THREE.Color(), up = new THREE.Vector3(0, 1, 0);
  const crowns=[0xffffff,0xfefbdf,0xe0efd1,0xf6fff7].map(c=>new THREE.Color(c)),conifer=new THREE.Color(0xe6fff9);
  let triangles = 0;
  for (const lists of cells.values()) lists.forEach((list, kind) => {
    if (!list.length) return;
    const mesh = new THREE.InstancedMesh(protos[kind][0], material, list.length);
    list.forEach(([x,z,,width,height,tint], i) => {
      const rand=width?fixedRandom:r;
      const s=width??(mature.get(x)===z ? 1.46+r()*.63 : .75+r()*.55);
      q.setFromAxisAngle(up, rand() * Math.PI * 2);
      m4.compose(new THREE.Vector3(x, heightAt(x, z) - 0.15, z), q, new THREE.Vector3(s, height??s * (0.9 + r() * 0.25), s));
      mesh.setMatrixAt(i,m4);
      const y=heightAt(x,z);
      // A horizontal shade patch cuts through a sloping path. Sample the
      // grade across its footprint and anchor the offset in the same plane.
      const X=x+.86*s,Z=z+.86*s,shadow=new THREE.Matrix4().makeScale(s,1,s);
      shadow.elements[1]=(heightAt(X+3*s,Z)-heightAt(X-3*s,Z))/6;
      shadow.elements[9]=(heightAt(X,Z+3*s)-heightAt(X,Z-3*s))/6;
      shadows.push(shadow.setPosition(X,heightAt(X,Z)+.032,Z));
      const radius=.174*s;
      const ring=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[x+u*radius,z+v*radius]);
      buildings.grid.add({base:y,top:y+3.3,rings:[ring]},x-radius,z-radius,x+radius,z+radius);
      col.copy(kind===1 ? conifer : crowns[Math.floor(rand() * crowns.length)]).offsetHSL((rand() - 0.5) * 0.04, (rand() - 0.5) * 0.08, (rand() - 0.5) * 0.06);
      if(tint)col.multiply(new THREE.Color(tint));
      mesh.setColorAt(i, col);
    });
    mesh.computeBoundingSphere();
    triangles+=list.length*protos[kind][0].index.count/3;
    lod.push({mesh,variants:protos[kind]});
    mesh.castShadow=true;
    group.add(mesh);
  });
  if(shadows.length)group.add(shadePatches(shadows));
  const update=(cam,range=0)=>{
    for(const {mesh,variants} of lod){
      const d=mesh.boundingSphere.center.distanceTo(cam)-mesh.boundingSphere.radius;
      mesh.visible=range?inRange(cam,mesh.boundingSphere,FAR,range):d<FAR;
      mesh.geometry=variants[d<48?0:1];
    }
  };
  return { group, update, positions:pts, stats: { trees: pts.length, drawCalls: group.children.length, triangles } };
}
