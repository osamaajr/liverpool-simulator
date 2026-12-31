import {Sphere,Vector3} from 'three';
import {CycleFleet} from './parked-instances.js';
import {inRange} from './flight-view.js';

export const coldMs=20000;
export const releaseMargin=40;

export function fixedTransform(mesh,scene){
  for(let node=mesh;node!==scene;node=node.parent){
    if(!node||node.matrixAutoUpdate||node.userData.mobile||node.animations.length)return false;
  }
  return true;
}

// Apply the buffer outside the original draw boundary so that flight
// still uses the special visibility rule for fittings under 90 m.
export function withinDistrict(camera,{m,b,reach},range,margin=0){
  return inRange(camera,b,reach??m.userData.limit??365,range,margin);
}

// Each builder can opt into a shorter detail distance. Keep close-up fittings
// at their authored distance and never cut a hole under an overhead view.
function reachFor(limit,factor){
  return Math.min(limit,Math.max(90,limit*factor));
}

// Use the actual scene roots, including gardens and crossings added outside
// the named district list. Parking and street furniture have their own LOD.
export function districtVisibility(scene,roots){
  const entries=[],racks=[];
  for(const root of roots){
    root.traverse(m=>{
      if(!m.isMesh||m.userData.mobile)return;
      const bounds=m.isInstancedMesh?m:m.geometry;
      if(!bounds.boundingSphere)bounds.computeBoundingSphere();
      const b=bounds.boundingSphere.clone().applyMatrix4(m.matrixWorld);
      entries.push({m,b,limit:m.userData.limit??365});
    });
  }
  scene.traverse(node=>{
    if(node instanceof CycleFleet)racks.push(...node.children);
  });
  const previous=new Vector3(),rackBounds=new Sphere();
  let lastRange,lastFactor;
  function update(position,range,percent=100){
    const factor=range?1:percent/100;
    // Racks have mutable bounds. A guest may park a bike beside a
    // stationary viewer after taking it from the other side of campus.
    for(const m of racks){
      if(!m.count){m.visible=false;continue}
      rackBounds.copy(m.boundingSphere).applyMatrix4(m.matrixWorld);
      m.visible=inRange(position,rackBounds,reachFor(250,factor),range);
    }
    if(factor===lastFactor&&range===lastRange&&previous.equals(position))return;
    previous.copy(position);
    for(const entry of entries){
      if(factor!==lastFactor)entry.reach=reachFor(entry.limit,factor);
      entry.m.visible=withinDistrict(position,entry,range);
    }
    lastRange=range;
    lastFactor=factor;
  }
  return {entries,update};
}
