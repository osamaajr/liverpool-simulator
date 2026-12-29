import {Box3,Frustum,Material,Matrix4,Mesh} from 'three';
import {forEachStaticBatch} from './compact-geometry.js';

// Architecture batches tend to follow the street. Retain the original
// ordering and a single draw, but skip contiguous runs beyond either end.
const block=256*3, minTriangles=4096, padding=.1;

function boundsFor(position,index,length){
  const bounds=new Float32Array(6*Math.ceil(length/block));
  for(let i=0,k=0;i<length;i+=block,k+=6){
    let left=Infinity,low=Infinity,back=Infinity,right=-Infinity,high=-Infinity,front=-Infinity;
    const end=Math.min(i+block,length);
    for(let j=i;j<end;j++){
      const v=3*(index?index[j]:j);
      const x=position[v],y=position[v+1],z=position[v+2];
      left=Math.min(left,x); low=Math.min(low,y); back=Math.min(back,z);
      right=Math.max(right,x); high=Math.max(high,y); front=Math.max(front,z);
    }
    // Leave room for float rounding at the edge of the camera.
    bounds[k]=left-padding; bounds[k+1]=low-padding; bounds[k+2]=back-padding;
    bounds[k+3]=right+padding; bounds[k+4]=high+padding; bounds[k+5]=front+padding;
  }
  return bounds;
}

export function trimDistrictDraws(scene,features){
  const matrix=new Matrix4(),frustum=new Frustum(),box=new Box3();
  function intersects(i,bounds){
    box.min.fromArray(bounds,i*6);
    box.max.fromArray(bounds,i*6+3);
    return frustum.intersectsBox(box);
  }
  forEachStaticBatch(scene,features,mesh=>{
    const {geometry:g,material}=mesh,p=g.attributes.position,index=g.index;
    const length=index?.count??p.count;
    if(length<minTriangles*3||length%3||p.normalized||!mesh.frustumCulled||
       mesh.onBeforeRender!==Mesh.prototype.onBeforeRender||mesh.onAfterRender!==Mesh.prototype.onAfterRender||
       mesh.onBeforeShadow!==Mesh.prototype.onBeforeShadow||mesh.onAfterShadow!==Mesh.prototype.onAfterShadow||
       material.onBeforeRender!==Material.prototype.onBeforeRender||material.displacementMap||material.wireframe)return;
    const bounds=boundsFor(p.array,index?.array,length);
    const vertexVersion=p.version,indexVersion=index?.version;
    let changed=false,start,count;
    mesh.onBeforeRender=(renderer,world,camera,geometry,mat,group)=>{
      if(!camera.isPerspectiveCamera||camera.isArrayCamera||geometry!==g||mat!==material||group||
         mat.displacementMap||mat.wireframe||g.index!==index||index?.version!==indexVersion||
         g.attributes.position!==p||p.version!==vertexVersion)return;
      start=g.drawRange.start;
      count=g.drawRange.count;
      if(start%3||start<0||start>=length||count<=0)return;
      // Transform the camera planes into local space. No world-space
      // bounds or per-view allocations, even for rotated street fronts.
      matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(mesh.matrixWorld);
      frustum.setFromProjectionMatrix(matrix,camera.coordinateSystem);
      const end=Math.min(length,start+count);
      let first=Math.floor(start/block),last=Math.ceil(end/block);
      while(first<last&&!intersects(first,bounds))first++;
      while(last>first+1&&!intersects(last-1,bounds))last--;
      const from=first===last?start:Math.max(start,first*block),to=first===last?start:Math.min(end,last*block);
      if(from===start&&to===end)return;
      g.setDrawRange(from,to-from);
      changed=true;
    };
    // Three renders shadow maps separately. Never carry a camera's
    // shortened range into a shadow pass, a raycast or another view.
    mesh.onAfterRender=()=>{
      if(changed)g.setDrawRange(start,count);
      changed=false;
    };
  });
}
