import {samplePose,samePose,validPose} from './online-motion.js';
import {encodeLook,decodeLook} from './online-look.js';
import {options} from './appearance.js';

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

export function campusSession({endpoint,menus,player,peers,ui,avatar,connect=url=>new WebSocket(url)}){
  let socket,guest,deadline,heartbeat,previous,lastPong,nextMove;
  let lastStyle,nextLook,hairCount;
  const others=new Set();
  const atTitle=()=>menus.screen==='title'&&!menus.guideOpen;
  function disconnect(reason){
    clearTimeout(deadline);
    clearInterval(heartbeat);
    if(socket){
      socket.onmessage=socket.onclose=socket.onerror=null;
      socket.close();
    }
    socket=guest=previous=lastStyle=null;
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
    if(style)peers.setLook(id,style);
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
    for(const {id,pose,look} of msg.peers){
      others.add(id);
      peers.update(id);
      if(look)applyLook(id,look);
      if(pose)peers.update(id,pose);
    }
    lastPong=Date.now();
    heartbeat=setInterval(()=>{
      if(Date.now()-lastPong>100000)return disconnect(lost);
      if(socket.readyState===1)socket.send('ping');
    },25000);
    nextMove=nextLook=0;
    sendLook(performance.now());
    menus.play();
    ui.connected(guest);
    ui.count(others.size+1);
  }
  function receive({data}){
    if(data==='pong'){lastPong=Date.now();return}
    // Only the initial roster can contain up to 19 poses and outfits.
    if(typeof data!=='string'||data.length>(guest?1024:12288))return disconnect(guest?lost:unavailable);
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
        others.add(id);
        peers.update(id);
        break;
      case 'leave':
        if(!others.delete(id))return;
        peers.remove(id);
        break;
      case 'retry': previous=null;return;
      case 'retry-look': lastStyle=null;return;
      case 'look':
        if(others.has(id))applyLook(id,msg.look);
        return;
      case 'notice':
        if(typeof text==='string')ui.notice(text);
        return;
      case 'chat':
        if((id===guest||others.has(id))&&typeof text==='string'&&text.length<=160)ui.message(id,text);
        return;
      default:return;
    }
    ui.count(others.size+1);
  }
  function join(){
    if(socket||!atTitle())return;
    ui.connecting();
    try{socket=connect(endpoint)}catch{return disconnect(unavailable)}
    deadline=setTimeout(()=>disconnect(unavailable),12000);
    socket.onmessage=receive;
    socket.onerror=()=>disconnect(guest?lost:unavailable);
    socket.onclose=({code})=>disconnect(code===4001?full:guest?lost:unavailable);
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
    const pose=samplePose(player);
    if(!validPose(pose)||samePose(pose,previous))return;
    socket.send(JSON.stringify(pose));
    previous=pose;
  }
  return {join,leave,send,sync,update};
}
