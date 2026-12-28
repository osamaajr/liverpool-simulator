// The grass, circular walk, side approaches and steps form a single surface.
// Heights are relative to the surrounding court, which has a thin paving skin.
import * as T from 'three';
import {walkableSurface,rng,toPts} from './geom.js';
import {court} from './quad-plan.js';

const {level,paving,disk:centre,inner:walkInner,outer:walkOuter,east,west,halfPath}=court;
const rise=level/3,run=.40,turn=2*Math.PI;

// A single cut stone, unwrapped from the back of the tread down the riser.
function stepMaterial(){
  const data=new Uint8ClampedArray(256*160*4),random=rng(1892);
  for(let y=0;y<160;y++)for(let x=0;x<256;x++){
    const joint=Math.min(x,255-x);
    const grain=(random()-.5)*28+(random()-.5)*12;
    const shade=y<120 ? 206-38*Math.exp(-y/8)+23*Math.exp((y-119)/4)
                       : 143-31*Math.exp((120-y)/6)-20*Math.exp((y-159)/7);
    const l=shade+grain-(joint<1?63:joint<2?16:0);
    data.set([l+5,l,l-8,255],4*(y*256+x));
  }
  const map=new T.DataTexture(new Uint8Array(data.buffer),256,160);
  map.colorSpace=T.SRGBColorSpace;
  map.wrapS=T.RepeatWrapping;map.generateMipmaps=true;map.anisotropy=8;
  map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;map.needsUpdate=true;
  return new T.MeshLambertMaterial({map});
}

// Rejoin the outside edges of the two mapped grass plots across the paths.
// Sample the rounded outline by bearing so the inner rings can stay circular.
function outline(rings,cx,cz){
  const angle=p=>Math.atan2(p.z,p.x);
  const points=rings.flatMap(toPts).map(([x,z])=>new T.Vector3(x-cx,0,z-cz))
    .filter(p=>p.length()>walkOuter).sort((a,b)=>angle(a)-angle(b));
  const curve=new T.CatmullRomCurve3(points,true).getPoints(512).slice(1);
  const radii=curve.map(p=>[(angle(p)+turn)%turn,p.length()]).sort((a,b)=>a[0]-b[0]);
  radii.unshift([radii.at(-1)[0]-turn,radii.at(-1)[1]]);
  radii.push([radii[1][0]+turn,radii[1][1]]);
  return a=>{
    a=(a+turn)%turn;
    const i=radii.findIndex(([theta])=>theta>=a);
    const [u,r]=radii[i-1],[v,s]=radii[i];
    return T.MathUtils.lerp(r,s,(a-u)/(v-u));
  };
}

