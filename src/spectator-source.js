import {sceneType,seats,exercises,strokes,solo,host,away,validFrame} from './spectator-frame.js';
import {runStride} from './gait.js';

const cm=n=>Math.round(n*100);
const milli=n=>Math.round(n*1000);
const angle=yaw=>milli(Math.atan2(Math.sin(yaw),Math.cos(yaw)));

function courtFrame(activity,match){
  const {players,ball,state:s}=match;
  if(s.phase==='waiting')return null;
  const kind=sceneType[activity.kind],table=kind===sceneType.tableTennis;
  // One owner for each shared ball and AI team. The second client supplies
  // only its own body, in its own local frame (the near end of its court).
  const role=!activity.opponent?solo:activity.side?away:host;
  const visible=table?s.phase!=='over'&&(s.phase!=='point'||s.elapsed<.29):!ball.out||s.elapsed<.25;
  const frame=[kind,role,s.phase==='ready'?s.server:-1,s.phase==='over'?s.winner??-1:-1,
    Number(visible),cm(ball.x),cm(ball.y),cm(ball.z)];
  for(let i=0;i<players.length;i++){
    if(role===away&&i||role===host&&i===(table?1:2))continue;
    const p=players[i];
    frame.push(cm(p.x),cm(p.z),cm(p.vx),cm(p.vz??0));
    let shot=s.windup?.index===i?s.windup:p.swing??p.stroke;
    if(kind===sceneType.volleyball&&!shot&&s.receiver===i&&(s.phase==='live'||s.phase==='toss')){
      const t=s.phase==='toss'?s.elapsed-.68:-s.remaining;
      if(t>=-.55)shot={type:s.action,t,x:ball.x,y:ball.y,z:ball.z};
    }
    if(shot)frame.push(strokes.indexOf(shot.kind??shot.type),milli(Math.max(-1,shot.time??shot.t)),
      cm(shot.x),cm(shot.y),cm(shot.z));
    else frame.push(0,0,0,0,0);
  }
  return frame;
}

function rivalFrame({cpu,kind,pace},pos,heightAt){
  if(pace.online||cpu.finish!==null)return null;
  const {x,z,yaw}=cpu.pose;
  if(Math.hypot(x-pos.x,z-pos.z)>85)return null;
  return [kind==='sprint'?sceneType.sprint:sceneType.race,cm(x-pos.x),cm(heightAt(x,z)-pos.y),
    cm(z-pos.z),angle(yaw),cm(cpu.speed),milli((cpu.distance/runStride+.5)%1)];
}

function shotFrame({shot},pos){
  const {point,spin,yaw,burst,scored,body}=shot;
  const a=[sceneType.basketball,cm(point.x-pos.x),cm(point.y-pos.y),cm(point.z-pos.z),
    angle(spin),angle(yaw),burst<0?-1:milli(burst),Number(scored)];
  // The shot keeps travelling after the player is free to walk away. Only
  // copy the active follow-through, then hand control back to ordinary gait.
  if(body){
    a.push(milli(body.hips.position.y),milli(body.torso.rotation.x),milli(body.head.rotation.x));
    for(const {thigh,calf,shoe,arm,forearm} of body.limbs)a.push(milli(thigh.rotation.x),
      milli(calf.rotation.x),milli(shoe.rotation.x),milli(arm.rotation.x),milli(arm.rotation.z),milli(forearm.rotation.x));
  }
  return a;
}

export function spectatorFrame(current,looseBall,race,pos,heightAt){
  let frame;
  if(race)frame=rivalFrame(race,pos,heightAt);
  else if(current?.kind==='basketball'||!current&&looseBall)frame=shotFrame(current??looseBall,pos);
  else if(current?.kind==='workout'){
    frame=[sceneType.workout,exercises.indexOf(current.station.id),milli(current.elapsed),milli(current.phase)];
  }else if(current?.match)frame=courtFrame(current,current.match);
  else if(current){
    const seat=seats.indexOf(current.kind);
    if(seat>=0)frame=[sceneType.seat,seat];
  }
  return frame&&validFrame(frame)?frame:null;
}
