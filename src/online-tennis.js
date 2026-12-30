import {onlineGames} from './online-games.js';
import {inputInterval,keepAlive} from './online-tennis-rules.js';
import {aimWithKeys,tableTennisMatch} from './table-tennis-match.js';

// The view always puts the local player at +z. Turn the coordinate system
// through 180 degrees for the second player, including the surveyed grade.
export function playerTable(table,side){
  if(!side)return table;
  return {...table,yaw:table.yaw+Math.PI,xy:(x,z)=>table.xy(-x,-z)};
}

const round=n=>Math.round(n*1000)/1000;

export function onlineTennis({side,opponent},send,play){
  const {state,players,ball,aim}=tableTennisMatch();
  const sign=side?-1:1;
  const local=i=>i===null?null:i^side;
  const point=([x,y,z])=>({x:sign*x,y,z:sign*z});
  state.server=side;
  state.opponent=onlineGames.label(opponent);
  let previous=-Infinity,stroke,destination,blend=0;

  function receive(packet){
    const {server,receiver,winner,phase,score,queued,elapsed,ownBounce,canHit,shots,reason}=packet;
    const incoming=receiver===side&&phase==='live';
    if(phase!==state.phase||shots!==state.shots)stroke=undefined;
    Object.assign(state,{server:local(server),receiver:local(receiver),winner:local(winner),
      phase,score:[score[side],score[1-side]],queued:incoming?queued:null,elapsed,ownBounce,
      canHit:incoming&&canHit,shots,reason,bounce:packet.bounce&&point(packet.bounce)});
    // Interpolate one short interval between snapshots. Never extrapolate
    // beyond a possible bat strike, bounce or change of direction.
    blend=phase==='ready'?0:inputInterval/1000;
    destination=point(packet.ball);
    ball.vx=sign*packet.ball[3];
    ball.vy=packet.ball[4];
    ball.vz=sign*packet.ball[5];
    for(let i=0;i<2;i++){
      const [x,vx,swing]=packet.players[local(i)],p=players[i];
      p.target=sign*x;
      p.vx=sign*vx;
      p.swing=swing&&{kind:swing[0],time:swing[1],...point(swing.slice(2))};
    }
    for(const [cue,x,z,pitch] of packet.sounds)play(cue,{x:sign*x,z:sign*z},pitch);
  }
  function hit(kind='drive'){
    if(!stroke&&((state.phase==='ready'&&state.server===0)||(state.canHit&&!state.queued)))stroke=kind;
  }
  function update(dt,keys,now=performance.now()){
    state.time+=dt;
    state.elapsed+=dt;
    if(destination){
      const alpha=blend>0?Math.min(1,dt/blend):1;
      blend-=dt;
      for(const key of ['x','y','z'])ball[key]+=(destination[key]-ball[key])*alpha;
      for(const p of players){
        p.x+=(p.target-p.x)*alpha;
        if(p.swing)p.swing.time+=dt;
      }
      if(alpha===1)destination=null;
    }
    if(state.phase==='over')return;
    aimWithKeys(aim,keys,dt);
    const idle=!stroke&&state.phase==='ready';
    if(now-previous<(idle?keepAlive:inputInterval))return;
    previous=now;
    send({op:'input',x:round(state.aimX),depth:round(state.depth),hit:stroke});
    stroke=undefined;
  }
  return {state,players,ball,aim,hit,update,receive};
}
