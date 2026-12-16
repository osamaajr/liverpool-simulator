// Canvas foliage gives each clipped crown several thousand shaded leaves.
// Use geometry only for the contour, sprouts and ground-level blades.
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {rng,inside} from './geom.js';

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

export function planting(group,lawns,part,obstacle) {
  const r=rng(1836),bushes=[],sprouts=[],tints=[];
  const map=broadleafTexture(r);
  function hedge(x,y,z,w,h,d,a){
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
  for(let i=0;i<20;i++){
    const a=(i+.5)*Math.PI/10,x=10.5+11.3*Math.sin(a),z=-5.2+11.3*Math.cos(a);
    const trunk=new T.CylinderGeometry(.065,.106,2.56,8,4);
    part(trunk,0x67533a,x,1.3,z);
    for(let k=0;k<3;k++){
      const s=k%2===0?1:-1;
      part(new T.CylinderGeometry(.018,.045,.66,6).rotateZ(-s*.64),0x68533b,x+s*.18*Math.sin(a),2.35+r()*.12,z+s*.18*Math.cos(a),a-Math.PI/2);
    }
    part(new T.CylinderGeometry(.43,.46,.026,20),0x524430,x,.055,z);
    part(new T.TorusGeometry(.462,.025,4,20).rotateX(-Math.PI/2),0x958678,x,.051,z);
    obstacle(x,z,.2,.2,0,4.42);
    hedge(x,3.33,z,2.15+r()*.14,2.02+r()*.14,.65+r()*.16,a-Math.PI/2);
  }
  // Low evergreen borders beneath the red brick frontage, with seasonal flowers.
  const beds=[[3.5,28.25,11],[19,26.45,11],[33.8,18.24,4]];
  for(const [x,z,w] of beds){
    const a=.123;
    part(new T.BoxGeometry(w,.22,1.06),0x806953,x,.12,z,a);
    part(new T.BoxGeometry(w+.07,.09,1.13),0xb19979,x,.26,z,a);
    obstacle(x,z,w,1.09,a,.86);
    for(let j=.5;j<w;j++){
      hedge(x+j*Math.cos(a)-w/2*Math.cos(a),.56,z-(j-w/2)*Math.sin(a),1.06,.55+.25*r(),.82,a);
    }
    for(let j=0;j<6*w;j++){
      const u=(r()-.5)*w;
      part(new T.IcosahedronGeometry(.037+r()*.034,0),j%3?0xffefbb:0xc1517c,x+u*Math.cos(a)-.056,.55+.31*r(),z-u*Math.sin(a)-.434,a);
    }
  }
  group.add(new T.Mesh(mergeGeometries(bushes),new T.MeshLambertMaterial({map,vertexColors:true})));
  function detail(pos,colors){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    const m=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
    group.add(m);return m;
  }
  detail(sprouts,tints);
  const blades=[],colors=[];
  for(let j=0;j<12500;j++){
    const x=-10.3+r()*35,z=-19.8+r()*40,dist=Math.hypot(x-10.5,z+5.2);
    if(dist<4.54 || (dist>10.49&&dist<12.1)||!lawns.some(ring=>inside([ring],x,z)))continue;
    const height=.032+.042*r();
    const c=new T.Color(j%4?0x97b451:0xd0cb60).multiplyScalar(.75+.3*r());
    for(let k=0;k<3;k++){
      const a=k*2+j,dx=Math.cos(a)*.018,dz=Math.sin(a)*.018;
      blades.push(x-dx,.023,z-dz, x+.033*k-.024,.023+height,z+.02*k, x+dx,.023,z+dz);
      colors.push(c.r*.36,c.g*.36,c.b*.36,c.r,c.g,c.b,c.r*.56,c.g*.56,c.b*.56);
    }
  }
  const turf=detail(blades,colors);
  group.userData.grass=turf;
}

// Broadleaf trees along the museum fence, pavement and Ashton Street.
export function avenue(buildings){
  const r=rng(420);
  const wood=[],crowns=[];
  const placements=[[1.7,50.4,.99],[14,48.6,.9],[36,46,1.03],[-64,59,.81],
    [-51,70,1.1],[-60,73,.89],[-95,78,.99],
    [60.7,-11,.74],[59.2,-20,.78],[62,12,.97],[67.82,6.55,.92]];
  for(const [x,z,s] of placements){
    const trunk=new T.CylinderGeometry(.09,.188,4.32,9).translate(x,2.16,z);
    wood.push(trunk);
    const ring=[[-.14,-.14],[.14,-.14],[.14,.14],[-.14,.14]].map(([dx,dz])=>[x+dx,z+dz]);
    buildings.grid.add({rings:[ring],base:0,top:4.4},x-.2,z-.2,x+.2,z+.2);
    for(let j=0;j<8;j++){
      const a=j*2.4+x,h=(4.8+r()*1.9)*s,span=(j===7?0:1+r()*.76)*s;
      const X=x+Math.sin(a)*span,Z=z+Math.cos(a)*span,Y=j===7?7*s:h;
      const start=new T.Vector3(x,2.68+r(),z),end=new T.Vector3(X,Y,Z);
      const delta=end.clone().sub(start);
      wood.push(new T.CylinderGeometry(.034,.094,delta.length(),6)
        .applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize()))
        .translate(...start.lerp(end,.5).toArray()));
      const radius=(1.2+r()*.71)*s;
      const blob=new T.SphereGeometry(radius,10,7),p=blob.attributes.position;
      const lum=.63+.53*r();
      vertexColors(blob,(u,v,w,i)=>{
        const k=.98+.126*Math.sin(u*12+v*11-w*18);
        p.setXYZ(i,u*k,v*k*1.14,w*k);
        return new T.Color(0xdbeabe).multiplyScalar((.74+v*.32)*lum);
      });
      crowns.push(blob.translate(X,Y,Z));
    }
  }
  const group=new T.Group();
  const map=broadleafTexture(r);map.repeat.set(2,1.5);
  group.add(new T.Mesh(mergeGeometries(wood),new T.MeshLambertMaterial({color:0x5d4939})),
    new T.Mesh(mergeGeometries(crowns),new T.MeshLambertMaterial({map,vertexColors:true})));
  return group;
}
