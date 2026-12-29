import {mountFloor} from './landmarks/paddington-mount.js';
import {sampler,seatFrame} from './relief.js';

// Build a lookup once per scene, so even a landmark batched with its
// neighbours can have a single level roof. Scanline fill respects courtyards.
// Extend pads under projecting frames and eaves, stopping at the next wall.
export function roofPads({x0,z0,x1,z1,shift},records){
  const nx=x1-x0+1,nz=z1-z0+1;
  const pad=new Float32Array(nx*nz).fill(NaN);
  for(const b of records){
    const lift=b.lift??b.roofLift;
    if(lift==null||b.h<3)continue;
    const rings=b.roofOutline?[b.roofOutline]:b.rings;
    let [,lo,,hi]=b.box;
    if(b.roofOutline)for(const [,z] of b.roofOutline){
      lo=Math.min(lo,z);hi=Math.max(hi,z);
    }
    for(let z=Math.max(z0,Math.ceil(lo));z<=Math.min(z1,hi);z++){
      const edges=[];
      for(const ring of rings){
        let [px,pz]=ring.at(-1);
        for(const [qx,qz] of ring){
          if((qz>z)!==(pz>z))edges.push(px+(qx-px)*(z-pz)/(qz-pz));
          px=qx;pz=qz;
        }
      }
      edges.sort((a,b)=>a-b);
      const row=(z-z0)*nx;
      for(let i=1;i<edges.length;i+=2){
        const a=Math.max(x0,Math.ceil(edges[i-1])),end=Math.min(x1,Math.floor(edges[i]));
        if(end>=a)pad.fill(lift,row+a-x0,row+end-x0+1);
      }
    }
  }
  // Expand one metre per pass, preferring north, south, west then east.
  // Keep the original row as we go so a fresh pad never propagates twice
  // in one pass. The south and east neighbours have not yet been visited.
  const above=new Float32Array(nx);
  for(let pass=0;pass<3;pass++){
    above.set(pad.subarray(0,nx));
    for(let row=nx;row<pad.length-nx;row+=nx){
      let left=pad[row];
      for(let x=1;x<nx-1;x++){
        const i=row+x,north=above[x],value=pad[i];
        above[x]=value;
        if(Number.isNaN(value)){
          if(!Number.isNaN(north))pad[i]=north;
          else if(!Number.isNaN(pad[i+nx]))pad[i]=pad[i+nx];
          else if(!Number.isNaN(left))pad[i]=left;
          else pad[i]=pad[i+1];
        }
        left=value;
      }
    }
  }
  for(let i=0;i<pad.length;i++)if(Number.isNaN(pad[i]))pad[i]=shift(x0+i%nx,z0+Math.floor(i/nx));
  return sampler({x0,z0,nx,nz,step:1},pad);
}

function scratch(count){
  return {X:new Float64Array(count),Z:new Float64Array(count),level:new Float32Array(count)};
}

export function fitGeometry(T,geometry,matrix,model,floor=false){
  fitMesh(T,geometry,matrix,model,floor,scratch(geometry.attributes.position.count));
}

