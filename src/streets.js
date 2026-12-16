// Street-level outlines for walkable arches, arcades and projecting upper floors.
import {hubGround,hubPaving} from './landmarks/teaching-hub.js';
import {alsopGround} from './landmarks/alsop.js';
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {rng} from './geom.js';
import {guildId,guildFootprint} from './landmarks/guild.js';
import {surface} from './garden.js';

export function openPassages(data){
  const wings={
    w42729397:[alsopGround],
    w42729162:[hubGround],
    [guildId]:[guildFootprint(data.buildings.find(b=>b.id===guildId).rings[0])],
    w264213447:[
      [55.8,19.2,57.1,38.1,56.2,40.1,54.1,41.3,-4.31,48.01,-6.19,31.64,34.1,26.7,33.6,20.8],
      [-12.45,48.95,-12.9,49,-14.3,37.6,-13.76,37.56]
    ],
    w264213450:[
      [38.5,-32.15,37.9,-37.6,29.3,-36.8,29.5,-34.9,18.3,-33.8,15.6,-61.1,36.5,-63.1,36.6,-60.7,49.8,-61.9,52,-33.45],
      [39.2,-23.2,38.85,-27.25,52.35,-28.55,52.6,-24.2]
    ]
  };
  return {...data,buildings:data.buildings.flatMap(b=>wings[b.id]?.map(r=>({...b,rings:[r]}))??[b]),
    // Also mask the camera-following grass beneath the two paved approaches.
    areas:[...data.areas,{k:'paving',rings:[hubPaving]},{k:'paving',rings:[[114,51,133,48,133,56,114,57]]}],
    paths:[...data.paths,{k:'path',w:4,p:[30,-29,38.5,-29.7,52.2,-31,64,-32]}]};
}
export function streetName(x,z){
  if (x>37 && x<54 && Math.abs(z+30)<4) return 'Ashton Arch';
  if (x>52 && x<78 && z<43 && z>-230) return 'Ashton Street';
  if (x>-14 && x<-4 && z>32 && z<49) return 'Victoria Building';
  if (z>45 && z<90 && Math.abs(z-57+x*.116)<13) return 'Brownlow Hill';
  if (x>57 && x<119 && z>49 && z<109) return 'University Square';
  if ((Math.abs(x-51)<13 && z>56 && z<102) || (Math.abs(x-48.7+.60*(z-94))<12 && z>=94 && z<143)) return 'Mount Pleasant';
  return '';
}

