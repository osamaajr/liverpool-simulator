import {sceneType} from '../src/spectator-frame.js';

// The regular pose still reaches everybody. Only nearby viewers need a
// second stream of ball, exercise and athlete positions. Keep the last
// sample on the socket so a spectator can walk up to a stationary match.
const reach=110;

export function spectatorRelay(players,send){
  const streams=new Map();
  function position(viewer){
    return viewer.seat?players.get(viewer.seat[0])?.state.pose:viewer.pose;
  }
  function watching(actor,viewer){
    if(!viewer.spectate||viewer===actor)return false;
    // Seat poses only change on transitions, even across campus.
    if(actor.frame[0]===sceneType.seat)return true;
    const from=actor.pose,to=position(viewer);
    if(!from||!to)return false;
    const dx=to[0]-from[0],dz=to[2]-from[2];
    return dx*dx+dz*dz<=reach*reach;
  }
  function refresh(stream,viewer,changed=false){
    const {actor,audience,packet}=stream;
    const visible=watching(actor,viewer);
    if(visible===audience.has(viewer.id)&&!(visible&&changed))return;
    if(visible){
      audience.add(viewer.id);
      send(viewer.id,packet);
    }else{
      audience.delete(viewer.id);
      send(viewer.id,stream.clear);
    }
  }
  function publish(actor,restore=false){
    let stream=streams.get(actor.id);
    if(!actor.frame){
      if(stream){
        for(const id of stream.audience)send(id,stream.clear);
        streams.delete(actor.id);
      }
      return;
    }
    if(!stream){
      stream={actor,audience:new Set(),clear:JSON.stringify({type:'frame',id:actor.id,frame:null})};
      streams.set(actor.id,stream);
    }
    stream.packet=JSON.stringify({type:'frame',id:actor.id,frame:actor.frame});
    for(const {state} of players.values()){
      if(!restore)refresh(stream,state,true);
      else if(watching(actor,state))stream.audience.add(state.id);
    }
  }
  // A viewer may move without sending a pose, by riding along with
  // another player. Evaluate those passengers from the driver's point.
  function move(state){
    if(!streams.size)return;
    for(const stream of streams.values()){
      if(stream.actor===state){
        for(const {state:viewer} of players.values())refresh(stream,viewer);
      }else{
        refresh(stream,state);
        if(state.ride?.[3]){
          for(const {state:viewer} of players.values()){
            if(viewer.seat?.[0]===state.id)refresh(stream,viewer);
          }
        }
      }
    }
  }
  function remove(id){
    streams.delete(id);
    for(const stream of streams.values())stream.audience.delete(id);
  }
  for(const {state} of players.values())if(state.frame)publish(state,true);
  return {publish,move,remove};
}
