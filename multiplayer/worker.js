import {DurableObject} from 'cloudflare:workers';
import {options} from '../src/appearance.js';
import {canJoin, expired, newGuest, receive} from './server-protocol.js';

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

  constructor(ctx, env) {
    super(ctx, env);
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
  }

  // Clear abandoned slots on admission and during play, without a timer waking an idle campus.
  #roster(now) {
    this.#nextSweep = now + 30000;
    const peers = [];
    for (const socket of this.ctx.getWebSockets()) {
      if (socket.readyState !== WebSocket.OPEN) continue;
      const state = socket.deserializeAttachment();
      if (expired(state, this.ctx.getWebSocketAutoResponseTimestamp(socket), now)) {
        this.#leave(socket, 4003, 'Connection timed out');
      } else {
        peers.push({id:state.id, pose:state.pose, look:state.look});
      }
    }
    return peers;
  }

  fetch() {
    const now = Date.now();
    const peers = this.#roster(now);
    const [client, server] = Object.values(new WebSocketPair());
    if (peers.length >= capacity) {
      // Browsers hide HTTP upgrade errors. Send a code without admitting another guest.
      server.accept();
      server.close(4001, 'Campus full');
    } else {
      const guest = newGuest(peers, now);
      this.ctx.acceptWebSocket(server);
      server.serializeAttachment(guest);
      server.send(JSON.stringify({type:'welcome', id:guest.id, peers, hairCount:options.hair.length}));
      this.#broadcast(server, {type:'join', id:guest.id});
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
    const action = receive(state, data, now);
    if (action.close) return this.#leave(socket, 4002, action.close);
    socket.serializeAttachment(state);
    if (action.reply) socket.send(JSON.stringify(action.reply));
    if (action.broadcast) this.#broadcast(action.echo ? null : socket, action.broadcast);
  }

  #leave(socket, code = 1000, reason = '') {
    const state = socket.deserializeAttachment();
    if (!state) return;
    // A server-initiated close can be followed by a close event for the same socket.
    socket.serializeAttachment(null);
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
