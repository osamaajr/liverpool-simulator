import {samplePose,samePose,validPose} from './online-motion.js';
import {encodeLook,decodeLook} from './online-look.js';
import {validRide,sampleRide,sameRide} from './online-ride.js';
import {playerKey} from './online-games.js';
import {options} from './appearance.js';
import {username,displayName,invalidName,takenName} from './online-name.js';

const validId=id=>typeof id==='string'&&/^[0-9a-f]{8}$/.test(id);
const full='Campus is full (20 players). Try again shortly.';
const unavailable='Couldn’t connect. Try again or play offline.';
const lost='Connection lost. Playing offline.';

// Only a deliberate click can open a connection. The offline file, previews
// and unrelated development servers never connect to the public campus.
export function onlineEndpoint(origin,config){
  if(origin==='http://127.0.0.1:8791')return 'ws://127.0.0.1:8791/campus';
  if(config?.origin===origin&&origin.startsWith('https://')&&
     /^wss:\/\/[a-z0-9-]+\.[a-z0-9-]+\.workers\.dev\/campus$/.test(config.endpoint)){
    return config.endpoint;
  }
}

function validRoster({id,peers}){
  if(!validId(id)||!Array.isArray(peers)||peers.length>=20)return false;
  const ids=new Set([id]);
  for(const peer of peers){
    if(!validId(peer?.id)||ids.has(peer.id)||(peer.pose!==undefined&&!validPose(peer.pose)))return false;
    ids.add(peer.id);
  }
  return true;
}

