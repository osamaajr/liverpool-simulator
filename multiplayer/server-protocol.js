import {decodeLook} from '../src/online-look.js';
import {samePose, validPose} from '../src/online-motion.js';
import {sameRide,validRide} from '../src/online-ride.js';
import {validFrame} from '../src/spectator-frame.js';
import {steadyMotor,validMotor} from '../src/motor-events.js';
import {username} from '../src/online-name.js';

const loopback = 'http://127.0.0.1:8791';
const second = 1000;
const staleAfter = 150 * second;
const actions = new Set(['seat','fly','jump','workout','basketball','sprint','tableTennis','padel','volleyball',null]);

export function canJoin(request, gameOrigin) {
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.pathname !== '/campus' ||
      (url.search && (url.searchParams.size !== 1 || !url.searchParams.has('name'))) ||
      request.headers.get('Upgrade')?.toLowerCase() !== 'websocket') return false;
  const origin = request.headers.get('Origin');
  if (url.origin === loopback) return origin === loopback;
  return url.protocol === 'https:' && origin === gameOrigin && origin?.startsWith('https://');
}

export function newGuest(peers, now, requested = '') {
  const name = username(requested);
  if (name === null) return {error:4004};
  if (name && peers.some(peer => peer.name?.toUpperCase() === name.toUpperCase())) return {error:4005};
  // Reserve the short ID for guests and old clients, even for named users.
  let id;
  do {
    id = crypto.randomUUID().slice(0, 8);
  } while (peers.some(peer => peer.id.startsWith(id.slice(0, 4))));
  return {id, name:name || undefined, joined:now, lastMove:0, lastChat:0, windowStart:now, frames:0};
}

export function expired(state, lastPing, now) {
  return now>expiresAt(state,lastPing);
}

export function expiresAt(state,lastPing){
  return Math.max(state.joined,state.lastMove,state.lastChat,state.lastLook??0,state.lastPlay??0,
    state.lastRide??0,state.lastSeat??0,state.lastAction??0,state.lastFrame??0,Number(lastPing??0))+staleAfter;
}

function notice(text) {
  return {reply:{type:'notice', text}};
}

function chat(state, message, now) {
  if (now - state.lastChat < second) return notice('Wait one second between messages.');
  const text = message.replace(/\s+/gu, ' ').replace(/\p{C}/gu, '').trim();
  if (!text || text.length > 160) return notice('Write a message of up to 160 characters.');
  // Catch common links, including full-width punctuation and invisible separators.
  const link = /:\/\/|(?:www|localhost)[.:]|[\p{L}\d][-\p{L}\d]*[.。][\p{L}]{2}|(?:\d+\.){3}\d+/iu;
  if (link.test(text.normalize('NFKC'))) return notice('Links are disabled in campus chat.');
  state.lastChat = now;
  return {broadcast:{type:'chat', id:state.id, text}, echo:true};
}

function changeLook(state, look, now) {
  if (!decodeLook(look)) return {close:'Invalid look'};
  if (state.look) {
    if (state.look.every((n, i) => n === look[i])) return {};
    // A new outfit can require every peer to build fresh avatar geometry.
    if (now - state.lastLook < 3 * second) return {reply:{type:'retry-look'}};
  }
  state.look = look;
  state.lastLook = now;
  return {broadcast:{type:'look', id:state.id, look}};
}

