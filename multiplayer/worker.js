import {DurableObject} from 'cloudflare:workers';
import {options} from '../src/appearance.js';
import {canJoin, expired, expiresAt, newGuest, receive} from './server-protocol.js';
import {admin,historyEnabled} from './admin.js';
import dashboard from './admin.html';
import {createHistory,checkpointMs} from './history.js';
import {competitions} from './competitions.js';
import {profileId} from './leaderboards.js';
import {spectatorRelay} from './spectator-relay.js';
import {sharedFleet} from './fleet.js';

const capacity = 20;

export default {
  fetch(request, env) {
    const path=new URL(request.url).pathname;
    if(path==='/admin'||path.startsWith('/admin/'))return admin(request,env,dashboard);
    if (request.method === 'GET' && path === '/health') {
      return new Response('ok', {headers:{'Cache-Control':'no-store'}});
    }
    if (!canJoin(request, env.GAME_ORIGIN)) return new Response('Forbidden', {status:403});
    return env.CAMPUS.getByName('campus').fetch(request);
  }
};

export class Campus extends DurableObject {
  #nextSweep = 0;
  #players = new Map();
  #states = new Map();
  #fleet;
  #games;
  #spectators;
  #history;

  constructor(ctx, env) {
    super(ctx, env);
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
    // Rehydrate once per wake, then route movement without walking all socket
    // attachments or asking the runtime to rebuild a list for every frame.
    for(const socket of ctx.getWebSockets()){
      const state=socket.deserializeAttachment();
      if(state)this.#track(socket,state);
    }
    this.#fleet=sharedFleet({
      players:this.#players,
      sql:ctx.storage.sql,
      save:state=>this.#players.get(state.id)?.socket.serializeAttachment(state),
      broadcast:packet=>this.#broadcast(null,packet)
    });
    this.#spectators=spectatorRelay(this.#players,(id,data)=>{
      const socket=this.#players.get(id)?.socket;
      if(socket?.readyState===WebSocket.OPEN)socket.send(data);
    });
    this.#games=competitions({
      profile:id=>this.#players.get(id)?.state.profile,
      sql:ctx.storage.sql,
      send:(id,game,data)=>{
        const socket=this.#players.get(id)?.socket;
        if(socket?.readyState===WebSocket.OPEN)socket.send(JSON.stringify({type:'play',game,data}));
      }
    });
  }

  #track(socket,state){
    this.#states.set(socket,state);
    this.#players.set(state.id,{socket,state});
  }

  #records(){
    return this.#history??=createHistory(this.ctx.storage,this.#states);
  }

  // This RPC is only called by the authenticated Worker route. Reading the
  // dashboard never occupies a player slot or sends a join notification.
  historyReport(options){
    const now=Date.now();
    this.#sweep(now);
    return this.#records().report(now,options);
  }

  alarm(){
    const now=Date.now();
    this.#sweep(now);
    if(this.#records().checkpoint(now))return this.ctx.storage.setAlarm(now+checkpointMs);
  }

  // Clear abandoned slots on admission and during play, without a timer waking an idle campus.
  #sweep(now) {
    this.#nextSweep = now + 30000;
    for (const [socket,state] of this.#states) {
      if (socket.readyState !== WebSocket.OPEN || expired(state, this.ctx.getWebSocketAutoResponseTimestamp(socket), now)) {
        this.#leave(socket, 4003, 'Connection timed out');
      }
    }
  }

  fetch(request) {
    const now = Date.now();
    this.#sweep(now);
    // An expired driver may have dropped off a passenger earlier in the list.
    const peers = Array.from(this.#states.values(),this.#fleet.publicPeer);
    const [client, server] = Object.values(new WebSocketPair());
    const name = new URL(request.url).searchParams.get('name') ?? '';
    const guest = peers.length >= capacity ? {error:4001} : newGuest(peers, now, name);
    if (guest.error) {
      // Browsers hide HTTP upgrade errors. Send a code without admitting another guest.
      server.accept();
      server.close(guest.error, guest.error === 4001 ? 'Campus full' : 'Username unavailable');
    } else {
      this.ctx.acceptWebSocket(server);
      server.serializeAttachment(guest);
      this.#track(server,guest);
      server.send(JSON.stringify({type:'welcome',id:guest.id,name:guest.name,peers,version:2,fleet:1,motors:1,padel:1,spectate:1,time:now,hairCount:options.hair.length}));
      this.#fleet.snapshot(packet=>server.send(JSON.stringify(packet)));
      this.#broadcast(server, {type:'join', id:guest.id,name:guest.name});
    }
    return new Response(null, {status:101, webSocket:client});
  }

  #broadcast(sender, message) {
    if(this.#states.size===0||this.#states.size===1&&this.#states.has(sender))return;
    const data = JSON.stringify(message);
    for (const socket of this.#states.keys()) {
      if (socket !== sender && socket.readyState === WebSocket.OPEN) socket.send(data);
    }
  }

  webSocketMessage(socket, data) {
    const now = Date.now();
    if (now >= this.#nextSweep) this.#sweep(now);
    if (socket.readyState !== WebSocket.OPEN) return;
    const state = this.#states.get(socket);
    if(!state)return;
    const action = receive(state, data, now);
    if (action.close) return this.#leave(socket, 4002, action.close);
    if(action.sync){
      // Complete this once per connection, before a queue request can arrive.
      return this.ctx.blockConcurrencyWhile(async()=>{
        state.profile=await profileId(action.sync.key);
        if(socket.readyState!==WebSocket.OPEN)return;
        if(action.sync.history&&historyEnabled(this.env)){
          try{
            // Only clients that show the player notice request history.
            if(this.#records().join(state,now))await this.ctx.storage.setAlarm(now+checkpointMs);
          }catch{
            console.warn('Online history unavailable during join');
          }
        }
        socket.serializeAttachment(state);
        socket.send(JSON.stringify({type:'sync',stamp:action.sync.stamp,time:Date.now()}));
      });
    }
    if(action.drive){
      const denial=this.#fleet.drive(state,action.drive.ride,action.drive.park,action.drive.start);
      if(denial)action.reply=denial;
    }
    if(action.board)action.reply=this.#fleet.board(state,action.board.driver,now);
    if(state.frame&&(state.seat||state.ride?.[3])){
      state.frame=null;
      action.scene=true;
    }
    socket.serializeAttachment(state);
    if (action.reply) socket.send(JSON.stringify(action.reply));
    if(action.game)this.#games.message(state.id,action.game,action.data,now);
    if(Array.isArray(action.broadcast))this.#games.move(state.id,state.pose,now);
    if (action.broadcast) this.#broadcast(action.echo ? null : socket, action.broadcast);
    if(action.scene)this.#spectators.publish(state);
    if(action.board||action.drive||Array.isArray(action.broadcast))this.#spectators.move(state);
  }

  #leave(socket, code = 1000, reason = '') {
    const state = this.#states.get(socket);
    if (!state) return;
    // A server-initiated close can be followed by a close event for the same socket.
    this.#states.delete(socket);
    if(state.counted){
      try{
        const deadline=expiresAt(state,this.ctx.getWebSocketAutoResponseTimestamp(socket));
        this.#records().leave(state,Math.min(Date.now(),deadline));
      }catch{
        console.warn('Online history unavailable during departure');
      }
    }
    this.#fleet.leave(state);
    this.#players.delete(state.id);
    socket.serializeAttachment(null);
    this.#spectators.remove(state.id);
    this.#games.leave(state.id,Date.now());
    socket.close(code, reason);
    this.#broadcast(socket, {type:'leave', id:state.id});
  }

  webSocketClose(socket) {
    this.#leave(socket);
  }

  webSocketError(socket) {
    this.#leave(socket);
  }
}
