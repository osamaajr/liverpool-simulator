import {decodeLook} from '../src/online-look.js';
import {samePose, validPose} from '../src/online-motion.js';
import {sameRide,validRide} from '../src/online-ride.js';
import {username} from '../src/online-name.js';

const loopback = 'http://127.0.0.1:8791';
const second = 1000;
const staleAfter = 150 * second;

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
  return now - Math.max(state.joined,state.lastMove,state.lastChat,state.lastLook??0,state.lastPlay??0,Number(lastPing)) > staleAfter;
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
    state.frames = 0;
    state.windowStart = now;
  }
  if (++state.frames > 32) return {close:'Too many messages'};
  let message;
  try {
    message = JSON.parse(data);
  } catch {
    return {close:'Invalid frame'};
  }
  if (message?.type === 'chat' && typeof message.text === 'string') {
    return chat(state, message.text, now);
  }
  if (message?.type === 'look') return changeLook(state, message.look, now);
  if (message?.type === 'ride') {
    if(!validRide(message.ride))return {close:'Invalid vehicle'};
    if(sameRide(state.ride??null,message.ride))return {};
    if(now-state.lastRide<180)return {reply:{type:'retry-ride'}};
    state.ride=message.ride;
    state.lastRide=now;
    return {broadcast:{type:'ride',id:state.id,ride:message.ride}};
  }
  if (message?.type === 'sync' && !state.syncing && !state.profile &&
      Number.isFinite(message.stamp) && typeof message.key==='string' && /^[a-f0-9]{32}$/.test(message.key)) {
    state.syncing=true;
    return {sync:{stamp:message.stamp,key:message.key}};
  }
  if (message?.type === 'play' && ['race','tennis','boards'].includes(message.game) &&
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
  if (samePose(state.pose, message)) return {};
  // A network burst can include the final stop. Ask for a fresh pose on the next tick.
  if (now - state.lastMove < 50) return {reply:{type:'retry'}};
  state.lastMove = now;
  state.pose = message;
  return {broadcast:[state.id, ...message]};
}
