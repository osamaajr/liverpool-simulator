import {passengerSeat} from './vehicle-seats.js';

// Reject a late boarding reply after the player walked away or took a map
// shortcut. The server has already checked the original request at the door.
export function boarding(journey,pos){
  const {ride,seat,point,yaw}=journey;
  const place=passengerSeat(ride,seat);
  if(!place||!point||![point.x,point.y,point.z,yaw,ride.width,ride.length].every(Number.isFinite))return null;
  const c=Math.cos(yaw),s=Math.sin(yaw);
  const dx=pos.x-point.x,dz=pos.z-point.z;
  if(Math.abs(pos.y-point.y)>1.45||Math.abs(dx*c-dz*s)>ride.width+1.7||
     Math.abs(dx*s+dz*c)>ride.length+1.7)return null;
  return {kind:'passenger',journey,place};
}

// Follow the smoothed chassis transform, including while parked. Keep the
// passenger camera relative to the vehicle as the driver turns underneath.
export function sitInVehicle({journey,place},pos,st,rig){
  const {point,yaw,pitch=0,bank=0}=journey;
  const delta=yaw-st.yaw;
  st.camYaw+=Math.atan2(Math.sin(delta),Math.cos(delta));
  st.yaw=yaw;
  pos.copy(point);
  rig.rotation.set(pitch,yaw,bank,'YXZ');
  rig.position.set(place.x,0,place.z).applyQuaternion(rig.quaternion).add(point);
  rig.position.y+=place.y;
}

export function passengerView(camera,rig,st,{cabin}){
  const eye=Math.min(cabin.hip+.68,cabin.top-.17);
  camera.position.set(0,eye,-.03).applyQuaternion(rig.quaternion).add(rig.position);
  camera.quaternion.copy(rig.quaternion);
  camera.rotateY(st.camYaw-st.yaw);
  camera.rotateX(st.camPitch);
  rig.visible=true;
}
