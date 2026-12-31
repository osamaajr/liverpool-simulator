import * as T from 'three';
import {createAvatar} from './avatar.js';
import {appearance} from './appearance.js';
import {walkStride,runStride} from './gait.js';
import {guestRide,resolveRide,rideMotion} from './guest-rides.js';
import {applyMotor} from './motor-events.js';
import {guestActivity} from './online-activity.js';
import {passengerSeat} from './vehicle-seats.js';
import {validRide} from './online-ride.js';
import {displayName} from './online-name.js';
import {sceneType,seats,exercises,validFrame} from './spectator-frame.js';
import {exerciseNames} from './workout.js';
import {sameScene,spectatorView} from './spectator-view.js';

const labelHeight=24;

// appearance() normalizes colours, drops unknown fields and provides a stable
// key order even when two clients sent their options in a different order.
function lookFor(style){
  const normalized=appearance(style);
  return {style:normalized,key:JSON.stringify(normalized)};
}
const starter=lookFor('male');

function guestLabel(name){
  const canvas=document.createElement('canvas');
  const c=canvas.getContext('2d');
  const font='bold 34px sans-serif';
  c.font=font;
  const width=Math.min(496,Math.max(216,Math.ceil(c.measureText(name).width)+40));
  canvas.width=width;
  canvas.height=64;
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  map.generateMipmaps=false;
  map.minFilter=T.LinearFilter;
  // Remain legible across the street, but respect walls and other geometry.
  const label=new T.Sprite(new T.SpriteMaterial({
    map,sizeAttenuation:false,transparent:true,depthWrite:false,toneMapped:false
  }));
  label.center.set(.5,0);
  return label;
}

function updateLabel(peer){
  if(!peer.label)return;
  const map=peer.label.material.map;
  const activity=peer.frame?.[0]===sceneType.workout?exerciseNames[exercises[peer.frame[1]]]:guestActivity(peer);
  if(peer.labelActivity===activity)return;
  peer.labelActivity=activity;
  const {width}=map.image,c=map.image.getContext('2d');
  c.clearRect?.(0,0,width,64);
  c.beginPath();
  c.roundRect(3,3,width-6,58,18);
  c.fillStyle='#0f213cee';
  c.fill();
  c.lineWidth=4;
  c.strokeStyle='#54d5ff';
  c.stroke();
  c.font=activity?'bold 27px sans-serif':'bold 34px sans-serif';
  c.textAlign='center';
  c.fillStyle='#fffaf0';
  c.fillText(peer.name,width/2,activity?29:44,width-32);
  if(activity){
    c.font='bold 22px sans-serif';
    c.fillStyle='#9de8ff';
    c.fillText(activity,width/2,53,width-24);
  }
  map.needsUpdate=true;
}

function advance(peer,dt,blend){
  const {root,target,yaw}=peer,pos=root.position;
  if(!peer.ride&&(peer.frame?.[0]===sceneType.seat||peer.frame?.[0]===sceneType.workout)){
    // Lock to the seat or station immediately. Sliding through the bench
    // also pulls the remote hands away from the handles during a lift.
    pos.copy(target);
    root.rotation.y=yaw;
    peer.speed=0;
    peer.running=false;
    return;
  }
  // Settled walkers still animate and block contact. Skip interpolation
  // once the last sample has converged, including for guests off camera.
  if(!peer.ride&&peer.speed===0&&pos.equals(target)&&root.rotation.y===yaw)return;
  if(pos.distanceToSquared(target)>100){
    // A map jump should never take a player through the intervening buildings.
    pos.copy(target);
    root.rotation.y=yaw;
    peer.speed=0;
    peer.running=false;
    peer.motion?.reset();
    return;
  }
  const turn=yaw-root.rotation.y;
  const arc=Math.atan2(Math.sin(turn),Math.cos(turn));
  if(peer.ride){
    // Follow each 10 Hz sample at a steady speed. Retain a small margin
    // for packet jitter, and never extrapolate through a stop or reset.
    blend=peer.remaining>dt?dt/peer.remaining:1;
    peer.remaining=Math.max(0,peer.remaining-dt);
    const heading=root.rotation.y+arc*blend*.5;
    const travel=(pos.x-target.x)*Math.sin(heading)+(pos.z-target.z)*Math.cos(heading);
    peer.speed=dt>0?Math.hypot(pos.x-target.x,pos.z-target.z)*blend/dt:0;
    peer.motion?.move(dt,travel*blend,(target.y-pos.y)*blend,arc*blend);
    pos.lerp(target,blend);
    root.rotation.y+=arc*blend;
    return;
  }
  const distance=Math.hypot(pos.x-target.x,pos.z-target.z)*blend;
  pos.lerp(target,blend);
  root.rotation.y+=arc*blend;
  // Estimate the gait from ground travel, smoothing the gap between packets.
  if(dt>0)peer.speed=T.MathUtils.damp(peer.speed,distance/dt,10,dt);
  if(peer.speed<.001&&pos.distanceToSquared(target)<1e-10&&Math.abs(arc)<1e-5){
    pos.copy(target);
    root.rotation.y=yaw;
    peer.speed=0;
  }
  peer.running=peer.speed>(peer.running?4.5:6);
  peer.phase=(peer.phase+distance/(peer.running?runStride:walkStride))%1;
}