// The attachment holds guest metadata, pose and encoded outfit. Never retain chat.
export function receive(state, data, now) {
  if (typeof data !== 'string' || data.length > 512) return {close:'Invalid frame'};
  // A typical moving client sends ten updates per second. Count even ignored frames.
  if (now - state.windowStart >= second) {
    state.frames = state.sceneFrames = state.motorFrames = 0;
    state.windowStart = now;
  }
  let message;
  try {
    message = JSON.parse(data);
  } catch {
    return {close:'Invalid frame'};
  }
  // A padel player can simultaneously send 10 poses, 10 inputs and
  // 10 spectator samples per second. Keep gameplay and chat independent
  // of the additional channel while still counting duplicate floods.
  if(message?.type==='frame'&&state.spectate){
    state.sceneFrames=(state.sceneFrames??0)+1;
    if(state.sceneFrames>15)return {close:'Too many samples'};
    const frame=message.frame;
    if(!validFrame(frame))return {close:'Invalid sample'};
    if(frame===null?!state.frame:samePose(frame,state.frame))return {};
    if(frame&&(state.seat||state.ride?.[3]))return {};
    if(frame&&now-state.lastFrame<60)return {reply:{type:'retry-frame'}};
    state.lastFrame=now;
    state.frame=frame;
    return {scene:true};
  }
  if (++state.frames > 32) return {close:'Too many messages'};
  if (message?.type === 'chat' && typeof message.text === 'string') {
    return chat(state, message.text, now);
  }
  if (message?.type === 'look') return changeLook(state, message.look, now);
  if (message?.type === 'action') {
    const {action}=message;
    if(!actions.has(action)||action===(state.action??null))return {};
    if(now-state.lastAction<80)return {reply:{type:'retry-action'}};
    state.action=action;
    state.lastAction=now;
    return {broadcast:{type:'action',id:state.id,action}};
  }
  if (message?.type === 'motor') {
    const {bits}=message;
    if(!state.ride||state.seat||['bike','scooter'].includes(state.ride[0])||
       !validMotor(bits)||bits===state.motor)return {};
    // Allow for jitter around 10 Hz. Never let a horn or backfire message
    // steer, move or claim a vehicle, or address another driver's socket.
    if((state.motorFrames??0)>=12)return {reply:{type:'retry-motor'}};
    state.motorFrames=(state.motorFrames??0)+1;
    state.motor=steadyMotor(bits);
    return {broadcast:{type:'motor',id:state.id,bits}};
  }
  if (message?.type === 'ride') {
    const {ride,park,start}=message;
    if(!validRide(ride)||(park!==undefined&&!validPose(park))||
       (start!==undefined&&(!ride?.[3]||!validPose(start))))return {close:'Invalid vehicle'};
    if(sameRide(state.ride??null,ride))return {};
    // Always let a driver park before leaving the scene. A subsequent claim,
    // including the next one after a very short drive, is still throttled.
    const switching=state.ride?.[3]&&state.ride[3]!==ride?.[3];
    if(now-state.lastRide<180){
      if(!switching)return {reply:{type:'retry-ride'}};
      return {drive:{ride:null,park},reply:ride?{type:'retry-ride'}:undefined};
    }
    state.lastRide=now;
    // Shared vehicles need a room-wide check before mutating the attachment.
    if(ride?.[3]||state.ride?.[3]||state.seat)return {drive:{ride,park,start}};
    if(!ride||state.ride?.[0]!==ride[0]||state.ride?.[1]!==ride[1])state.motor=undefined;
    state.ride=ride;
    return {broadcast:{type:'ride',id:state.id,ride}};
  }
  if (message?.type === 'seat') {
    const {driver}=message;
    if(driver!==null&&(typeof driver!=='string'||!/^[a-f0-9]{8}$/.test(driver)))return {close:'Invalid driver'};
    if(driver===(state.seat?.[0]??null))return {};
    if(driver&&now-state.lastSeat<250)return {reply:{type:'denied',action:'seat',reason:'Try again shortly.'}};
    state.lastSeat=now;
    return {board:{driver}};
  }
  if (message?.type === 'sync' && !state.syncing && !state.profile &&
      Number.isFinite(message.stamp) && typeof message.key==='string' && /^[a-f0-9]{32}$/.test(message.key)) {
    state.syncing=true;
    state.spectate=message.spectate===1;
    return {sync:{stamp:message.stamp,key:message.key,history:message.history===1}};
  }
  if (message?.type === 'play' && ['race','tennis','padel','boards'].includes(message.game) &&
      message.data && typeof message.data==='object' && !Array.isArray(message.data)) {
    if(message.game==='boards'){
      if(now-state.lastBoard<200)return {reply:{type:'play',game:'boards',data:{retry:true}}};
      state.lastBoard=now;
    }
    state.lastPlay=now;
    const action={game:message.game,data:message.data};
    if(message.game==='race'&&message.data.op==='join'&&Number.isFinite(message.stamp)){
      action.reply={type:'sync',stamp:message.stamp,time:now};
    }
    return action;
  }
  if (!validPose(message)) return {close:'Invalid frame'};
  // Seated players move with the driver. A stale position from a passenger
  // can neither move a vehicle nor advance a competition.
  if (state.seat || samePose(state.pose, message)) return {};
  // A network burst can include the final stop. Ask for a fresh pose on the next tick.
  if (now - state.lastMove < 50) return {reply:{type:'retry'}};
  if(state.ride?.[3]&&state.pose){
    // A stopped driver sends no poses. Cap the sample window so the first
    // acceleration after waiting at a stop isn't averaged over the wait.
    const dt=Math.min(200,now-state.lastMove)/second;
    const dx=message[0]-state.pose[0],dz=message[2]-state.pose[2];
    if(dx*dx+dz*dz>(2*dt)**2)state.lastDriving=now;
  }
  state.lastMove = now;
  state.pose = message;
  return {broadcast:[state.id, ...message]};
}
