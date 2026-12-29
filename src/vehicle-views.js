// Vehicle frames face +X, with +Z to the right. Riders use the same
// convention relative to their rig, so the view follows the deck or saddle
// on slopes without picking up head turns, pedalling or shoulder sway.
const cycle=[{name:'Rider',rider:true,x:.022,y:1.59,pitch:-.337}];
const scooter=[{name:'Rider',rider:true,x:-.062,y:1.665,pitch:-.325}];

export function rideViews(ride){
  if(ride?.kind==='bike')return cycle;
  if(ride?.kind==='scooter')return scooter;
  return ride?.cabin?.views;
}

export function seatView(cab){
  if(cab.motorcycle){
    const [x,y]=cab.seat;
    return {name:'Rider',rider:true,x:x+.04,y:y+.705-.12*cab.lean,pitch:-.325};
  }
  // Leave room for the headliner and the top of the steering wheel,
  // including in the low coupés and open cars.
  return {name:'Driver',x:(cab.x??0)+.02,y:Math.min(cab.hip+.69,cab.top-.175),
    z:cab.driver,pitch:-.19};
}

export function placeLens(camera,rig,ride,st){
  const view=rideViews(ride)[st.cabView-1];
  camera.quaternion.copy(rig.quaternion);
  if(view.rider){
    camera.position.set(0,view.y,-view.x).applyQuaternion(rig.quaternion).add(rig.position);
  }else camera.position.set(view.x,view.y,view.z).applyMatrix4(ride.frame);
  camera.rotateY(st.camYaw-st.yaw);
  camera.rotateX(st.camPitch);
  rig.visible=true;
}
