import * as T from 'three';
import {createAvatar} from './avatar.js';
import {appearance} from './appearance.js';
import {walkStride,runStride} from './gait.js';
import {guestRide} from './guest-rides.js';
import {validRide} from './online-ride.js';
import {displayName} from './online-name.js';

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
  const width=Math.min(496,Math.max(112,Math.ceil(c.measureText(name).width)+40));
  canvas.width=width;
  canvas.height=64;
  c.beginPath();
  c.roundRect(3,3,width-6,58,18);
  c.fillStyle='#0f213cee';
  c.fill();
  c.lineWidth=4;
  c.strokeStyle='#54d5ff';
  c.stroke();
  c.font=font;
  c.fillStyle='#fffaf0';
  c.textAlign='center';
  c.fillText(name,width/2,44,width-32);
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

function overlaps(pos,point,height){
  return point&&point.y>pos.y-.15&&point.y<pos.y+height&&
    (point.x-pos.x)**2+(point.z-pos.z)**2<.55**2;
}

function advance(peer,dt,blend){
  const {root,target,yaw}=peer,pos=root.position;
  if(pos.distanceToSquared(target)>100){
    // A map jump should never take a player through the intervening buildings.
    pos.copy(target);
    root.rotation.y=yaw;
    peer.speed=0;
    peer.running=false;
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
    peer.vehicle?.move(dt,travel*blend,(target.y-pos.y)*blend,arc*blend);
    pos.lerp(target,blend);
    root.rotation.y+=arc*blend;
    return;
  }
  const distance=Math.hypot(pos.x-target.x,pos.z-target.z)*blend;
  pos.lerp(target,blend);
  root.rotation.y+=arc*blend;
  // Estimate the gait from ground travel, smoothing the gap between packets.
  if(dt>0)peer.speed=T.MathUtils.damp(peer.speed,distance/dt,10,dt);
  peer.running=peer.speed>(peer.running?4.5:6);
  peer.phase=(peer.phase+distance/(peer.running?runStride:walkStride))%1;
}

export function guestAvatars(scene,camera,localPosition,player){
  const guests=new Map(),templates=new Map(),labels=[];
  const view=new T.Frustum(),clip=new T.Matrix4(),bounds=new T.Sphere();

  function release(peer){
    if(!peer.avatar)return;
    peer.root.remove(peer.avatar.rig);
    peer.avatar=null;
    const entry=templates.get(peer.look.key);
    if(--entry.users===0){
      entry.model.dispose();
      templates.delete(peer.look.key);
    }
  }

  function dress(peer){
    const {key,style}=peer.look;
    let entry=templates.get(key);
    if(!entry){
      entry={model:createAvatar(key===starter.key?'male':style),users:0};
      templates.set(key,entry);
    }
    entry.users++;
    peer.avatar=entry.model.instance();
    peer.label.position.y=peer.labelHeight=entry.model.eyeHeight+.36;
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

  function setRide(id,ride){
    const peer=guests.get(id);
    if(!peer||!player?.rideLibrary||!validRide(ride))return;
    if(peer.ride&&ride&&peer.ride[0]===ride[0]&&peer.ride[1]===ride[1]){
      peer.ride=ride;
      return;
    }
    peer.vehicle?.dispose();
    peer.vehicle=null;
    peer.ride=ride;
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

  // A match can supply its own articulated opponent for an existing guest.
  function hideGuest(id,hidden){
    const peer=guests.get(id);
    if(!peer)return;
    peer.hidden=hidden;
    if(hidden&&peer.root)peer.root.visible=false;
  }

  function add(id,name=displayName(id)){
    if(!guests.has(id))guests.set(id,{look:starter,name});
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
      if(peer.look.key===starter.key||templates.has(peer.look.key))dress(peer);
      root.visible=false;
      scene.add(root);
    }
    peer.target.fromArray(pose,offset);
    peer.yaw=pose[offset+3];
    if(peer.ride)peer.remaining=.115;
  }

  function remove(id){
    const peer=guests.get(id);
    if(peer?.root){
      scene.remove(peer.root);
      release(peer);
      peer.vehicle?.dispose();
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
    let built=false;
    for(const peer of guests.values()){
      if(!peer.root)continue;
      advance(peer,dt,blend);
      const {root,label}=peer,pos=root.position;
      peer.elapsed=Math.min(.25,peer.elapsed+dt);
      bounds.center.copy(pos);
      bounds.center.y+=peer.vehicle?peer.vehicle.height*.5:1;
      bounds.radius=peer.vehicle?.bounds??(peer.ride?7:1.7);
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
        peer.vehicle=guestRide(player.rideLibrary,peer.ride);
        if(peer.vehicle)root.add(peer.vehicle.group);
        else peer.ride=null;
      }
      const vehicle=peer.vehicle;
      if(vehicle)label.position.y=vehicle.height+.32;
      label.visible=showLabel(peer,height);
      if(vehicle){
        vehicle.group.visible=!vehicle.overlaps(pos,root.rotation.y,localPosition)&&
          !vehicle.overlaps(pos,root.rotation.y,camera?.position);
        if(vehicle.group.visible)vehicle.pose(avatar,peer.elapsed,peer.ride[2],camera?.position.distanceToSquared(pos)??0);
        else avatar.rig.visible=false;
        peer.elapsed=0;
        continue;
      }
      avatar.rig.visible=!overlaps(pos,localPosition,label.position.y)&&!overlaps(pos,camera?.position,label.position.y);
      if(!avatar.rig.visible)continue;
      avatar.pose(peer.elapsed,peer.phase,peer.speed<.02?0:Math.min(1,peer.speed/3.45),peer.running);
      peer.elapsed=0;
    }
  }

  // The character studio temporarily borrows the campus scene.
  function hide(){
    for(const peer of guests.values())if(peer.root)peer.root.visible=false;
  }

  function clear(){
    labels.length=0;
    for(const id of guests.keys())remove(id);
  }
  return {add,update,setLook,setRide,hideGuest,remove,tick,hide,clear,get size(){return guests.size}};
}
