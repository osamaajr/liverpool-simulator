import * as T from 'three';
import {padelPlayer} from './padel-avatar.js';
import {ballRadius as padelRadius} from './padel-physics.js';
import {ballRadius as tableRadius} from './table-tennis-match.js';
import {uniforms,colours} from './padel-view.js';
import {rivalStyle} from './table-tennis-view.js';
import {beachKit,pose as volleyballPose,panels} from './volleyball-view.js';
import {court,sandHeight} from './landmarks/beach-plan.js';
import {sceneType,strokes,header,athleteSize,host,away} from './spectator-frame.js';

// Recreate the real court poses without starting a match, aiming markers,
// camera controls, a second simulation or another scoreboard.
export function spectatorCourt({root,avatar,frame},shift){
  const [kind,role]=frame;
  const beach=kind===sceneType.volleyball,table=kind===sceneType.tableTennis;
  const group=new T.Group();
  group.name='Guest court';
  root.add(group);
  const state={time:0},ball={};
  const match={state,ball};
  const actors=[];
  const styles=table?[rivalStyle]:beach?beachKit:uniforms;
  // In a multiplayer game the remote human is a real guest. Only the
  // first participant presents a ball and the two computer partners.
  const indices=role===away?[0]:table?(role===host?[0]:[0,1]):role===host?[0,1,3]:[0,1,2,3];
  const sphere=role===away?null:new T.Mesh(beach?panels():new T.SphereGeometry(table?tableRadius:padelRadius,18,12),
    new T.MeshBasicMaterial({color:beach?0xffffff:table?0xfff8c9:0xe7ff22,vertexColors:beach}));
  if(sphere){
    sphere.name='Guest ball';
    group.add(sphere);
  }
  function add(i,model){
    const a=model?.avatar??avatar;
    if(i)group.add(a.rig);
    const bat=beach?null:padelPlayer(a,table?0x193451:colours[role===away?2:i],table);
    const side=i<(table?1:2)?1:-1;
    actors.push({i,model,a,bat,p:{side},swing:{}});
  }
  add(0);
  function pose(dt,values,acquire,distance){
    // Reuse the existing guest avatar pool and its one-build-per-frame limit.
    while(actors.length<indices.length){
      const i=indices[actors.length];
      const model=acquire(styles[i-1]);
      if(!model)break;
      add(i,model);
    }
    state.time+=dt;
    state.server=values[2];
    state.winner=values[3];
    state.phase=state.winner>=0?'over':state.server>=0?'ready':'live';
    const x0=values[header]/100,z0=values[header+1]/100;
    const {x:X,z:Z}=root.position,c=Math.cos(root.rotation.y),s=Math.sin(root.rotation.y);
    const origin=shift(X,Z)+(beach?sandHeight(court.x+x0,court.z+z0):0);
    function grade(x,z){
      const u=x-x0,v=z-z0;
      return shift(X+c*u+s*v,Z-s*u+c*v)-origin;
    }
    const lift=table ? .76 : beach ? .085 : 0;
    ball.x=values[5]/100;
    ball.y=values[6]/100;
    ball.z=values[7]/100;
    const level=ball.y+lift+grade(ball.x,ball.z);
    if(sphere){
      sphere.visible=!!values[4];
      sphere.position.set(ball.x-x0,level,ball.z-z0);
      sphere.scale.setScalar(Math.max(1,Math.min(2.6,distance*(table ? .19 : beach ? .05 : .10))));
      if(beach)sphere.rotation.z+=dt*(state.server<0?12:1);
    }
    let offset=header;
    for(const {i,a,bat,p,swing} of actors){
      const {side}=p;
      p.x=values[offset]/100;
      p.z=values[offset+1]/100;
      p.vx=values[offset+2]/100;
      p.vz=values[offset+3]/100;
      const type=strokes[values[offset+4]];
      const t=values[offset+5]/1000;
      const x=values[offset+6]/100,y=values[offset+7]/100,z=values[offset+8]/100;
      offset+=athleteSize;
      const floor=i?grade(p.x,p.z)+(beach?sandHeight(court.x+p.x,court.z+p.z):0):0;
      if(i){
        a.rig.position.set(p.x-x0,floor,p.z-z0);
        a.rig.rotation.y=side===1?0:Math.PI;
      }
      if(beach){
        p.stroke=type?Object.assign(swing,{x,y,z,type,t}):null;
        volleyballPose(a,p,i,dt,match);
        continue;
      }
      if(type)Object.assign(swing,{kind:type,time:t,x:side*(x-p.x),z:side*(z-p.z),
        y:table?y+lift+grade(x,z)-floor:y});
      bat.pose({dt,time:state.time,serve:state.server===i,
        vx:side*p.vx,vz:side*p.vz,speed:Math.hypot(p.vx,p.vz),
        dx:side*(ball.x-p.x),dz:side*(ball.z-p.z),
        ball:table?{y:level-floor}:ball,swing:type?swing:null});
    }
  }
  function dispose(){
    for(const actor of actors){
      actor.bat?.dispose();
      actor.model?.release();
    }
    group.removeFromParent();
    sphere?.geometry.dispose();
    sphere?.material.dispose();
  }
  return {pose,dispose};
}
