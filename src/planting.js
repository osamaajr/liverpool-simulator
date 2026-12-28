import {treeRing} from './quad-plan.js';
import {hillFront,planeTree} from './landmarks/brownlow-plan.js';
// Canvas foliage gives each clipped crown several thousand shaded leaves.
// Use geometry only for the contour, sprouts and ground-level blades.
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {rng} from './geom.js';

export function broadleafTexture(r) {
  const tile=document.createElement('canvas');tile.width=tile.height=512;
  const g=tile.getContext('2d');
  g.fillStyle='#2c441e';g.fillRect(0,0,512,512);
  for(let i=0;i<6800;i++){
    const x=r()*512,y=r()*512,a=r()*6.283,w=4+6*r(),h=w*1.84;
    const shade=19+15*i/6800+17*r()+6*Math.sin(x*.077)*Math.cos(y*.05);
    g.setTransform(Math.cos(a),Math.sin(a),-Math.sin(a),Math.cos(a),x,y);
    g.beginPath();g.ellipse(1,2,w*.64,h*.62,0,0,Math.PI*2);
    g.fillStyle='rgba(12,29,15,.5)';g.fill();
    g.beginPath();g.moveTo(0,-h*.6);g.quadraticCurveTo(w,-h*.32,0,h*.6);g.quadraticCurveTo(-w,h*.18,0,-h*.6);
    g.fillStyle='hsl('+(72+r()*23)+',53%,'+shade+'%)';g.fill();
    g.beginPath();g.moveTo(0,-h*.6);g.quadraticCurveTo(w,-h*.32,0,h*.6);
    g.fillStyle='#2035083d';g.fill();
  }
  const map=new T.CanvasTexture(tile);map.colorSpace=T.SRGBColorSpace;
  map.wrapS=map.wrapT=T.RepeatWrapping;
  return map;
}
function vertexColors(geo,shade) {
  const p=geo.attributes.position,c=new Float32Array(3*p.count);
  for(let i=0;i<p.count;i++)shade(p.getX(i),p.getY(i),p.getZ(i),i).toArray(c,3*i);
  geo.setAttribute('color',new T.BufferAttribute(c,3));return geo;
}

export function planting(group,floor,part,obstacle) {
  const r=rng(1836),bushes=[],sprouts=[],tints=[];
  const map=broadleafTexture(r);
  function hedge(x,y,z,w,h,d,a){
    y+=floor(x,z);
    const geo=new T.BoxGeometry(w,h,d,7,7,3);
    const p=geo.attributes.position,uv=geo.attributes.uv,n=geo.attributes.normal;
    const base=.76+r()*.25;
    vertexColors(geo,(u,v,q,i)=>{
      const ripple=.044*Math.sin(24*u+18*v+23*q)+.018*Math.sin(31*u-24*v+19*q);
      const k=1+ripple-.05*Math.pow(Math.abs(8*u*v*q/w/h/d),3);
      p.setXYZ(i,u*k,v*k,q*k);
      uv.setXY(i,(n.getX(i)?q:u)*.55,(n.getY(i)?q:v)*.55);
      return new T.Color(0xf4fff1).multiplyScalar(base*(.77+v*.79/h+ripple*2));
    });
    bushes.push(geo.rotateY(a).translate(x,y,z));
    const ca=Math.cos(a),sa=Math.sin(a);
    for(let j=0;j<100*(w*h+w*d+h*d);j++){
      let u=r()-.5,q=r()-.5,v=r()-.5;
      if(j%4===0)v=.5;else if(j%4===1)u=Math.sign(u)*.5;else q=Math.sign(q)*.5;
      const X=x+u*w*ca+q*d*sa,Y=y+v*h,Z=z+q*d*ca-u*w*sa;
      const m=.028+r()*.045,b=r()*6.28,U=m*Math.sin(b),V=m*Math.cos(b);
      sprouts.push(X-U,Y-.022,Z-V, X,Y+m*1.6,Z, X+U,Y+.02,Z+V);
      const c=new T.Color(r()<.4?0x92b53c:0x54782b).multiplyScalar((.6+r()*.6)*(.83+.8*v));
      for(let k=0;k<3;k++)tints.push(c.r,c.g,c.b);
    }
  }
  // Each side begins at the edge of its path. The west and east
  // entrances to the circle are offset, so the two rows differ in length.
  for(const {angle,point:[x,z]} of treeRing){
    const a=Math.PI/2-angle,base=2.06+r()*.11;
    const bark=new T.CylinderGeometry(.061,.102,2.68,10,9);
    const pos=bark.attributes.position;
    for(let i=0;i<pos.count;i++){
      const u=pos.getX(i),v=pos.getY(i),q=pos.getZ(i);
      const scale=1+.037*Math.sin(36*u+4*v+21*q)+.27*Math.exp(-10*(v+1.34));
      pos.setXYZ(i,u*scale+.017*Math.sin(3*v+angle),v,q*scale);
    }
    bark.computeVertexNormals();
    part(bark,0x716452,x,1.345,z,angle);
    for(const s of [-1,1]){
      part(new T.CylinderGeometry(.026,.051,.775,7).rotateZ(-s*.804),0x68533b,
        x+s*.275*Math.sin(a),2.176+r()*.1,z+s*.275*Math.cos(a),a-Math.PI/2);
    }
    part(new T.CylinderGeometry(.159,.186,.021,16),0x726047,x,.013,z);
    obstacle(x,z,.196,.196,0,4.47);
    const height=2.04+r()*.297;
    hedge(x,base+height/2,z,1.986+r()*.19,height,1.07+r()*.187,a-Math.PI/2);
  }
  group.add(new T.Mesh(mergeGeometries(bushes),new T.MeshLambertMaterial({map,vertexColors:true})));
  function detail(pos,colors){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    const m=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
    m.material.userData.night='foliage';
    group.add(m);return m;
  }
  detail(sprouts,tints);
  const blades=[],colors=[];
  for(let j=0;j<12500;j++){
    const x=-10.6+r()*35.6,z=-20.3+r()*41,y=floor(x,z,true);
    if(y===null)continue;
    const base=y+.011;
    const height=.032+.042*r();
    const c=new T.Color(j%4?0x97b451:0xd0cb60).multiplyScalar(.75+.3*r());
    for(let k=0;k<3;k++){
      const a=k*2+j,dx=Math.cos(a)*.018,dz=Math.sin(a)*.018;
      blades.push(x-dx,base,z-dz, x+.033*k-.024,base+height,z+.02*k, x+dx,base,z+dz);
      colors.push(c.r*.36,c.g*.36,c.b*.36,c.r,c.g,c.b,c.r*.56,c.g*.56,c.b*.56);
    }
  }
  const turf=detail(blades,colors);
  group.userData.grass=turf;
}

