import {displayName} from './online-name.js';

// Share the campus socket. Matches register only while playing and can never
// take a participant ID or a final score from the controls.
export function createOnlineGames(){
  const listeners=new Map(),styles=new Map();
  let id=null,transmit,visibility,lookup,epoch=0,bestDelay=Infinity;
  function dispatch(channel,data){
    for(const fn of listeners.get(channel)??[])fn(data);
  }
  function disconnect(){
    if(!id)return;
    id=null;
    transmit=visibility=lookup=undefined;
    styles.clear();
    for(const channel of [...listeners.keys()])dispatch(channel,null);
  }
  return {
    get id(){return id},
    padelEnabled:false,
    // Only active sessions have display names. Stored results keep their guest tags.
    label:peer=>lookup?.(peer)??displayName(peer),
    connect(guest,send,hide,serverTime,labelFor){
      disconnect();
      id=guest;
      transmit=send;
      visibility=hide;
      lookup=labelFor;
      epoch=serverTime-performance.now();
      bestDelay=Infinity;
    },
    disconnect,dispatch,
    // Keep countdowns independent of each player's wall clock. Use half of
    // the best observed round trip, avoiding jumps from a congested frame.
    clock(stamp,time){
      const now=performance.now(),delay=now-stamp;
      if(!Number.isFinite(time)||!Number.isFinite(delay)||delay<0||delay>bestDelay)return;
      bestDelay=delay;
      epoch=time+delay/2-now;
    },
    now:()=>epoch+performance.now(),
    send(channel,data){
      return !!transmit?.({type:'play',game:channel,data});
    },
    on(channel,fn){
      if(!listeners.has(channel))listeners.set(channel,new Set());
      const set=listeners.get(channel);
      set.add(fn);
      return ()=>set.delete(fn);
    },
    hide:(peer,value)=>visibility?.(peer,value),
    setStyle(peer,style){
      if(style)styles.set(peer,style);
      else styles.delete(peer);
    },
    style:peer=>styles.get(peer)
  };
}

export const onlineGames=createOnlineGames();

// The key is saved on the device and sent only to the campus Worker. Public
// records show the guest name used in the game, never this random secret.
const keyName='liverpool-simulator.online.player.v1';
export function playerKey(){
  let value;
  try{value=localStorage.getItem(keyName)}catch{}
  if(typeof value==='string'&&/^[a-f0-9]{32}$/.test(value))return value;
  value=crypto.randomUUID().replaceAll('-','');
  try{localStorage.setItem(keyName,value)}catch{}
  return value;
}
