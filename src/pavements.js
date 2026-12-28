// Distances are in metres. A kerb line follows the road face of the stones.
// Positive offsets point to the right of the line in the X/Z map.
import * as T from 'three';
import {fitStreet} from './landmarks/fit-street.js';
import {Grid} from './geom.js';
import {bonds,pavingTexture} from './paving-stone.js';
const footwayPeriod=bonds.footway.w*bonds.footway.nx;

const clamp=x=>Math.max(0,Math.min(1,x));
const distance=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]);

// Bisect the tangents so neighbouring stretches share both edge vertices.
// At sharp corners clip the mitre to keep it inside the return.
export function offsetLine(points,d){
  const normals=points.slice(1).map(([x,z],i)=>{
    const [u,v]=points[i],l=Math.hypot(x-u,z-v);
    return [(v-z)/l,(x-u)/l];
  });
  return points.map(([x,z],i)=>{
    const a=normals[i-1]||normals[i],b=normals[i]||a;
    const k=d/Math.max(.85,1+a[0]*b[0]+a[1]*b[1]);
    return [x+(a[0]+b[0])*k,z+(a[1]+b[1])*k];
  });
}

// Batch the entire network. Only the upper surface belongs in the walking
// index. The short ramp over the vertical face models the player's footprint.
export function pavements(ground){
  const cells=new Grid(3);
  function batch(){
    const xyz=[],rgb=[],uv=[],index=[],c=new T.Color();
    function row(a,b,t,u,v,colour){
      const i=xyz.length/3;
      xyz.push(...a,...b);uv.push(t,u,t,v);c.setHex(colour);
      for(let j=0;j<2;j++)rgb.push(c.r,c.g,c.b);
      return i;
    }
    function join(i,j,side){
      if(side>0)index.push(i,i+1,j,j,i+1,j+1);
      else index.push(i,j,i+1,j,j+1,i+1);
    }
    function mesh(name,map){
      const g=new T.BufferGeometry();
      for(const [key,values,n] of [['position',xyz,3],['color',rgb,3],['uv',uv,2]])
        g.setAttribute(key,new T.Float32BufferAttribute(values,n));
      g.setIndex(index);g.computeVertexNormals();
      const m=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,map}));
      m.name=name;m.receiveShadow=true;
      return m;
    }
    return {row,join,mesh,get used(){return index.length>0}};
  }
  const flagsBatch=batch(),hillside=batch(),paint=batch();
  // Top courses may have their own repeating finish. Keep the stone
  // upstand and the walking triangles shared with the adjoining flags.
  const finishes=new Map();
  let hasHillside=false;
  function register(a,b,c,relative,finish='stone'){
    const [x,y,z]=a,dx=b[0]-x,dz=b[2]-z,ex=c[0]-x,ez=c[2]-z,det=dx*ez-ex*dz;
    if(Math.abs(det)<1e-7)return;
    cells.add({x,y,z,relative,finish,dx,dz,ex,ez,det,dy:b[1]-y,ey:c[1]-y},
      Math.min(x,b[0],c[0]),Math.min(z,b[2],c[2]),Math.max(x,b[0],c[0]),Math.max(z,b[2],c[2]));
  }
  function level(x,z,base,material=false){
    let h=base,finish;
    for(const q of cells.at(x,z)){
      const u=((x-q.x)*q.ez-(z-q.z)*q.ex)/q.det;
      const v=((z-q.z)*q.dx-(x-q.x)*q.dz)/q.det;
      if(u< -1e-6||v< -1e-6||u+v>1.000001)continue;
      const y=q.y+u*q.dy+v*q.ey+(q.relative?ground(x,z):0);
      if(y>h){h=y;finish=q.finish}
    }
    return material?finish:h;
  }
  // Includes recessed lanes with their own grade below the terrain.
  const finishAt=(x,z)=>level(x,z,-Infinity,true);
  function add(path,side,{width=2.7,road=.025,rise=.105,tint=0xeae7e2,
    taper=1.45,startTaper=taper,drop=()=>1,base=.017,fitTerrain=false,grade=ground,surface=null}={}){
    // On steep streets build relative to the road, then cut both surfaces
    // on the same terrain triangles. Interpolate just the kerb rise for the
    // player, adding the exact ground height at the point of contact.
    const slabs=fitTerrain?hillside:flagsBatch;
    if(fitTerrain)hasHillside=true;
    if(surface&&!finishes.has(surface))finishes.set(surface,[batch(),batch()]);
    const top=surface?finishes.get(surface)[Number(fitTerrain)]:slabs;
    const points=path.filter((p,i)=>!i||distance(p,path[i-1])>.001);
    if(points.length<2)return;
    const outside=offsetLine(points,side),chain=[0];
    for(let i=1;i<points.length;i++)chain.push(chain[i-1]+distance(points[i-1],points[i]));
    // On the inside of a tight bend the two mitres can meet before
    // the back of the flags. Stop just short of the intersection so
    // the last course cannot double back or cover its neighbour.
    const scale=points.map(()=>1);
    for(let i=1;i<points.length;i++){
      const [x,z]=points[i-1],[X,Z]=points[i];
      const a=outside[i-1][0]-x,b=outside[i-1][1]-z;
      const c=outside[i][0]-X,d=outside[i][1]-Z;
      const turn=side*(a*d-b*c);
      if(turn<=1e-7)continue;
      const span=Math.min(Math.abs((X-x)*b-(Z-z)*a),Math.abs((X-x)*d-(Z-z)*c));
      const limit=.97*span/(turn*width);
      scale[i-1]=Math.min(scale[i-1],limit);
      scale[i]=Math.min(scale[i],limit);
    }
    for(const [i,k] of scale.entries()){
      if(k>=1)continue;
      const [x,z]=points[i];
      outside[i]=[x+k*(outside[i][0]-x),z+k*(outside[i][1]-z)];
    }
    const length=chain.at(-1);
    if(length<.35)return;
    let last;
    function section(i,t){
      const mix=(points,k)=>points[i-1][k]*(1-t)+points[i][k]*t;
      const x=mix(points,0),z=mix(points,1),dx=mix(outside,0)-x,dz=mix(outside,1)-z;
      const s=chain[i-1]+(chain[i]-chain[i-1])*t;
      const point=(d,y)=>{
        const a=x+d*dx,b=z+d*dz;return [a,fitTerrain?y:grade(a,b)+y,b];
      };
      // A run can start at grade but join a different paving finish
      // at full height. Only ease down at the open end in that case.
      const ramp=clamp(Math.min(startTaper?s/startTaper:1,taper?(length-s)/taper:1));
      const r=Math.min(drop(x,z),ramp);
      const h=road+.009+(rise-.009)*r;
      const crown=point(.18,h),lip=point(0,h-.013),toe=point(0,road-.018);
      const bevel=point(.018,h),mid=point(width*.49,h+.014*r),back=point(width,base);
      const u=s/footwayPeriod,repeat=surface?1:footwayPeriod;
      const shade=typeof tint==='function'?tint(x,z):tint;
      const rows=[
        slabs.row(toe,lip,u,.884,.945,0x928d87),
        slabs.row(lip,bevel,u,.945,.951,0xe7dfd1),
        slabs.row(bevel,crown,u,.951,.996,0xcac6bf),
        top.row(crown,mid,s/repeat,0,(width*.49-.18)/repeat,shade),
        top.row(mid,back,s/repeat,(width*.49-.18)/repeat,(width-.18)/repeat,shade)
      ];
      // Finish below the adjoining collision plane at open ends. Many
      // older drives have a paint layer but no separate walking surface.
      const walk=[point(-.22,0),crown,mid,back].map(([x,y,z])=>{
        const floor=fitTerrain?0:grade(x,z);
        return [x,floor+(y-floor)*ramp,z];
      });
      // The adjoining hillside paths follow the bare terrain in physics.
      // Ease off the back of the flags over a foot's length, as at the toe.
      if(fitTerrain)walk.push(point(width+.24,0));
      if(last){
        for(let k=0;k<rows.length;k++)(k<3?slabs:top).join(last.rows[k],rows[k],side);
        for(let k=1;k<walk.length;k++){
          register(last.walk[k-1],last.walk[k],walk[k-1],fitTerrain);
          register(walk[k-1],last.walk[k],walk[k],fitTerrain);
        }
      }
      last={rows,walk};
    }
    for(let i=1;i<points.length;i++){
      const n=Math.ceil((chain[i]-chain[i-1])/1.15);
      for(let j=i===1?0:1;j<=n;j++)section(i,j/n);
    }
  }
  function stripe(path,w,colour,y=.014){
    const a=offsetLine(path,-w/2),b=offsetLine(path,w/2);
    let last;
    for(let i=0;i<path.length;i++){
      const point=([x,z])=>[x,ground(x,z)+y,z];
      const j=paint.row(point(a[i]),point(b[i]),0,0,0,colour);
      if(i)paint.join(last,j,1);
      last=j;
    }
  }
  function finish(map=pavingTexture('footway',false)){
    const group=new T.Group();
    group.add(flagsBatch.mesh('Footways · kerb faces, coping and paving',map),
      paint.mesh('Carriageway · lane and waiting restrictions',null));
    for(const [texture,pair] of finishes)pair.forEach((b,i)=>{
      if(!b.used)return;
      const mesh=b.mesh('Footways · wearing course',texture);
      if(i){
        fitStreet(T,mesh.geometry,ground);
        mesh.geometry.computeVertexNormals();
      }
      group.add(mesh);
    });
    if(hasHillside){
      const mesh=hillside.mesh('Footways · hillside kerbs and paving',map);
      fitStreet(T,mesh.geometry,ground);
      mesh.geometry.computeVertexNormals();
      group.add(mesh);
    }
    return group;
  }
  function run(axis,a,b,d,side,options){
    if(b<=a)return;
    const n=Math.ceil(b-a);
    add(Array.from({length:n+1},(_,i)=>axis(a+(b-a)*i/n,d)),side,options);
  }
  const landings=(points,radius)=>(x,z)=>{
    let r=1;
    for(const [u,v] of points)r=Math.min(r,clamp((Math.hypot(x-u,z-v)-radius)/1.4));
    return r;
  };
  // Hand-modelled steps can share their exact top faces with the player.
  return {add,run,level,finishAt,stripe,landings,triangle:register,finish};
}