export function guestAvatars(scene,camera,localPosition,player){
  const guests=new Map(),templates=new Map(),labels=[];
  const view=new T.Frustum(),clip=new T.Matrix4(),bounds=new T.Sphere();

  let built=false;
  function endScene(peer){
    peer.view?.dispose();
    peer.view=null;
    peer.missed=false;
  }

  function release(peer){
    if(!peer.avatar)return;
    endScene(peer);
    peer.root.remove(peer.avatar.rig);
    peer.avatar=null;
    peer.costume.release();
    peer.costume=null;
  }

  function acquire({key,style}){
    let entry=templates.get(key);
    if(!entry){
      entry={model:createAvatar(key===starter.key?'male':style),users:0};
      templates.set(key,entry);
    }
    entry.users++;
    return {avatar:entry.model.instance(),height:entry.model.eyeHeight,release(){
      if(--entry.users===0){
        entry.model.dispose();
        templates.delete(key);
      }
    }};
  }

  function recruit(style){
    const look=lookFor(style);
    if(!templates.has(look.key)){
      if(built)return;
      built=true;
    }
    return acquire(look);
  }

  function dress(peer){
    peer.costume=acquire(peer.look);
    peer.avatar=peer.costume.avatar;
    peer.label.position.y=peer.labelHeight=peer.costume.height+.36;
    peer.root.add(peer.avatar.rig);
  }

  function setLook(id,style){
    const peer=guests.get(id);
    if(!peer)return;
    const look=lookFor(style);
    if(peer.look.key===look.key)return;
    release(peer);
    peer.look=look;
    if(peer.root)peer.root.visible=false;
  }

  function unmount(peer){
    peer.vehicle?.dispose();
    peer.motion?.dispose();
    player?.traffic?.delete(peer.id);
    peer.vehicle=peer.motion=null;
  }

  function setMotor(id,bits){
    applyMotor(guests.get(id)?.motion,bits);
  }

  function setRide(id,ride,source){
    const peer=guests.get(id);
    if(!peer||!player?.rideLibrary||!validRide(ride))return;
    if(peer.ride&&ride&&peer.ride[0]===ride[0]&&peer.ride[1]===ride[1]&&peer.ride[3]===ride[3]){
      peer.ride=ride;
      return;
    }
    unmount(peer);
    peer.ride=ride;
    if(ride&&peer.frame&&peer.frame[0]!==sceneType.race)setFrame(id,null);
    // Entering a bus changes the tracked point from a pedestrian's feet
    // to the centre of the chassis. Sweeping between them shoves bystanders.
    peer.snapNext=!!ride?.[3];
    peer.source=ride?(source?.preview?source:resolveRide(player.rideLibrary,ride)):null;
    if(peer.source)peer.motion=rideMotion(peer.source);
    updateLabel(peer);
    if(peer.root){
      peer.root.visible=false;
      peer.remaining=peer.speed=0;
      if(peer.avatar){
        peer.avatar.rig.position.set(0,0,0);
        peer.avatar.rig.rotation.set(0,0,0);
        peer.label.position.y=peer.labelHeight;
      }
    }
  }

  function setFrame(id,frame){
    const peer=guests.get(id);
    if(!peer||!validFrame(frame))return;
    const change=!sameScene(peer.frame,frame);
    if(change)endScene(peer);
    peer.frame=frame;
    if(change)updateLabel(peer);
  }

  function setAction(id,action){
    const peer=guests.get(id);
    if(!peer||peer.action===action)return;
    peer.action=action;
    updateLabel(peer);
  }

  function driver(id){
    const peer=guests.get(id);
    if(!peer?.root||!peer.ride)return null;
    return peer.anchor??={
      point:peer.root.position,
      get yaw(){return peer.root.rotation.y},
      get pitch(){return peer.motion?.pitch??0},
      get bank(){return peer.motion?.bank??0},
      get speed(){return peer.speed}
    };
  }
  function lastPose(id){
    const peer=guests.get(id);
    if(peer?.target)return [...peer.target.toArray(),peer.yaw];
  }
  function setSeat(id,seat){
    const peer=guests.get(id);
    if(!peer)return;
    const place=seat&&passengerSeat(seat.source,seat.index);
    peer.seat=place?{...seat,place}:null;
    if(peer.seat&&peer.frame)setFrame(id,null);
    if(peer.avatar){
      peer.avatar.rig.position.set(0,0,0);
      peer.avatar.rig.rotation.set(0,0,0);
      peer.label.position.y=peer.labelHeight;
    }
    if(peer.seat)player.contacts?.remove(id);
    updateLabel(peer);
  }

  // A match can supply its own articulated opponent for an existing guest.
  function hideGuest(id,hidden){
    const peer=guests.get(id);
    if(!peer)return;
    peer.hidden=hidden;
    if(hidden&&peer.root){
      peer.root.visible=false;
      endScene(peer);
    }
  }

  function add(id,name=displayName(id)){
    if(!guests.has(id))guests.set(id,{id,look:starter,name});
    return guests.get(id);
  }

  function update(id,pose,offset=0){
    const peer=guests.get(id)??add(id);
    if(!pose)return;
    if(!peer.root){
      const root=new T.Group(),label=guestLabel(peer.name);
      root.add(label);
      root.position.fromArray(pose,offset);
      root.rotation.y=pose[offset+3];
      Object.assign(peer,{root,label,target:new T.Vector3(),screen:new T.Vector3(),
        phase:0,speed:0,running:false,elapsed:0});
      updateLabel(peer);
      if(peer.look.key===starter.key||templates.has(peer.look.key))dress(peer);
      root.visible=false;
      scene.add(root);
    }
    // A workout frame can lead the first pose packet. Retry the lookup only
    // when the point moves, including a jump to another copy of the same kit.
    if(peer.frame?.[0]===sceneType.workout&&(peer.view||peer.missed)){
      const {x,y,z}=peer.target;
      if(x!==pose[offset]||y!==pose[offset+1]||z!==pose[offset+2])endScene(peer);
    }
    peer.target.fromArray(pose,offset);
    peer.yaw=pose[offset+3];
    if(peer.snapNext){
      peer.root.position.copy(peer.target);
      peer.root.rotation.y=peer.yaw;
      peer.snapNext=false;
    }
    if(peer.ride)peer.remaining=.115;
  }

  function remove(id){
    player?.contacts?.remove(id);
    const peer=guests.get(id);
    if(peer)unmount(peer);
    if(peer?.root){
      scene.remove(peer.root);
      release(peer);
      peer.label.material.map.dispose();
      peer.label.material.dispose();
    }
    guests.delete(id);
  }

  function showLabel({root,label,screen},height){
    if(!camera)return true;
    const distance=camera.position.distanceTo(root.position);
    if(distance>=40)return false;
    screen.copy(root.position);
    screen.y+=label.position.y;
    screen.applyMatrix4(clip);
    if(screen.z< -1||screen.z>1)return false;
    // Avoid stacking names at the common spawn. Width and height are in
    // projected coordinates to stay consistent as the field of view changes.
    const aspect=label.material.map.image.width/64;
    screen.halfWidth=height*aspect/(2*camera.aspect);
    for(const other of labels){
      if(Math.abs(other.x-screen.x)<screen.halfWidth+other.halfWidth&&Math.abs(other.y-screen.y)<height)return false;
    }
    labels.push(screen);
    const size=height/camera.projectionMatrix.elements[5];
    label.scale.set(size*aspect,size,1);
    label.material.opacity=1-T.MathUtils.smoothstep(distance,30,40);
    return true;
  }

  function tick(dt){
    if(!guests.size)return;
    labels.length=0;
    const height=2*labelHeight/(globalThis.innerHeight||600);
    if(camera){
      camera.updateMatrixWorld();
      view.setFromProjectionMatrix(clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    }
    const blend=1-Math.exp(-14*dt);
    // Advance all drivers before attaching passengers. Join order must
    // never introduce a one-frame delay between a seat and its occupant.
    for(const peer of guests.values()){
      if(!peer.root||peer.seat)continue;
      advance(peer,dt,blend);
      if(peer.motion&&peer.source.kind==='car'){
        const first=!peer.motion.point;
        peer.motion.update(dt,peer.root,scene,peer.ride[2],player.pos??localPosition);
        if(first){
          peer.motion.id=peer.id;
          player.traffic?.set(peer.id,peer.motion);
        }
      }
      if(!player?.contacts)continue;
      if(peer.hidden||peer.ride?.[0]==='race'||peer.action==='sprint'||
          peer.action==='fly'||player.passenger?.driver===peer.id)player.contacts.remove(peer.id);
      else player.contacts.set(peer.id,peer.root.position,peer.root.rotation,peer.source);
    }
    built=false;
    for(const peer of guests.values()){
      if(!peer.root)continue;
      const {root,label}=peer,pos=root.position;
      const seat=peer.seat;
      if(seat){
        const anchor=seat.local?player.state:driver(seat.driver);
        if(!anchor){root.visible=false;continue}
        pos.copy(seat.local?player.pos:anchor.point);
        root.rotation.y=anchor.yaw;
        seat.pitch=anchor.pitch??0;
        seat.bank=anchor.bank??0;
      }
      peer.elapsed=Math.min(.25,peer.elapsed+dt);
      bounds.center.copy(pos);
      bounds.center.y+=peer.vehicle?peer.vehicle.height*.5:1;
      bounds.radius=peer.vehicle?.bounds??(peer.ride||seat?7:1.7);
      const kind=peer.frame?.[0];
      const detail=kind&&kind!==sceneType.seat&&!seat&&(!peer.ride||kind===sceneType.race);
      if(detail)bounds.radius=Math.max(bounds.radius,kind===sceneType.sprint||kind===sceneType.race?88:
        kind===sceneType.workout?3:kind===sceneType.tableTennis?6:26);
      root.visible=!peer.hidden&&(!camera||view.intersectsSphere(bounds));
      if(!root.visible)continue;
      // A full welcome may contain 19 unique outfits. Build at most one
      // unfamiliar style per frame, skipping guests outside the camera.
      if(!peer.avatar){
        if(!templates.has(peer.look.key)){
          if(built){root.visible=false;continue}
          built=true;
        }
        dress(peer);
      }
      const {avatar}=peer;
      if(peer.ride&&!peer.vehicle){
        if(built){root.visible=false;continue}
        built=true;
        peer.vehicle=guestRide(player.rideLibrary,peer.ride,peer.source,peer.motion);
        if(peer.vehicle)root.add(peer.vehicle.group);
        else {unmount(peer);peer.ride=null}
      }
      const vehicle=peer.vehicle;
      const sitting=kind===sceneType.seat?seats[peer.frame[1]]:peer.action==='seat'?'bench':null;
      label.position.y=peer.labelHeight-(sitting ? .84 : 0);
      if(vehicle)label.position.y=vehicle.height+.32;
      if(seat)label.position.y=(seat.source.height??1.65)+.32;
      label.visible=showLabel(peer,height);
      if(vehicle)vehicle.pose(avatar,peer.elapsed,peer.ride[2],camera?.position.distanceToSquared(pos)??0);
      else avatar.rig.visible=true;
      if(detail&&!peer.missed){
        peer.view??=spectatorView(peer,player);
        peer.missed=!peer.view;
        peer.view?.update(peer.elapsed,recruit,camera?.position.distanceTo(pos)??0);
      }
      if(vehicle||detail&&peer.view){
        peer.elapsed=0;
        continue;
      }
      if(seat){
        const {x,y,z,cabin}=seat.place;
        avatar.rig.rotation.set(seat.pitch,0,seat.bank,'YXZ');
        avatar.rig.position.set(x,0,z).applyQuaternion(avatar.rig.quaternion);
        avatar.rig.position.y+=y;
        avatar.pose(peer.elapsed,0,0,false,0,'car',cabin);
      }else{
        avatar.pose(peer.elapsed,peer.phase,peer.speed<.02?0:Math.min(1,peer.speed/3.45),peer.running,
          peer.action==='jump'?1:0,sitting);
      }
      peer.elapsed=0;
    }
  }

  // The character studio temporarily borrows the campus scene.
  function hide(){
    for(const peer of guests.values())if(peer.root){
      peer.root.visible=false;
      peer.motion?.reset();
    }
  }

  function clear(){
    labels.length=0;
    for(const id of guests.keys())remove(id);
  }
  return {add,update,setLook,setRide,setMotor,setAction,setSeat,setFrame,driver,lastPose,hideGuest,remove,tick,hide,clear,
    get size(){return guests.size}};
}