export function quadLawn(group,rings,cx,cz,stone,turf,gravel,setts){
  const radius=outline(rings,cx,cz);
  const pavingBatch=[],grassBatch=[],steps=[],stepUV=[],treeWalk=[];
  const point=(a,r,y)=>[cx+r*Math.cos(a),y,cz+r*Math.sin(a)];

  const {triangle,band,heightAt}=walkableSurface();
  function slab(a,b,c,d,i,v,w){
    band(steps,a,b,c,d);
    const u=(i-1)/2;
    stepUV.push(u,v,u+.5,v,u+.5,w, u,v,u+.5,w,u,w);
  }
  // Keep the two flagstone paths a constant width up to the tree ring.
  // Outside it they open onto the court with a gentle grade.
  function section(sector,t,stepped){
    const bearing=r=>{
      const side=Math.asin(halfPath/r);
      const cuts=[east-side,east+side,west-side,west+side,east+turn-side];
      return T.MathUtils.lerp(cuts[sector],cuts[sector+1],t);
    };
    const ring=r=>point(bearing(r),r,level);
    // Find the edge along the parallel sides of the flagstone routes.
    // Iterate to account for the changing radius where they meet the oval.
    let edge=radius(bearing(walkOuter));
    for(let i=0;i<4;i++)edge=radius(bearing(edge));
    const a=bearing(edge),end=edge+.19+2*run;
    const toPath=sector===1?Math.min(a-east,west-a):Math.min(a-west,east+turn-a);
    const weight=stepped?T.MathUtils.smoothstep(toPath,Math.asin(halfPath/edge),.315):0;
    function outer(r,h){
      const slope=level*(end-r)/(end-walkOuter);
      return point(bearing(r),r,T.MathUtils.lerp(slope,h,weight));
    }
    const lawn=outer(edge,level),profile=[lawn];
    if(stepped)for(let i=0;i<3;i++){
      const r=edge+.19+i*run;
      profile.push(outer(r,(3-i)*rise),outer(r,(2-i)*rise));
    }
    return {disk:ring(centre),inner:ring(walkInner),walk:ring(walkOuter),
      lawn,profile,foot:point(bearing(end),end,0)};
  }
  const origin=[cx,level,cz];
  for(const [sector,n] of [10,144,10,112].entries()){
    const stepped=sector%2===1,planting=stepped?grassBatch:pavingBatch;
    let l=section(sector,0,stepped);
    for(let i=1;i<=n;i++){
      const r=section(sector,i/n,stepped);
      triangle(pavingBatch,origin,r.disk,l.disk);
      band(planting,l.disk,r.disk,r.inner,l.inner);
      band(stepped?treeWalk:pavingBatch,l.inner,r.inner,r.walk,l.walk);
      band(planting,l.walk,r.walk,r.lawn,l.lawn);
      if(stepped){
        for(let k=0;k<6;k+=2){
          const p=l.profile,q=r.profile;
          slab(p[k],q[k],q[k+1],p[k+1],i,0,.745);
          slab(p[k+1],q[k+1],q[k+2],p[k+2],i,.755,1);
        }
      }else{
        band(pavingBatch,l.lawn,r.lawn,r.foot,l.foot);
      }
      l=r;
    }
  }
  for(const [batch,material] of [[grassBatch,turf],[pavingBatch,stone],[steps,stepMaterial()],[treeWalk,gravel]]){
    const geom=new T.BufferGeometry(),uv=batch===steps?stepUV:[];
    if(batch!==steps){
      for(let i=0;i<batch.length;i+=3)uv.push(batch[i],-batch[i+2]);
    }
    geom.setAttribute('position',new T.Float32BufferAttribute(batch,3));
    geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    geom.computeVertexNormals();
    group.add(new T.Mesh(geom.translate(0,paving,0),material));
  }
  // Lay square setts up against the outer tread. The width varies with
  // the court, becoming a broad fan between the west and north façades.
  const apron=[],edge=[],colours=[],tex=[];
  const sample=(a,extra)=>point(a,radius(a)+.19+2*run+extra,.016);
  // One continuous boundary for both the stone band and the change of
  // paving. On the north side this meets the drains below the curved beds.
  const outside=outline([[
    -12.22,16,-13.5,7.69,-14.03,.35,-12.3,-5.87,-9.23,-12,-5.59,-16.58,
    -1.28,-20.08,3.52,-23,9.19,-23.82,15.23,-22.48,22.18,-19.52,
    25.3,-15.1,27.59,-8.7,28.4,-5.2,27.6,1.9,24.4,8.7,19.1,15.6,
    10.5,21.2,4.9,22.9,-1.2,23,-6.8,20.7
  ]],cx,cz);
  const course=a=>outside(a)-radius(a)-.19-2*run;
  for(let j=0;j<512;j++){
    const a=j*turn/512,b=(j+1)*turn/512;
    const A=sample(a,-.034),B=sample(b,-.034),C=sample(b,course(b)),D=sample(a,course(a));
    apron.push(...A,...B,...C,...A,...C,...D);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(apron,3));
  const uv=[];
  for(let i=0;i<apron.length;i+=3)uv.push(apron[i],-apron[i+2]);
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();
  // All the horizontal runs face upward (increasing bearing runs clockwise).
  const apronMesh=new T.Mesh(g,setts);apronMesh.name='Quadrangle · small square setts';group.add(apronMesh);
  function strip(points,width,y,tint){
    const colour=new T.Color(tint);
    let prev;
    for(let i=0;i<points.length;i++){
      const a=points[Math.max(0,i-1)],b=points[Math.min(i+1,points.length-1)];
      const dx=b[0]-a[0],dz=b[2]-a[2],k=width*.5/Math.hypot(dx,dz);
      const e=[-1,1].map(s=>[points[i][0]+s*k*dz,points[i][2]-s*k*dx]);
      if(prev)for(const [x,z] of [prev[0],e[0],e[1],prev[0],e[1],prev[1]]){
        edge.push(x,y,z);tex.push(x,-z);colours.push(colour.r,colour.g,colour.b);
      }
      prev=e;
    }
  }
  strip(Array.from({length:513},(_,i)=>sample(i*turn/512,course(i*turn/512))),.18,.021,0xdcd9d2);
  // A fine border follows the ring and returns along each path. Stop
  // the concentric paving at the two gaps, well clear of the trunk bases.
  for(const [start,end] of [[east,west],[west,east+turn]]){
    for(const r of [walkInner,walkOuter,centre]){
      const cut=Math.asin(halfPath/r);
      strip(Array.from({length:161},(_,i)=>point(start+cut+(end-start-2*cut)*i/160,r,0)),.092,level+.017,0xffffef);
    }
    for(const [a,s] of [[start,1],[end,-1]]){
      const side=[centre,walkOuter].map(r=>point(a+s*Math.asin(halfPath/r),r,0));
      strip(side,.082,level+.018,0xfff9ec);
    }
  }
  // The second course cuts across the west edge of the square setts
  // twice as it turns from Johnston towards the Victoria passage.
  const sweep=new T.CatmullRomCurve3([
    [-37,-12],[-31,-16.1],[-25.45,-15.52],[-21.86,-12.73],[-17.1,-7.42],
    [-13.5,-1.51],[-11.94,4.8],[-11.48,7.24],[-10,16],[-10,30]
  ].map(([x,z])=>new T.Vector3(x,0,z)));
  strip(sweep.getPoints(132).map(p=>p.toArray()),.143,.022,0xe2dfd6);
  const geo=new T.BufferGeometry();
  for(const [key,arr,n] of [['position',edge,3],['uv',tex,2],['color',colours,3]])
    geo.setAttribute(key,new T.Float32BufferAttribute(arr,n));
  geo.computeVertexNormals();
  const material=stone.clone();material.vertexColors=true;
  const mesh=new T.Mesh(geo,material);mesh.name='Quadrangle · curved stone inlays';group.add(mesh);
  return (x,z,finish)=>heightAt(x,z,finish==='gravel'?treeWalk:finish?grassBatch:null);
}
