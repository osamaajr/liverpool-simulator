import {Grid} from './geom.js';
import {Vector3} from 'three';

// Mark pixel squares touching the triangle, including narrow diagonal
// courses. Leave the map's own paving pattern in the red channel alone.
function excludeGrass(image,field,x,z,X,Z,a,b,det){
  const {width,height,data}=image,sign=Math.sign(det);
  const left=Math.max(0,Math.floor(Math.min(x,X,a)-field.x0));
  const right=Math.min(width-1,Math.floor(Math.max(x,X,a)-field.x0));
  const top=Math.max(0,Math.floor(Math.min(z,Z,b)-field.z0));
  const bottom=Math.min(height-1,Math.floor(Math.max(z,Z,b)-field.z0));
  const outside=(u,v,dx,dz)=>sign*(dx*v-dz*u)<-.5*(Math.abs(dx)+Math.abs(dz));
  for(let j=top;j<=bottom;j++)for(let i=left;i<=right;i++){
    const u=i+field.x0+.5,v=j+field.z0+.5;
    if(outside(u-x,v-z,X-x,Z-z)||outside(u-X,v-Z,a-X,b-Z)||outside(u-a,v-b,x-a,z-b))continue;
    data[(j*width+i)*2+1]=255;
  }
}

// Share the triangle index between shoe contact and footstep sounds.
// A texture can identify a finish without changing the collision surface.
export function pavingLevel(root,ground,paving,field,footways){
  const cells=new Grid(5),point=new Vector3();
  // One shoe length across the edge of a thin surface. Do not bridge
  // stair flights, sunken passageways, rail cuttings or raised platforms.
  const reach=.26,maxLift=.112;
  root.updateWorldMatrix(true,true);
  function indexMesh(mesh,maskOnly=false){
    if(!mesh.isMesh||mesh.isInstancedMesh)return;
    const tag=mesh.material.map?.userData;
    if(!maskOnly&&!tag?.paving&&!tag?.footing)return;
    const {attributes:{position},index}=mesh.geometry;
    const vertex=i=>point.fromBufferAttribute(position,index?index.getX(i):i)
      .applyMatrix4(mesh.matrixWorld).toArray();
    for(let i=0,n=index?index.count:position.count;i<n;i+=3){
      const [x,y,z]=vertex(i),[X,Y,Z]=vertex(i+1),[a,b,c]=vertex(i+2);
      const dx=X-x,dz=Z-z,ex=a-x,ez=c-z,det=dx*ez-dz*ex;
      if(Math.abs(det)<.001)continue;
      // The street network already has its own precise kerb and ramp
      // heights. Only share its footprint with the vegetation mask.
      if(maskOnly){
        excludeGrass(paving.image,field,x,z,X,Z,a,c,det);
        continue;
      }
      const h=y-ground(x,z),H=Y-ground(X,Z),k=b-ground(a,c);
      if(paving&&(tag.paving||tag.footing!=='grass')&&Math.min(h,H,k)<.24&&Math.max(h,H,k)>-.9)
        excludeGrass(paving.image,field,x,z,X,Z,a,c,det);
      // Follow the hillside under level finishes. Inclines and kerbs
      // retain the explicit collision geometry supplied by their builders.
      const support=tag.paving&&h>=.012&&h<=maxLift&&Math.abs(h-H)<=.001&&Math.abs(h-k)<=.001;
      // Ignore roof gardens, walls and elevated furniture over the path.
      if(!support&&(Math.min(h,H,k)<-.15||Math.max(h,H,k)>.24))continue;
      cells.add({x,z,dx,dz,ex,ez,det,h,dh:H-h,eh:k-h,support,finish:tag.footing??'stone'},
        Math.min(x,X,a)-reach,Math.min(z,Z,c)-reach,
        Math.max(x,X,a)+reach,Math.max(z,Z,c)+reach);
    }
  }
  root.traverse(indexMesh);
  if(footways&&paving){
    footways.updateWorldMatrix(true,true);
    footways.traverse(mesh=>indexMesh(mesh,true));
  }
  if(paving)paving.needsUpdate=true;
  function dist2(x,z,dx,dz){
    const t=Math.min(1,Math.max(0,(x*dx+z*dz)/(dx*dx+dz*dz)));
    return (x-t*dx)**2+(z-t*dz)**2;
  }
  function top(x,z,base){
    const faces=cells.at(x,z);
    if(!faces.length)return base;
    const datum=ground(x,z);
    if(base<datum-.001||base>=datum+maxLift)return base;
    let lift=base-datum;
    for(const f of faces){
      if(!f.support||f.h<=lift)continue;
      const u=x-f.x,v=z-f.z,{dx,dz,ex,ez,det}=f;
      const a=(u*ez-v*ex)/det,b=(v*dx-u*dz)/det;
      if(a>=0&&b>=0&&a+b<=1)lift=f.h;
      else{
        const d=Math.min(dist2(u,v,dx,dz),dist2(u,v,ex,ez),dist2(u-dx,v-dz,ex-dx,ez-dz));
        if(d<reach*reach)lift=Math.max(lift,f.h*(1-Math.sqrt(d)/reach));
      }
    }
    return datum+lift;
  }
  // Use the actual contact point. The height blend outside a slab should
  // not make the adjoining grass sound paved. Raised paths win over lawns.
  top.finishAt=(x,z)=>{
    let highest=-Infinity,finish;
    for(const f of cells.at(x,z)){
      const u=x-f.x,v=z-f.z;
      const a=(u*f.ez-v*f.ex)/f.det,b=(v*f.dx-u*f.dz)/f.det;
      if(a<0||b<0||a+b>1)continue;
      const h=f.h+a*f.dh+b*f.eh;
      if(h>highest){highest=h;finish=f.finish}
    }
    return finish;
  };
  return top;
}
