// The grass, circular walk, side approaches and steps form a single surface.
// Heights are relative to the surrounding court, which has a thin paving skin.
import * as T from 'three';
import {walkableSurface,rng,toPts} from './geom.js';

const rise=.12, run=.40, level=3*rise, paving=.012;
const centre=4.5, walkInner=10.55, walkOuter=12.05;
const east=-.04, west=Math.PI+.28, turn=2*Math.PI;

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

export function quadLawn(group,rings,cx,cz,stone,turf){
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
      const side=Math.asin(1.36/r);
      const cuts=[east-side,east+side,west-side,west+side,east+turn-side];
      return T.MathUtils.lerp(cuts[sector],cuts[sector+1],t);
    };
    const ring=r=>point(bearing(r),r,level);
    const a=bearing(walkOuter),edge=radius(a);
    // Both arcs of lawn have three steps. Blend them into the approaches
    // at either end without putting a lip across either paved path.
    const toPath=sector===1?Math.min(a-east,west-a):Math.min(a-west,east+turn-a);
    const weight=stepped?T.MathUtils.smoothstep(toPath,.12,.39):0;
    const end=edge+.19+2*run;
    function outer(r,h){
      const slope=level*(end-r)/(end-walkOuter);
      return point(a,r,T.MathUtils.lerp(slope,h,weight));
    }
    const lawn=outer(edge,level),profile=[lawn];
    if(stepped)for(let i=0;i<3;i++){
      const r=edge+.19+i*run;
      profile.push(outer(r,(3-i)*rise),outer(r,(2-i)*rise));
    }
    return {disk:ring(centre),inner:ring(walkInner),walk:ring(walkOuter),
      lawn,profile,foot:point(a,end,0)};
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
  // A finer rose-coloured course runs under the clipped trees.
  const setts=stone.clone();setts.color.set(0xd69b89);
  for(const [batch,material] of [[grassBatch,turf],[pavingBatch,stone],[steps,stepMaterial()],[treeWalk,setts]]){
    const geom=new T.BufferGeometry(),uv=batch===steps?stepUV:[];
    if(batch!==steps){
      const scale=batch===treeWalk?2.7:1;
      for(let i=0;i<batch.length;i+=3)uv.push(batch[i]*scale,-batch[i+2]*scale);
    }
    geom.setAttribute('position',new T.Float32BufferAttribute(batch,3));
    geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    geom.computeVertexNormals();
    group.add(new T.Mesh(geom.translate(0,paving,0),material));
  }
  // Inlaid setts and thin granite courses outside the last riser. These
  // are flush paving details and do not participate in height queries.
  const apron=[],colours=[],tex=[];
  function strip(points,width,y,tint,scale){
    const colour=new T.Color(tint);
    let prev;
    for(let i=0;i<points.length;i++){
      const a=points[Math.max(0,i-1)],b=points[Math.min(i+1,points.length-1)];
      const dx=b.x-a.x,dz=b.z-a.z,k=width*.5/Math.hypot(dx,dz);
      const edge=[-1,1].map(s=>[points[i].x+s*k*dz,points[i].z-s*k*dx]);
      if(prev)for(const [x,z] of [prev[0],edge[0],edge[1],prev[0],edge[1],prev[1]]){
        apron.push(x,y,z);tex.push(x*scale,-z*scale);colours.push(colour.r,colour.g,colour.b);
      }
      prev=edge;
    }
  }
  const loop=offset=>Array.from({length:385},(_,i)=>{
    const a=i*turn/384;
    return new T.Vector3(...point(a,radius(a)+.19+2*run+offset,0));
  });
  strip(loop(1.29),2.53,.017,0xeeeef0,2.65);
  strip(loop(2.58),.142,.021,0xaca399,2);
  const sweeps=[
    [[-37,-12],[-23,-10],[-15,-7],[-13,1],[-14,8],[-12,22],[-10,30]],
    [[-22,-19],[-16,-12],[-14,-6],[-15,2],[-13,10],[-8,20],[1,24],[12,24]],
    [[-4,-21],[4,-21.8],[15,-22.75],[26,-24.4],[37,-29.8]]
  ];
  for(const [i,points] of sweeps.entries()){
    const curve=new T.CatmullRomCurve3(points.map(([x,z])=>new T.Vector3(x,0,z)));
    strip(curve.getPoints(96),i===0?.162:.097,.024+i*.002,0x998e82,1);
  }
  const geo=new T.BufferGeometry();
  for(const [key,arr,n] of [['position',apron,3],['uv',tex,2],['color',colours,3]])
    geo.setAttribute(key,new T.Float32BufferAttribute(arr,n));
  geo.computeVertexNormals();
  const material=stone.clone();material.vertexColors=true;
  const mesh=new T.Mesh(geo,material);mesh.name='Quadrangle · curved stone inlays';group.add(mesh);
  return (x,z,grassOnly)=>heightAt(x,z,grassOnly?grassBatch:null);
}