export function campusSession({endpoint,menus,player,peers,ui,avatar,games,connect=url=>new WebSocket(url)}){
  let socket,guest,deadline,heartbeat,previous,lastPong,nextMove;
  let lastStyle,nextLook,hairCount;
  let lastRide=null,nextRide=0;
  const others=new Map();
  function addPeer(id,name){
    const label=displayName(id,name);
    others.set(id,label);
    peers.add(id,label);
    return label;
  }
  const atTitle=()=>menus.screen==='title'&&!menus.guideOpen;
  function disconnect(reason){
    clearTimeout(deadline);
    clearInterval(heartbeat);
    if(socket){
      socket.onmessage=socket.onclose=socket.onerror=null;
      socket.close();
    }
    socket=guest=previous=lastStyle=null;
    lastRide=null;
    games?.disconnect();
    others.clear();
    peers.clear();
    if(reason)ui.disconnected(reason);
    else ui.reset();
  }
  function leave(){
    disconnect(guest&&menus.screen!=='title'?'Playing offline.':null);
  }
  function applyLook(id,look){
    const style=decodeLook(look);
    if(!style)return;
    games?.setStyle(id,style);
    peers.setLook(id,style);
  }
  function transmit(message){
    if(!guest||socket.readyState!==1||socket.bufferedAmount>=4096)return false;
    // Refine the initial clock sample if loading graphics delayed the first reply.
    if(message.game==='race'&&message.data.op==='join')message.stamp=performance.now();
    socket.send(JSON.stringify(message));
    return true;
  }
  function sendRide(now){
    if(!games?.id||now<nextRide)return;
    const ride=sampleRide(player);
    if(sameRide(ride,lastRide)||!transmit({type:'ride',ride}))return;
    lastRide=ride;
    nextRide=now+250;
  }
  // The picker replaces its style object on save. No serialization is
  // needed on ordinary movement frames, even for a custom outfit.
  function sendLook(now){
    const style=avatar?.style;
    if(!style||style===lastStyle||now<nextLook)return;
    // The hosted client and room server deploy independently. Older rooms
    // reject unknown hair indices, so only downgrade what the room receives.
    const shared=options.hair.indexOf(style.hair)>=hairCount?{...style,hair:'Waves'}:style;
    socket.send(JSON.stringify({type:'look',look:encodeLook(shared)}));
    lastStyle=style;
    nextLook=now+4000;
  }
  function welcome(msg){
    if(!atTitle())return leave();
    if(msg?.type!=='welcome'||!validRoster(msg))return disconnect(unavailable);
    clearTimeout(deadline);
    guest=msg.id;
    hairCount=msg.hairCount??24;
    // Old cached builds and the original Worker can still share a campus.
    if(games&&msg.version===2&&Number.isFinite(msg.time)){
      const label=displayName(guest,msg.name);
      games.connect(guest,transmit,peers.hideGuest,msg.time,id=>id===guest?label:others.get(id));
      transmit({type:'sync',stamp:performance.now(),key:playerKey()});
    }
    // Only announce arrivals that happen after this snapshot.
    for(const {id,name,pose,look,ride} of msg.peers){
      addPeer(id,name);
      if(look)applyLook(id,look);
      if(ride&&validRide(ride))peers.setRide(id,ride);
      if(pose)peers.update(id,pose);
    }
    lastPong=Date.now();
    heartbeat=setInterval(()=>{
      if(Date.now()-lastPong>100000)return disconnect(lost);
      if(socket.readyState===1)socket.send('ping');
    },25000);
    nextMove=nextLook=nextRide=0;
    sendLook(performance.now());
    menus.play();
    ui.connected(guest,username(msg.name)||'');
    ui.count(others.size+1);
  }
  function receive({data}){
    if(data==='pong'){lastPong=Date.now();return}
    // Only the initial roster can contain up to 19 poses and outfits.
    if(typeof data!=='string'||data.length>(guest?3072:12288))return disconnect(guest?lost:unavailable);
    let msg;
    try{msg=JSON.parse(data)}catch{return disconnect(guest?lost:unavailable)}
    if(!guest)return welcome(msg);
    if(Array.isArray(msg)){
      if(others.has(msg[0])&&validPose(msg,1))peers.update(msg[0],msg,1);
      return;
    }
    if(!msg)return;
    const {id,text}=msg;
    switch(msg.type){
      case 'join':
        if(!validId(id)||id===guest||others.has(id)||others.size>=19)return;
        ui.presence(addPeer(id,msg.name),true);
        break;
      case 'leave':
        if(!others.has(id))return;
        ui.presence(others.get(id),false);
        others.delete(id);
        games?.setStyle(id,null);
        peers.remove(id);
        break;
      case 'sync':games?.clock(msg.stamp,msg.time);return;
      case 'play':
        if(games?.id&&msg.data&&typeof msg.data==='object')games.dispatch(msg.game,msg.data);
        return;
      case 'retry-ride':lastRide=undefined;return;
      case 'ride':
        if(others.has(id)&&validRide(msg.ride))peers.setRide(id,msg.ride);
        return;
      case 'retry': previous=null;return;
      case 'retry-look': lastStyle=null;return;
      case 'look':
        if(others.has(id))applyLook(id,msg.look);
        return;
      case 'notice':
        if(typeof text==='string')ui.notice(text);
        return;
      case 'chat':
        if((id===guest||others.has(id))&&typeof text==='string'&&text.length<=160)ui.message(id,text,others.get(id));
        return;
      default:return;
    }
    ui.count(others.size+1);
  }
  function join(requested=''){
    if(socket||!atTitle())return;
    const name=username(requested);
    if(name===null)return ui.nameError(invalidName);
    ui.connecting();
    const url=name?endpoint+'?'+new URLSearchParams({name}):endpoint;
    try{socket=connect(url)}catch{return disconnect(unavailable)}
    deadline=setTimeout(()=>disconnect(unavailable),12000);
    socket.onmessage=receive;
    socket.onerror=()=>disconnect(guest?lost:unavailable);
    socket.onclose=({code})=>{
      if(!guest&&(code===4004||code===4005)){
        disconnect();
        ui.nameError(code===4005?takenName:invalidName);
      }else disconnect(code===4001?full:guest?lost:unavailable);
    };
  }
  function send(text){
    if(guest&&socket.readyState===1)socket.send(JSON.stringify({type:'chat',text}));
  }
  function sync(){
    if(socket&&(guest?menus.screen==='title':!atTitle()))return leave();
    ui.sync();
  }
  function update(dt){
    if(!guest)return;
    peers.tick(dt);
    const now=performance.now();
    if(now<nextMove||socket.readyState!==1||socket.bufferedAmount>=4096)return;
    nextMove=now+100;
    sendLook(now);
    sendRide(now);
    const pose=samplePose(player);
    if(!validPose(pose)||samePose(pose,previous))return;
    socket.send(JSON.stringify(pose));
    previous=pose;
  }
  return {join,leave,send,sync,update};
}
