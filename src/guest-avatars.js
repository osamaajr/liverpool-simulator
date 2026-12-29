import * as T from 'three';
import {createAvatar} from './avatar.js';
import {walkStride,runStride} from './gait.js';

const labelHeight=24;

function guestLabel(id){
  const canvas=document.createElement('canvas');
  canvas.width=256;
  canvas.height=64;
  const c=canvas.getContext('2d');
  c.beginPath();
  c.roundRect(3,3,250,58,18);
  c.fillStyle='#0f213cee';
  c.fill();
  c.lineWidth=4;
  c.strokeStyle='#54d5ff';
  c.stroke();
  c.font='bold 34px sans-serif';
  c.fillStyle='#fffaf0';
  c.textAlign='center';
  c.fillText('Guest '+id.slice(0,4).toUpperCase(),128,44);
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  map.generateMipmaps=false;
  map.minFilter=T.LinearFilter;
  // Remain legible across the street, but respect walls and other geometry.
  const label=new T.Sprite(new T.SpriteMaterial({
    map,sizeAttenuation:false,transparent:true,depthWrite:false,toneMapped:false
  }));
  label.position.y=2.02;
  label.center.set(.5,0);
  return label;
}

function overlaps(pos,point){
  return point&&point.y>pos.y-.15&&point.y<pos.y+1.95&&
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
  const distance=Math.hypot(pos.x-target.x,pos.z-target.z)*blend;
  pos.lerp(target,blend);
  const turn=yaw-root.rotation.y;
  root.rotation.y+=Math.atan2(Math.sin(turn),Math.cos(turn))*blend;
  // Estimate the gait from ground travel, smoothing the gap between packets.
  if(dt>0)peer.speed=T.MathUtils.damp(peer.speed,distance/dt,10,dt);
  peer.running=peer.speed>(peer.running?4.5:6);
  peer.phase=(peer.phase+distance/(peer.running?runStride:walkStride))%1;
}

export function guestAvatars(scene,camera,localPosition){
  const guests=new Map(),labels=[];
  const view=new T.Frustum(),clip=new T.Matrix4(),bounds=new T.Sphere();
  bounds.radius=1.7;
  let template;

  function update(id,pose,offset=0){
    if(!guests.has(id))guests.set(id,null);
    if(!pose)return;
    let peer=guests.get(id);
    if(!peer){
      template??=createAvatar();
      const root=new T.Group(),avatar=template.instance(),label=guestLabel(id);
      root.add(avatar.rig,label);
      root.position.fromArray(pose,offset);
      root.rotation.y=pose[offset+3];
      peer={root,avatar,label,target:new T.Vector3(),screen:new T.Vector3(),
        phase:0,speed:0,running:false,elapsed:0};
      scene.add(root);
      guests.set(id,peer);
    }
    peer.target.fromArray(pose,offset);
    peer.yaw=pose[offset+3];
  }

  function remove(id){
    const peer=guests.get(id);
    if(peer){
      scene.remove(peer.root);
      peer.label.material.map.dispose();
      peer.label.material.dispose();
    }
    guests.delete(id);
    if(!guests.size&&template){
      template.dispose();
      template=null;
    }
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
    const width=height*4/camera.aspect;
    for(const other of labels){
      if(Math.abs(other.x-screen.x)<width&&Math.abs(other.y-screen.y)<height)return false;
    }
    labels.push(screen);
    const size=height/camera.projectionMatrix.elements[5];
    label.scale.set(size*4,size,1);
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
    for(const peer of guests.values()){
      if(!peer)continue;
      advance(peer,dt,blend);
      const {avatar,root,label}=peer,pos=root.position;
      peer.elapsed=Math.min(.25,peer.elapsed+dt);
      bounds.center.copy(pos);
      bounds.center.y+=1;
      root.visible=!camera||view.intersectsSphere(bounds);
      if(!root.visible)continue;
      label.visible=showLabel(peer,height);
      avatar.rig.visible=!overlaps(pos,localPosition)&&!overlaps(pos,camera?.position);
      if(!avatar.rig.visible)continue;
      avatar.pose(peer.elapsed,peer.phase,peer.speed<.02?0:Math.min(1,peer.speed/3.45),peer.running);
      peer.elapsed=0;
    }
  }

  function clear(){
    labels.length=0;
    for(const id of guests.keys())remove(id);
  }
  return {update,remove,tick,clear,get size(){return guests.size}};
}