// Draw the asphalt, stone paving and painted lines from sections of the OSM street centrelines.
export function streets(buildings){
  const group=new T.Group(), parts=[], road=[], paving=[], random=rng(53);
  const stone=surface(false);
  const canvas=document.createElement('canvas');canvas.width=canvas.height=512;
  const g=canvas.getContext('2d'),d=g.createImageData(512,512);
  for(let i=0;i<d.data.length;i+=4){
    const v=73+38*(random()-.5)+12*random()**18;
    d.data.set([v,v+2,v+6,255],i);
  }
  g.putImageData(d,0,0);
  const map=new T.CanvasTexture(canvas);map.wrapS=map.wrapT=T.RepeatWrapping;map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  const ash=new T.MeshLambertMaterial({map});
  const iron=0x292f36,metal=0x505c61,cream=0xdedccf,gold=0xe5b23c;
  const face=new T.Matrix4();
  const orient=(x,z,a)=>face.makeRotationY(a).setPosition(x,0,z);
  function add(geo,hex,x,y,z,ay=0){
    const pos=geo.attributes.position,c=new T.Color(hex),rgb=new Float32Array(pos.count*3);
    for(let i=0;i<pos.count;i++)c.toArray(rgb,3*i);
    geo.setAttribute('color',new T.BufferAttribute(rgb,3));
    parts.push(geo.rotateY(ay).translate(x,y,z).applyMatrix4(face));
  }
  const box=(x,y,z,w,h,b,c,a=0)=>add(new T.BoxGeometry(w,h,b),c,x,y,z,a);
  const pole=(x,z,h,r,c)=>add(new T.CylinderGeometry(r*.75,r,h,8),c,x,h/2,z);
  function slab(x,z,w,l,y,asphalt=false){
    const geo=new T.PlaneGeometry(w,l).rotateX(-Math.PI/2).translate(x,y,z).applyMatrix4(face);
    const {position:p,uv}=geo.attributes,scale=asphalt?.22:1;
    for(let i=0;i<4;i++)uv.setXY(i,p.getX(i)*scale,-p.getZ(i)*scale);
    (asphalt?road:paving).push(geo);
  }
  function barrier(x,z,w,b,h){
    const r=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>{
      const p=new T.Vector3(x+i*w/2,0,z+j*b/2).applyMatrix4(face);return [p.x,p.z];
    });
    const X=r.map(v=>v[0]),Z=r.map(v=>v[1]);
    buildings.grid.add({rings:[r],base:0,top:h},Math.min(...X),Math.min(...Z),Math.max(...X),Math.max(...Z));
  }
  const line=(x,z,w,b,c=cream,y=.049)=>add(new T.PlaneGeometry(w,b).rotateX(-Math.PI/2),c,x,y,z);
  const roadPath=[[-158.6,76.9],[-46.7,62.2],[-9.7,58.3],[30.4,52.8],[50.8,50.9],[112.9,45.7],[193,37.5]];
  function street(path,main){
    for(let i=1;i<path.length;i++){
      const [x,z]=path[i-1],[ex,ez]=path[i],w=Math.hypot(ex-x,ez-z);
      orient(x,z,Math.atan2(z-ez,ex-x));
      slab(w/2,0,w+2,main?22:20,.014+i*.0005+(main?0:.004));
      slab(w/2,0,w+.8,8.25,(main?.031:.024)+i*.00065,true);
      for(let k=3;k<w-2;k+=6)if(main||i>1||k>6)line(k,0,2,.105);
      for(const s of [-1,1]){
        let left=0,right=w;
        if(main&&s===1){if(i===4)right-=5;if(i===5)left+=5}
        if(!main&&i===1)left=4.32;
        if(right<=left)continue;
        const mid=(left+right)/2;
        box(mid,.037,s*4.18,right-left,.068,.2,0xb7b5b2);
        for(const r of [3.71,3.92])line(mid,s*r,right-left,.084,0xe4bf51);
        for(let k=left+1;k<right;k+=1.22)line(k,s*4.18,.018,.2,0x757475,.074);
        for(let k=left+10;k<right;k+=24){
          line(k,s*3.44,.48,.38,0x252831);
          for(let j=-3;j<4;j++)line(k+j*.06,s*3.44,.027,.34,metal,.052);
        }
      }
    }
  }
  street([[50.8,50.9],[53,77.1],[52.3,83.2],[48.7,94.2],[16,148]],false);
  street(roadPath,true);
  orient(0,0,0);
  slab(85,78,58,49,.011);slab(63,-9,27,108,.009);
  orient(82.85,21.75,-1.481);slab(0,6.01,24.22,12.6,.018);
  orient(59.18,98.1,-2.1024);slab(21.976,2.47,44.15,7.9,.021);
  orient(44,-30,.095);slab(1,0,32,5,.021);
  orient(-12.9,49,Math.atan2(7.7,67));
  slab(4.55,-8.5,8.34,21.6,.027);
  // Iron railings with sandstone piers on the Victorian street frontage.
  for(const [a,b] of [[9.36,21],[25,38],[46,63]]){
    const w=b-a,m=(a+b)/2;
    barrier(m,2.75,w,.38,1.85);
    box(m,.27,2.75,w,.54,.35,0x78625b);box(m,.55,2.75,w,.12,.46,0xa88972);
    for(const h of [.72,1.53])box(m,h,2.75,w,.056,.065,iron);
    for(let x=a;x<=b;x+=.17){
      box(x,1.18,2.75,.034,1.23,.034,iron);
      add(new T.ConeGeometry(.055,.16,4),0xbc9a54,x,1.86,2.75);
    }
    for(let j=0;j<=4;j++){
      const x=a+w*j/4;
      box(x,.91,2.75,.36,1.82,.43,0x967969);box(x,1.85,2.75,.46,.17,.51,0xc4a489);
      add(new T.SphereGeometry(.17,8,6),0xae8e75,x,2.08,2.75);
    }
  }
  for(const x of [.13,9.06]){
    pole(x,3,1.83,.052,iron);
    add(new T.CircleGeometry(.305,24),0xb81625,x,1.81,3.06);
    box(x,1.81,3.075,.42,.09,.02,0xffffff);
  }
  // Tactile paving and marked pedestrian crossing.
  orient(30.4,52.8,.11);
  for(const s of [-1,1]){
    for(let j=0;j<18;j++)line(s*1.72,j*.45-3.8,.15,.21);
    line(0,s*4.79,3.56,1.11,0xc98967,.047);
    for(let j=-10;j<=10;j++)for(let k=0;k<5;k++)line(j*.16,s*(4.43+k*.17),.06,.06,0xae7459,.052);
    for(let i=0;i<4;i++)box(s*(2.5+i*2),.058,-.02*s+(-1)**i*.32,2.14,.012,.09,cream,(-1)**i*s*.31);
  }
  // Lanterns, traffic signals and bus stop.
  for(const x of [-116,-88,-61,-33,-3,24,48,75,105,133]){
    const side=x===48||x===-3||x===-61||x===105 ? 1:-1;
    orient(x,57-.118*x+5*side,.118);
    pole(0,0,7.3,.109,metal);pole(0,0,1.14,.155,iron);
    box(0,7.25,-.4*side,.12,.09,.91,metal);
    box(0,7.19,-.94*side,.36,.12,.8,iron);box(0,7.116,-.94*side,.3,.04,.72,0xfff4cf);
    barrier(0,0,.21,.21,7.2);
  }
  for(const [x,z,a] of [[46,46,1.69],[59,55,-1.45],[46,58,0],[69,45,1.69],[70,55,-1.45]]){
    orient(x,z,a);
    pole(0,0,3.9,.077,iron);box(0,3.31,0,.54,1.52,.19,iron);
    for(let j=0;j<3;j++)add(new T.CircleGeometry(.173,14),j===((x===46)?0:2)?(j?0x22df92:0xff3025):0x13191c,0,3.74-j*.43,.11);
    box(0,1.1,.06,.19,.37,.18,gold);
  }
  orient(-42.6,56.52,.11);
  for(const x of [-2.24,0,2.24])pole(x,-.59,2.6,.052,metal);
  box(0,2.64,0,4.86,.16,1.68,iron);box(0,2.53,.81,4.85,.12,.06,0xffce34);
  box(0,.56,-.29,3.65,.14,.39,0xbf4735);box(0,.32,-.41,3.5,.55,.09,metal);
  barrier(0,-.46,4.5,.39,2.6);
  pole(2.77,.5,3.22,.048,metal);box(2.77,2.89,.5,.57,.7,.13,gold);
  box(2.77,2.91,.58,.42,.22,.044,0x254467);
  box(-1.1,1.57,-.59,1.57,1.44,.09,cream);
  for(let j=0;j<13;j++)box(-1.1,2.17-j*.095,-.531,1.38,j?.03:.14,.02,j?metal:0x1c487e);
  // Small-scale cues along both ends of the route.
  const labels=document.createElement('canvas');labels.width=1024;labels.height=512;
  const ink=labels.getContext('2d'),panels=[];
  function panel(name,row,x,y,z,w,h){
    ink.fillStyle=row===0?'#faf9e7':'#1d3553';ink.fillRect(0,row*128,1024,128);
    ink.fillStyle=row===0?'#171925':'#fffcf2';ink.textBaseline='middle';ink.textAlign='center';ink.font='bold 85px Arial';
    ink.fillText(name,512,row*128+68,964);
    const geo=new T.PlaneGeometry(w,h).translate(x,y,z).applyMatrix4(face),uv=geo.attributes.uv;
    for(let j=0;j<4;j++)uv.setY(j,(3.02-row+.96*uv.getY(j))/4);
    panels.push(geo);
  }
  orient(-2.65,48.73,.114);
  panel('BROWNLOW HILL   L3',0,0,1.68,0,2.66,.37);
  orient(-4.6,30.57,Math.PI+.124);
  box(0,1.25,0,1.88,2.5,.16,0x18304a);barrier(0,0,1.88,.16,2.5);
  box(0,2.4,.084,1.87,.057,.02,gold);
  panel('Brownlow Hill   ↗',1,0,2.09,.091,1.84,.31);
  panel('←   Victoria Building',2,0,1.65,.091,1.84,.27);
  panel('Harrison Hughes   →',3,0,1.21,.091,1.84,.27);
  const atlas=new T.CanvasTexture(labels);atlas.colorSpace=T.SRGBColorSpace;atlas.anisotropy=4;
  group.add(new T.Mesh(mergeGeometries(panels),new T.MeshLambertMaterial({map:atlas})));

  // Litter bins, bench on Ashton Street and the bike stands outside the library.
  for(const [x,z] of [[-14,65.2],[8,61.5],[-29.5,55.5],[108.6,69],[66,-9],[59,29]]){
    orient(x,z,.115);pole(0,0,1.06,.324,iron);
    add(new T.CylinderGeometry(.26,.34,.12,12),metal,0,1.11,0);
    for(const y of [.2,.73,1.02])add(new T.CylinderGeometry(.35-y*.08,.35-y*.08,.02,12),gold,0,y,0);
    box(0,.88,0,.39,.17,.536,0x070a10);barrier(0,0,.56,.56,1.15);
  }
  for(const [x,z,a] of [[61,20,1.5]]){
    orient(x,z,a);
    for(const side of [-1,1])box(side*.99,.29,0,.23,.56,.66,0xbab5ab);
    for(let j=-3;j<=3;j++)box(0,.56,j*.1,2.45,.09,.085,0xa46f47);
    barrier(0,0,2.45,.68,.61);
  }
  for(const [x,z,a] of [[67,-6,1.49],[67,-39,1.49],[17,60,.11]]){
    orient(x,z,a);
    for(let i=-2;i<=2;i++){
      for(const s of [-1,1])pole(i*1.01,.372*s,.75,.033,metal);
      add(new T.TorusGeometry(.37,.033,5,10,Math.PI).rotateY(1.57),metal,i*1.01,.75,0);
      barrier(i*1.01,0,.084,.83,1.12);
    }
  }
  for(const [batch,material] of [[paving,stone],[road,ash],[parts,new T.MeshLambertMaterial({vertexColors:true})]]){
    const mesh=new T.Mesh(mergeGeometries(batch),material);mesh.name='Brownlow Hill';group.add(mesh);
    batch.forEach(g=>g.dispose());
  }
  return group;
}