// Cut long road, pavement, paint and ground triangles at the SAME grid
// edges. Keep existing indices for the small faces in detailed models.
// Record splits as edge fractions so UVs, colours and packed attributes
// can be interpolated one buffer at a time, even for the large city batches.
function fitMesh(T,geometry,matrix,{shift,original,step,roof},floor,{X,Z,level}){
  const p=geometry.attributes.position,src=geometry.index?.array,n=p.count;
  const m=matrix.elements,inv=matrix.clone().invert().elements;
  for(let i=0;i<n;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    X[i]=m[0]*x+m[4]*y+m[8]*z+m[12];
    Z[i]=m[2]*x+m[6]*y+m[10]*z+m[14];
    const h=m[1]*x+m[5]*y+m[9]*z+m[13];
    const ground=mountFloor(X[i],Z[i],original)??original(X[i],Z[i]);
    level[i]=floor?0:h-ground;
  }
  const xx=[],zz=[],from=[],to=[],mix=[],faces=[],groups=[];
  const x=i=>i<n?X[i]:xx[i-n],z=i=>i<n?Z[i]:zz[i-n];
  const lines=[x,z,i=>x(i)+z(i)];
  function between(a,b,f){
    from.push(a);to.push(b);mix.push(f);
    xx.push(x(a)+(x(b)-x(a))*f);zz.push(z(a)+(z(b)-z(a))*f);
    return n+from.length-1;
  }
  // Make strips first, then cells, then split along the x + z diagonal.
  function cut(face,axis){
    if(axis===3){
      for(let j=2;j<face.length;j++)faces.push(face[0],face[j-1],face[j]);
      return;
    }
    const value=lines[axis];
    let min=Infinity,max=-Infinity;
    for(const i of face){
      const v=value(i);
      min=Math.min(min,v);max=Math.max(max,v);
    }
    for(let d=step*Math.ceil((min+.0001)/step);d<max-.0001;d+=step){
      const lo=[],hi=[];
      let a=face.at(-1),u=value(a)-d;
      for(const b of face){
        const v=value(b)-d;
        if(u*v<0){
          const k=between(a,b,u/(u-v));
          lo.push(k);hi.push(k);
        }
        if(v<=0)lo.push(b);
        if(v>=0)hi.push(b);
        a=b;u=v;
      }
      cut(lo,axis+1);
      face=hi;
    }
    cut(face,axis+1);
  }
  const length=src?.length??n;
  let cursor=0;
  function keep(until){
    for(;cursor<until;cursor++)faces.push(src?src[cursor]:cursor);
  }
  const crosses=(a,b,c)=>Math.ceil((Math.min(a,b,c)+.0001)/step)*step<Math.max(a,b,c)-.0001;
  let group=0;
  for(let j=0;j<length;j+=3){
    if(group<geometry.groups.length&&j===geometry.groups[group].start){
      groups.push(faces.length+j-cursor);group++;
    }
    const a=src?src[j]:j,b=src?src[j+1]:j+1,c=src?src[j+2]:j+2;
    if(level[a]>1.25||level[b]>1.25||level[c]>1.25)continue;
    const u=X[a],v=X[b],w=X[c],r=Z[a],s=Z[b],t=Z[c];
    // A short marking can bridge a survey crease too. Keep the fast
    // path for tiny upright or raised fittings away from the pavement.
    if(!floor&&Math.max(Math.abs(u-v),Math.abs(u-w),Math.abs(v-w),
                       Math.abs(r-s),Math.abs(r-t),Math.abs(s-t))<.65&&
       (Math.min(level[a],level[b],level[c])>.25||
        Math.abs((v-u)*(t-r)-(w-u)*(s-r))<.0001))continue;
    if(!crosses(u,v,w)&&!crosses(r,s,t)&&!crosses(u+r,v+s,w+t))continue;
    keep(j);cut([a,b,c],0);cursor=j+3;
  }
  if(cursor){
    keep(length);
    for(const [key,attr] of Object.entries(geometry.attributes)){
      const size=attr.itemSize,out=new attr.array.constructor((n+from.length)*size);
      out.set(attr.array);
      for(let j=0;j<from.length;j++)for(let k=0;k<size;k++){
        const a=out[from[j]*size+k];
        out[(n+j)*size+k]=a+(out[to[j]*size+k]-a)*mix[j];
      }
      geometry.setAttribute(key,new T.BufferAttribute(out,size,attr.normalized));
    }
    geometry.setIndex(faces);
    groups.forEach((start,j)=>{
      geometry.groups[j].start=start;
      geometry.groups[j].count=(groups[j+1]??faces.length)-start;
    });
  }
  const pos=geometry.attributes.position;
  for(let i=0;i<pos.count;i++){
    let dy=shift(x(i),z(i));
    // Transfer the difference through the plinth and lower storeys.
    // No added vertex is above 1.25 m, so those always stay on the grade.
    if(roof&&i<n&&level[i]>1.3){
      const d=roof(X[i],Z[i])-dy;
      dy+=d*Math.min(1,(level[i]-1.3)/(2.1+Math.abs(d)*1.4));
    }
    pos.setXYZ(i,pos.getX(i)+inv[4]*dy,pos.getY(i)+inv[5]*dy,pos.getZ(i)+inv[6]*dy);
  }
  pos.needsUpdate=true;
  if(floor)geometry.computeVertexNormals();
  if(geometry.boundingBox)geometry.computeBoundingBox();
  if(geometry.boundingSphere)geometry.computeBoundingSphere();
}

// Stay responsive during fitting, but never yield with a half-written mesh.
const sliceMs=32;
export async function fitCampus(T,terrain,buildings,floor,...roots){
  let deadline=performance.now()+sliceMs;
  const {shift}=terrain,frame=new T.Matrix4(),shared=new Map();
  const {x0,z0,nx,nz,step}=terrain;
  const roof=roofPads({x0,z0,shift,x1:x0+(nx-1)*step,z1:z0+(nz-1)*step},buildings.records);
  const model={...terrain,roof};
  const objects=[];
  let largest=0;
  function collect(o){
    if(o.userData.mobile)return;
    if(o.isMesh){
      objects.push(o);
      if(!o.isInstancedMesh)largest=Math.max(largest,o.geometry.attributes.position.count);
      shared.set(o.geometry,1+(shared.get(o.geometry)??0));
    }
    for(const child of o.children)collect(child);
  }
  for(const root of [floor,...roots]){
    root.updateWorldMatrix(true,true);
    collect(root);
  }
  // Only original vertices use these arrays. Every mesh rewrites its own
  // prefix. Keep one workspace per invocation, bounded by the largest input.
  const work=scratch(largest);
  for(const mesh of objects){
    if(performance.now()>=deadline){
      if(globalThis.scheduler?.yield)await globalThis.scheduler.yield();
      else await new Promise(resolve=>setTimeout(resolve,0));
      deadline=performance.now()+sliceMs;
    }
    if(mesh.isInstancedMesh){
      const inv=mesh.matrixWorld.clone().invert();
      for(let i=0;i<mesh.count;i++){
        mesh.getMatrixAt(i,frame);
        frame.premultiply(mesh.matrixWorld);
        if(mesh.geometry.type==='PlaneGeometry')seatFrame(frame,shift,3,3);
        else frame.elements[13]+=shift(frame.elements[12],frame.elements[14]);
        mesh.setMatrixAt(i,frame.premultiply(inv));
      }
      mesh.instanceMatrix.needsUpdate=true;
      mesh.computeBoundingSphere();
    }else{
      if(shared.get(mesh.geometry)>1)mesh.geometry=mesh.geometry.clone();
      fitMesh(T,mesh.geometry,mesh.matrixWorld,model,mesh===floor,work);
    }
  }
  for(const {point,kind} of buildings.interactions??[]){
    if(kind!=='scooter')point.y+=shift(point.x,point.z);
  }
}
