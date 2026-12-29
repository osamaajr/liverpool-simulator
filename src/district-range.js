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
export function withinDistrict(camera,{m,b},range,margin=0){
  return inRange(camera,b,m.userData.limit??365,range,margin);
}
