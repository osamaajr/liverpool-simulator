import {line} from './exterior.js';
import {rng} from '../geom.js';
import {offsetLine} from '../pavements.js';
import {pavingMaterial} from '../paving-stone.js';

export function gardenWalks(T,m,materials,{centre,curve,links,halfX,halfZ}){
  const {box,solid,local,finish,obstacle}=m,pi=Math.PI;
  const [cx,cz]=centre,r=rng(1861);
  // Separate the grass and rolled gravel from the low-resolution painted
  // path mask. Keep the tree shadows and kerbs above both materials.
  function grain(base,light,dark,count){
    const g=materials.canvas(384,384);
    g.fillStyle=base;g.fillRect(0,0,384,384);
    for(let i=0;i<count;i++){
      g.fillStyle=i%2?dark:light;
      g.fillRect(r()*384,r()*384,.5+r()*1.91,.8+r()*2.7);
    }
    const mat=new T.MeshLambertMaterial({map:materials.texture(g),vertexColors:true});
    mat.userData.uv=true;
    return mat;
  }
  const turf=grain('#77a146','#d4da723c','#324a293c',49000);
  const sand=grain('#c9b699','#f8e5c995','#5a473a68',40000);
  const flags=grain('#e4e2dc','#fffef858','#5d544324',31000);
  const apron=pavingMaterial('york');apron.vertexColors=true;
  for(const mat of [sand,flags])mat.map.userData.paving=true;
  turf.map.userData.footing='grass';
  sand.map.userData.footing='gravel';
  const turfGeometry=new T.PlaneGeometry(halfX*2,halfZ*2,68,48).rotateX(-pi/2);
  // Follow the curved corners of the coping, shading the lawn beneath
  // the border planting.
  const pt=turfGeometry.attributes.position,uv=turfGeometry.attributes.uv;
  const colours=new T.Float32BufferAttribute(new Float32Array(pt.count*3),3);
  const c=new T.Color();
  for(let i=0;i<pt.count;i++){
    const x=pt.getX(i),z=pt.getZ(i),dx=Math.max(0,Math.abs(x)-halfX+4),dz=Math.max(0,Math.abs(z)-halfZ+4);
    const k=Math.min(1,4/Math.hypot(dx,dz));
    pt.setXYZ(i,x-Math.sign(x)*dx*(1-k),0,z-Math.sign(z)*dz*(1-k));
    uv.setXY(i,x/4,z/4);
    const edge=Math.min(halfX-Math.abs(x),halfZ-Math.abs(z));
    const light=.88+.036*Math.cos(x*.48+z*.13)+.03*Math.sin(z*1.24)-.34*Math.max(0,1-edge/12);
    c.set(0xf1f8e8).multiplyScalar(light);
    colours.setXYZ(i,c.r,c.g,c.b);
  }
  turfGeometry.setAttribute('color',colours);
  const lawn=new T.Mesh(turfGeometry,turf);
  turfGeometry.translate(0,.011,0).applyMatrix4(m.matrix);
  lawn.name='Abercromby Square · lawn';lawn.userData.limit=290;
  m.root.add(lawn);
  function promenade(points,width,height,closed){
    const route=closed?[points.at(-1),...points,points[0],points[1]]:points;
    const edges=[-1,1].map(s=>offsetLine(route,width*s/2));
    const positions=[],indices=[],tex=[];
    for(let i=closed?1:0;i<route.length-(closed?1:0);i++){
      const j=positions.length/3;
      for(const edge of edges){
        const [x,z]=edge[i];
        positions.push(x,height,z);tex.push(x/3,-z/3);
      }
      if(j)indices.push(j-2,j-1,j,j,j-1,j+1);
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(tex,2));
    g.setIndex(indices);g.computeVertexNormals();
    solid(g,0,0,0,1,1,1,0xeeeae3,sand);
    for(const edge of edges)for(let i=closed?2:1;i<route.length-(closed?1:0);i++){
      const f=line(edge[i-1],edge[i]),[x,z]=f.xy(f.len/2,0);
      if(Math.abs(x-cx)<1.95||(x<0&&Math.abs(z-cz)<1.95))continue;
      if(closed&&links.some(([p])=>x>p[0]-1.55&&Math.abs(z-p[1])<1.63))continue;
      local(...edge[i-1],f.angle,()=>box(f.len/2,.031,0,f.len+.015,.046,.057,0x837865));
    }
  }
  promenade(curve,2.34,.023,true);
  for(const points of links)promenade(points,2.45,.028,false);

  // Each course has its own lengths and cross joints. Leave a dark gravel
  // drain between the flags and the thin stone edging, except at crossings.
  function walk(len,crossing,clearance=1.6){
    box(0,.022,len/2,3.35,.025,len,0x695f52);
    let x=-1.66;
    for(const w of [.77,.94,.81,.8]){
      for(let start=0;start<len;){
        const d=len-start<1.47?len-start:.63+r()*.54;
        box(x+w/2,.031,start+d/2,w-.012,.027,d-.012,
          [0xb8b4ae,0xbbb7aa,0xb4aca2,0xb8b0a0,0xc8c1b4][Math.floor(r()*5)],flags);
        start+=d;
      }
      x+=w;
    }
    for(const side of [-1,1]){
      box(side*1.778,.03,len/2,.24,.014,len,0x817e7b,sand);
      for(const [a,b] of [[.11,crossing-clearance],[crossing+clearance,len]]){
        if(b<a)continue;
        box(side*1.92,.048,(a+b)/2,.078,.082,b-a,0x867c6d);
        // Low coursed stone cheeks on either side of the outer path.
        const v=a<1?b-.32:a+.32;
        for(let course=0;course<4;course++){
          const cut=course%2?.59:1.04;
          for(const [from,to] of [[0,cut],[cut,1.83]])
            box(side*(1.88+(from+to)/2),.078+.082*course,v,to-from-.012,.078,.551,
              course%2?0x887866:0x746755,flags);
        }
        box(side*2.8,.411,v,1.958,.096,.645,0xafa289,flags);
        obstacle(side*2.8,v,1.958,.645,.459);
      }
    }
  }
  local(cx,-halfZ,0,()=>walk(halfZ+cz-6.52,halfZ-30.7));
  local(cx,halfZ,pi,()=>walk(halfZ-cz-6.52,halfZ-27.2));
  local(-halfX,cz,pi/2,()=>walk(halfX+cx-6.52,halfX-39.7,2.84));

  const paving=new T.CircleGeometry(6.855,80).rotateX(-pi/2);
  const p=paving.attributes.position;
  for(let i=0;i<p.count;i++)paving.attributes.uv.setXY(i,p.getX(i)*.83,p.getZ(i)*.83);
  solid(paving,cx,.056,cz,1,1,1,0xe3e6e6,apron);
  for(let j=0;j<64;j++)local(cx,cz,j*pi/32,()=>{
    box(0,.035,6.858,.668,.065,.097,0xa59a86,flags);
  });
  finish('Abercromby Square · gravel loop and stone walks',290);
  return flags;
}
