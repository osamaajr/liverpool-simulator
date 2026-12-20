import {Vector3} from 'three';

// Record the sitting surface before the furniture is merged into a street mesh.
// A bench runs along local X. Avatar yaw zero looks down local -Z.
export function seating(buildings,matrix,x,y,z,width=0,yaw=Math.PI,kind='bench'){
  const count=Math.max(1,Math.floor(width/.66));
  const angle=Math.atan2(matrix.elements[8],matrix.elements[10]);
  for(let i=0;i<count;i++){
    const offset=((i+.5)/count-.5)*width;
    const point=new Vector3(x+offset*Math.cos(yaw),y,z-offset*Math.sin(yaw)).applyMatrix4(matrix);
    (buildings.interactions??=[]).push({point,yaw:angle+yaw,kind});
  }
}
