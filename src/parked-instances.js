import * as T from 'three';

// The occupied slots change on pickup, parking and LOD transitions.
// Bound the refreshed prefix, including the shear of sloping bays, before
// Three.js tests this batch against each camera's frustum.
export function refreshParkedBounds(mesh,count){
  mesh.count=count;
  mesh.visible=count>0;
  if(!count)return;
  mesh.computeBoundingBox();
  mesh.boundingSphere??=new T.Sphere();
  mesh.boundingBox.getBoundingSphere(mesh.boundingSphere);
}

// A campus-wide mesh draws every wheel and spoke even if only one rack
// is on screen. Group nearby racks so each view culls them independently.
const rackCell=120;
export class CycleFleet extends T.Group {
  constructor(name,count){
    super();
    this.name=name;
    this.count=count;
    this.userData.mobile=true;
    this.initial=new Float32Array(count*16);
    this.slots=[];
  }

  // Rides and colliders retain their original index even when parked
  // across campus. Only the moving cycle's batch needs fresh bounds.
  getMatrixAt(index,frame){
    if(this.initial)return frame.fromArray(this.initial,index*16);
    const {mesh,slot}=this.slots[index];
    mesh.getMatrixAt(slot,frame);
  }

  setMatrixAt(index,frame){
    if(this.initial){
      frame.toArray(this.initial,index*16);
      return;
    }
    const {mesh,slot}=this.slots[index];
    mesh.setMatrixAt(slot,frame);
    mesh.instanceMatrix.needsUpdate=true;
    refreshParkedBounds(mesh,mesh.count);
  }

  finish(geometry,material){
    const cells=new Map(),frame=new T.Matrix4();
    for(let i=0;i<this.count;i++){
      const x=this.initial[i*16+12],z=this.initial[i*16+14];
      const key=Math.round(x/rackCell)+','+Math.round(z/rackCell);
      if(!cells.has(key))cells.set(key,[]);
      cells.get(key).push(i);
    }
    for(const indices of cells.values()){
      const mesh=new T.InstancedMesh(geometry,material,indices.length);
      mesh.name=this.name;
      mesh.userData.mobile=true;
      indices.forEach((index,slot)=>{
        mesh.setMatrixAt(slot,frame.fromArray(this.initial,index*16));
        this.slots[index]={mesh,slot};
      });
      refreshParkedBounds(mesh,mesh.count);
      this.add(mesh);
    }
    this.initial=null;
  }
}
