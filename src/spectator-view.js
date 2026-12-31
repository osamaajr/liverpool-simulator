import * as T from 'three';
import {sceneType,exercises,header,athleteSize} from './spectator-frame.js';
import {spectatorCourt} from './spectator-court.js';
import {basketballKit} from './basketball-effects.js';
import {runnerStyle} from './race-view.js';
import {vehicleShadow} from './vehicle-shadow.js';
import {workoutMotion} from './workout.js';

const flat=()=>0;
const {lerp}=T.MathUtils;
const court=kind=>kind===sceneType.tableTennis||kind===sceneType.padel||kind===sceneType.volleyball;

export function sameScene(a,b){
  if(!a||!b||a[0]!==b[0])return false;
  return !(a[0]===sceneType.workout||court(a[0]))||a[1]===b[1];
}

function phase(a,b,amount){
  return (lerp(a,b<a-500?b+1000:b,amount)+1000)%1000;
}

// Interpolate the visual samples only. Never predict a hit, or let a stalled
// tab continue a rally after the match has stopped or the guide has opened.
function blend(a,b,amount){
  if(court(b[0])){
    a[2]=b[2];a[3]=b[3];a[4]=b[4];
    for(let i=5;i<header;i++)a[i]=lerp(a[i],b[i],amount);
    for(let i=header;i<b.length;i+=athleteSize){
      for(let j=i;j<i+4;j++)a[j]=lerp(a[j],b[j],amount);
      const same=a[i+4]===b[i+4];
      a[i+4]=b[i+4];
      for(let j=i+5;j<i+athleteSize;j++)a[j]=same?lerp(a[j],b[j],amount):b[j];
    }
  }else if(b[0]===sceneType.workout){
    a[2]=b[2]<a[2]?b[2]:lerp(a[2],b[2],amount);
    a[3]=phase(a[3],b[3],amount);
  }else{
    for(let i=1;i<=3;i++)a[i]=lerp(a[i],b[i],amount);
    for(let i=4;i<=5;i++){
      const angle=i===4||b[0]===sceneType.basketball;
      const delta=(b[i]-a[i])/1000;
      a[i]+=1000*amount*(angle?Math.atan2(Math.sin(delta),Math.cos(delta)):delta);
    }
    if(b[0]===sceneType.basketball){
      a[6]=b[6];a[7]=b[7];
      if(a.length!==b.length)a.length=b.length;
      for(let i=8;i<a.length;i++)a[i]=lerp(a[i]??b[i],b[i],amount);
    }else a[6]=phase(a[6],b[6],amount);
  }
}

function exercise(peer,player){
  const station=player?.workoutAt?.(exercises[peer.frame[1]],peer.target);
  if(!station)return;
  const motion=workoutMotion(station,peer.avatar,true);
  return {
    pose(dt,a){
      motion.draw(dt,a[2]/1000,a[3]/1000);
    },
    dispose:motion.stop
  };
}

// These offsets are in world axes. Undo the guest's turn before attaching
// the basketball or a rival to the guest group.
function place(node,peer,a){
  const yaw=peer.root.rotation.y,c=Math.cos(yaw),s=Math.sin(yaw);
  node.position.set((c*a[1]-s*a[3])/100,a[2]/100,(s*a[1]+c*a[3])/100);
}

function basketball(peer){
  const kit=basketballKit();
  peer.root.add(kit.root);
  const {avatar}=peer;
  let sample;
  function gesture({hips,torso,head,limbs}){
    hips.position.y=sample[8]/1000;
    torso.rotation.x=sample[9]/1000;
    head.rotation.x=sample[10]/1000;
    let i=11;
    for(const {thigh,calf,shoe,arm,forearm} of limbs){
      thigh.rotation.x=sample[i++]/1000;
      calf.rotation.x=sample[i++]/1000;
      shoe.rotation.x=sample[i++]/1000;
      arm.rotation.set(sample[i++]/1000,0,sample[i++]/1000);
      forearm.rotation.x=sample[i++]/1000;
    }
  }
  return {
    pose(dt,a){
      sample=a;
      place(kit.root,peer,a);
      kit.root.rotation.y=-peer.root.rotation.y;
      kit.ball.visible=a[6]<0;
      kit.burst.visible=!kit.ball.visible;
      if(kit.ball.visible)kit.ball.rotation.set(a[4]/1000,a[5]/1000,.3);
      else kit.pop(kit.ball.position,!!a[7],a[6]/1000);
      avatar.pose(dt,peer.phase,Math.min(1,peer.speed/3.45),peer.running,0,
        a.length>8?gesture:null);
    },
    dispose(){
      kit.root.removeFromParent();
      const resources=new Set();
      kit.root.traverse(part=>{
        if(part.isInstancedMesh)part.dispose();
        if(part.isSprite)resources.add(part.material.map);
        else if(part.geometry)resources.add(part.geometry);
        if(part.material)resources.add(part.material);
      });
      for(const asset of resources)asset.dispose();
    }
  };
}

function rival(peer,player){
  const race=peer.frame[0]===sceneType.race;
  let runner,node,radius;
  const spokes=[];
  if(race){
    const cars=player?.rideLibrary?.raceCars?.();
    if(!cars)return;
    node=new T.Mesh(cars.rival.geometry,cars.paint);
    node.name='Guest CPU race car';
    node.receiveShadow=true;
    const {layout,spokes:rims}=cars.rival.detail;
    const {geometry,material}=vehicleShadow(T);
    const shadow=new T.Mesh(geometry,material);
    shadow.scale.set(layout.length,1,.91);
    shadow.position.y=.042;
    node.add(shadow);
    radius=layout.radius;
    if(rims)for(const side of [-1,1])for(const end of [-1,1]){
      const wheel=new T.Mesh(rims,cars.paint);
      wheel.position.set(end*layout.axle,radius,side*.929);
      spokes.push(wheel);
      node.add(wheel);
    }
    peer.root.add(node);
  }
  return {
    pose(dt,a,acquire){
      if(!race){
        peer.avatar.pose(dt,peer.phase,Math.min(1,peer.speed/3.45),peer.running);
        if(!runner){
          runner=acquire(runnerStyle);
          if(!runner)return;
          node=runner.avatar.rig;
          peer.root.add(node);
        }
        runner.avatar.pose(dt,a[6]/1000,Math.min(1,a[5]/345),a[5]>10);
      }
      place(node,peer,a);
      node.rotation.y=a[4]/1000-peer.root.rotation.y+(race?Math.PI/2:0);
      if(race){
        node.position.y+=.046;
        for(const wheel of spokes)wheel.rotation.z-=dt*a[5]/(radius*100);
      }
    },
    dispose(){
      node?.removeFromParent();
      runner?.release();
    }
  };
}

export function spectatorView(peer,player){
  const kind=peer.frame[0];
  const view=court(kind)?spectatorCourt(peer,player?.terrainShift??flat):
    kind===sceneType.basketball?basketball(peer):
    kind===sceneType.workout?exercise(peer,player):rival(peer,player);
  if(!view)return;
  let target=peer.frame,remaining=0;
  const values=target.slice();
  return {
    update(dt,acquire,distance){
      if(target!==peer.frame){
        target=peer.frame;
        remaining=.1;
      }
      if(remaining>0){
        blend(values,target,Math.min(1,dt/remaining));
        remaining=Math.max(0,remaining-dt);
      }
      view.pose(dt,values,acquire,distance);
    },
    dispose:view.dispose
  };
}
