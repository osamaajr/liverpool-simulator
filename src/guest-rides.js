import * as T from 'three';
import {cycleAnimator,cabinRangeSquared} from './transport.js';
import {forkAngle} from './motorcycles.js';
import {steeringAngle,tilt} from './driver.js';
import {vehicleShadow} from './vehicle-shadow.js';
import {beacons} from './response-cars.js';

const {clamp,damp}=T.MathUtils;

function resolve(library,[name,slot]){
  if(name==='scooter')return {kind:name,length:.57,width:.3,preview:library.scooter};
  if(name==='race'){
    // A blue livery distinguishes the other driver from the local gold car.
    const {rival}=library.raceCars();
    const {layout}=rival.detail;
    return {kind:'car',length:layout.length,width:.91,height:layout.height,
      radius:layout.radius,preview:rival.detail,distant:rival.geometry,cabin:layout};
  }
  // A newer map may have reordered the parking bays. Respect the model first.
  const match=r=>(r.name??r.kind)===name;
  const candidate=library.rides[slot];
  return candidate&&match(candidate)?candidate:library.rides.find(match);
}

function contact(parent,length,width){
  const {geometry,material}=vehicleShadow(T),mesh=new T.Mesh(geometry,material);
  mesh.scale.set(length,1,width);
  mesh.position.y=.042;
  parent.add(mesh);
}

// Build transforms only. The campus already owns the meshes, materials,
// textures and distant car silhouettes for every finish in the fleet.
function fittings(detail,source,library){
  const {preview,cabin,kind}=source;
  if(kind==='bike'){
    for(const joint of library.bike.children)detail.add(joint.clone());
    if(source.fittings)detail.add(new T.Mesh(source.fittings.geometry,source.fittings.material));
    const parts={};
    detail.traverse(node=>{if(node.isMesh)parts[node.name]=node});
    return cycleAnimator(parts);
  }
  if(kind==='scooter'){
    detail.add(new T.Mesh(preview.parked,library.paint));
    return;
  }
  if(preview.shell){
    const wheel=new T.Mesh(preview.wheel,library.paint);
    wheel.name='Steering wheel';
    wheel.position.set(cabin.wheelX,cabin.wheelY,cabin.driver);
    detail.add(new T.Mesh(preview.shell,library.paint),new T.Mesh(preview.glass,library.windows),wheel);
    if(preview.spokes)for(const side of [-1,1])for(const end of [-1,1]){
      const rim=new T.Mesh(preview.spokes,library.paint);
      rim.name='Spokes';
      rim.position.set(end*cabin.axle,cabin.radius,side*.929);
      detail.add(rim);
    }
  }else{
    // Buses and machinery are already articulated. Never call the original
    // animate closure, which controls the local vehicle in its parking bay.
    for(const joint of preview.children)if(joint!==source.brakes)detail.add(joint.clone());
  }
  const wheels=[];
  detail.traverse(node=>{
    if(/^(Spokes|frontWheel|rearWheel|Front wheel|Rear wheel|Bus wheel|10A wheel|Treaded wheels|Steel drum)$/.test(node.name))wheels.push(node);
  });
  const fork=detail.getObjectByName('Steering');
  const rim=detail.getObjectByName('Steering wheel')??detail.getObjectByName('Bus steering wheel');
  return state=>{
    for(const wheel of wheels)wheel.rotation.z=-state.roll;
    if(fork)fork.rotation.y=forkAngle(state);
    if(rim)rim.rotation.set(-steeringAngle(state.steer),0,-tilt,'ZXY');
  };
}

export function guestRide(library,packet){
  const source=resolve(library,packet);
  if(!source?.preview)return null;
  const {kind,length,width,cabin,motorcycle,preview}=source;
  const bike=kind==='bike',scooter=kind==='scooter';
  const lift=bike?.013:scooter?0:.046;
  const group=new T.Group(),detail=new T.Group();
  group.name='Guest ride · '+packet[0];
  group.position.set(0,lift,scooter?-.12:0);
  group.add(detail);
  const animate=fittings(detail,source,library);
  const geometry=source.distant??preview.distant;
  const distant=geometry?new T.Mesh(geometry,library.paint):null;
  if(distant)group.add(distant);
  if(preview.parked)contact(group,length,width);
  const lights=source.response?new T.Group():null;
  const flash=lights&&beacons(T,lights);
  if(lights)group.add(lights);

  const seat=new T.Vector3(cabin?.driver??0,bike?lift:0,bike?.174:-(cabin?.x??0));
  const state={speed:0,roll:0,steer:0,phase:0};
  const radius=source.radius??(bike?.343:.334);
  const height=Math.max(source.height??0,bike||scooter?2.05:motorcycle?1.9:1.6);
  let pitch=0;
  // Derive wheel motion and steering from the interpolated path. No extra
  // frame messages, collision queries, terrain probes or local physics.
  function move(dt,travel,rise,turn){
    if(!dt)return;
    state.speed=damp(state.speed,travel/dt,10,dt);
    state.roll=(state.roll+travel/radius)%(2*Math.PI);
    if(bike)state.phase=(state.phase+Math.max(0,travel)/5.6)%1;
    const steering=source.tracked||bike?turn/dt:Math.abs(travel)>.005?turn*(source.turnRadius??4.45)/travel:0;
    state.steer=damp(state.steer,clamp(steering,-1,1),8,dt);
    if(Math.abs(travel)>.01)pitch=damp(pitch,clamp(Math.atan(rise/travel),-.3,.3),10,dt);
  }

  // Keep the view unobstructed where two non-contact vehicles overlap.
  function overlaps(pos,yaw,point){
    if(!point||point.y<pos.y-.15||point.y>pos.y+height)return false;
    const x=point.x-pos.x,z=point.z-pos.z,c=Math.cos(yaw),s=Math.sin(yaw);
    return Math.abs(x*c-z*s)<width+.2&&Math.abs(x*s+z*c)<length+.2;
  }

  function pose(avatar,dt,signals,distanceSquared){
    const far=!!distant&&distanceSquared>=cabinRangeSquared;
    const bank=motorcycle?state.steer*clamp(state.speed*.038,0,.44):
      bike?state.steer*clamp(state.speed*.026,0,.24):0;
    group.rotation.set(pitch,Math.PI/2,bank,'XZY');
    detail.visible=!far;
    if(distant)distant.visible=far;
    if(flash)flash(signals&&cabin.top,performance.now()*.001);
    const rig=avatar.rig;
    rig.visible=!far&&(kind!=='car'||!!cabin);
    if(far)return;
    animate?.(state);
    if(!rig.visible)return;
    rig.rotation.set(pitch,0,bank,'YXZ');
    rig.position.copy(seat).applyQuaternion(rig.quaternion);
    if(kind==='car')rig.position.y+=lift;
    if(scooter)rig.position.y-=.12*Math.sin(pitch);
    if(kind==='car')avatar.pose(dt,state.speed,motorcycle?forkAngle(state):state.steer,false,0,kind,cabin);
    else avatar.pose(dt,state.phase,Math.min(1,Math.abs(state.speed)/10),false,0,kind);
  }

  function dispose(){
    group.removeFromParent();
    // Only the two independently pulsing lamps are owned by this guest.
    if(lights){
      lights.children[0].geometry.dispose();
      for(const lamp of lights.children)lamp.material.dispose();
    }
  }
  return {group,height,bounds:Math.hypot(length,width,height*.5),overlaps,move,pose,dispose};
}