// Broadleaf trees along the museum fence, pavement and Ashton Street.
export function avenue(buildings,extra=[]){
  return broadleafTrees(buildings,[[...hillFront.xy(...planeTree),1.48],
    [62,12,.97],[67.82,6.55,.92],...extra]);
}

export function broadleafTrees(buildings,placements){
  const r=rng(420),wood=[],crowns=[];
  for(const [x,z,s,narrow,airy,tint=0xdbeabe] of placements){
    const trunk=new T.CylinderGeometry(airy ? .062 : .09,airy ? .121 : .188,4.32,9).translate(x,2.16,z);
    wood.push(trunk);
    const ring=[[-.14,-.14],[.14,-.14],[.14,.14],[-.14,.14]].map(([dx,dz])=>[x+dx,z+dz]);
    buildings.grid.add({rings:[ring],base:0,top:4.4},x-.2,z-.2,x+.2,z+.2);
    // Smaller branch-end clusters leave daylight through young street trees.
    if(airy)wood.push(new T.CylinderGeometry(.024,.068,2.3,7).translate(x,5.45,z));
    const clusters=airy?19:8;
    for(let j=0;j<clusters;j++){
      const a=j*2.4+x,h=(4.8+r()*1.9)*s,span=(j===7?0:1+r()*.76)*s;
      // Young street trees have high, upright crowns over the shop signs.
      const reach=airy?(1.91-j*.077)*s*(.78+r()*.5):narrow?span*.57:span;
      const X=x+Math.sin(a)*reach,Z=z+Math.cos(a)*reach,Y=airy?4.15+j*.258*s:narrow?5.12+j*.41*s:(j===7?7*s:h);
      const start=new T.Vector3(x,airy?2.94+j*.18:2.68+r(),z),end=new T.Vector3(X,Y,Z);
      const delta=end.clone().sub(start);
      wood.push(new T.CylinderGeometry(airy ? .019 : .034,airy ? .057 : .094,delta.length(),6)
        .applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize()))
        .translate(...start.lerp(end,.5).toArray()));
      const radius=airy?(.64+r()*.54)*s:(1.2+r()*.71)*s;
      const blob=new T.SphereGeometry(radius,10,7),p=blob.attributes.position;
      const lum=airy?1.52+.88*r():.63+.53*r();
      vertexColors(blob,(u,v,w,i)=>{
        const k=.98+(airy ? .245 : .126)*Math.sin(u*12+v*11-w*18);
        p.setXYZ(i,u*k,v*k*1.14,w*k);
        return new T.Color(tint).multiplyScalar((.74+v*.32)*lum);
      });
      if(airy)blob.scale(1.13,.76,1.13);
      else if(narrow)blob.scale(.75,1.12,.75);
      crowns.push(blob.translate(X,Y,Z));
    }
  }
  const group=new T.Group();
  const map=broadleafTexture(r);map.repeat.set(2,1.5);
  group.add(new T.Mesh(mergeGeometries(wood),new T.MeshLambertMaterial({color:0x5d4939})),
    new T.Mesh(mergeGeometries(crowns),new T.MeshLambertMaterial({map,vertexColors:true})));
  return group;
}
