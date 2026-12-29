import {DurableObject} from 'cloudflare:workers';
import {options} from '../src/appearance.js';
import {canJoin, expired, newGuest, receive} from './server-protocol.js';
import {competitions} from './competitions.js';
import {profileId} from './leaderboards.js';

const capacity = 20;

export default {
  fetch(request, env) {
    if (request.method === 'GET' && new URL(request.url).pathname === '/health') {
      return new Response('ok', {headers:{'Cache-Control':'no-store'}});
    }
    if (!canJoin(request, env.GAME_ORIGIN)) return new Response('Forbidden', {status:403});
    return env.CAMPUS.getByName('campus').fetch(request);
  }
};

export class Campus extends DurableObject {
  #nextSweep = 0;
  #players = new Map();
  #games;

  constructor(ctx, env) {
    super(ctx, env);
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
    // Hibernation retains open sockets but discards JS objects. Restore only
    // the routing table. Match clients handle interruptions as cancellations.
    for(const socket of ctx.getWebSockets()){
      const state=socket.deserializeAttachment();
      if(state)this.#players.set(state.id,{socket,profile:state.profile});
    }
    this.#games=competitions({
      profile:id=>this.#players.get(id)?.profile,
      sql:ctx.storage.sql,
      send:(id,game,data)=>{
        const socket=this.#players.get(id)?.socket;
        if(socket?.readyState===WebSocket.OPEN)socket.send(JSON.stringify({type:'play',game,data}));
      }
    });
  }

  // Clear abandoned slots on admission and during play, without a timer waking an idle campus.
  #roster(now) {
    this.#nextSweep = now + 30000;
    const peers = [];
    for (const socket of this.ctx.getWebSockets()) {
      if (socket.readyState !== WebSocket.OPEN) continue;
      const state = socket.deserializeAttachment();
      if(!state)continue;
      if (expired(state, this.ctx.getWebSocketAutoResponseTimestamp(socket), now)) {
        this.#leave(socket, 4003, 'Connection timed out');
      } else {
        peers.push({id:state.id, name:state.name, pose:state.pose, look:state.look,ride:state.ride??undefined});
      }
    }
    return peers;
  }

  fetch(request) {
    const now = Date.now();
    const peers = this.#roster(now);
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
      this.#players.set(guest.id,{socket:server});
      server.send(JSON.stringify({type:'welcome',id:guest.id,name:guest.name,peers,version:2,time:now,hairCount:options.hair.length}));
      this.#broadcast(server, {type:'join', id:guest.id, name:guest.name});
    }
    return new Response(null, {status:101, webSocket:client});
  }

  #broadcast(sender, message) {
    const data = JSON.stringify(message);
    for (const socket of this.ctx.getWebSockets()) {
      if (socket !== sender && socket.readyState === WebSocket.OPEN) socket.send(data);
    }
  }

  webSocketMessage(socket, data) {
    const now = Date.now();
    if (now >= this.#nextSweep) this.#roster(now);
    if (socket.readyState !== WebSocket.OPEN) return;
    const state = socket.deserializeAttachment();
    if(!state)return;
    const action = receive(state, data, now);
    if (action.close) return this.#leave(socket, 4002, action.close);
    if(action.sync){
      // Complete this once per connection, before a queue request can arrive.
      return this.ctx.blockConcurrencyWhile(async()=>{
        state.profile=await profileId(action.sync.key);
        if(socket.readyState!==WebSocket.OPEN)return;
        this.#players.get(state.id).profile=state.profile;
        socket.serializeAttachment(state);
        socket.send(JSON.stringify({type:'sync',stamp:action.sync.stamp,time:Date.now()}));
      });
    }
    socket.serializeAttachment(state);
    if (action.reply) socket.send(JSON.stringify(action.reply));
    if(action.game)this.#games.message(state.id,action.game,action.data,now);
    if(Array.isArray(action.broadcast))this.#games.move(state.id,state.pose,now);
    if (action.broadcast) this.#broadcast(action.echo ? null : socket, action.broadcast);
  }

  #leave(socket, code = 1000, reason = '') {
    const state = socket.deserializeAttachment();
    if (!state) return;
    // A server-initiated close can be followed by a close event for the same socket.
    socket.serializeAttachment(null);
    this.#players.delete(state.id);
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
