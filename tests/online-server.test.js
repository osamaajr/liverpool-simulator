import assert from 'node:assert/strict';
import test from 'node:test';
import {canJoin, expired, newGuest, receive} from '../multiplayer/server-protocol.js';
import {encodeLook} from '../src/online-look.js';
import {samePose, samplePose, validPose} from '../src/online-motion.js';

const site = 'https://liverpool-simulator.vercel.app';
const worker = 'https://campus.example';
const local = 'http://127.0.0.1:8791';
const now = 1000000;

test('only the configured secure game or same-origin local dev can upgrade', () => {
  const request = (host, origin, path = '/campus', method = 'GET') =>
    new Request(host + path, {method, headers:{Origin:origin, Upgrade:'WebSocket'}});
  assert.ok(canJoin(request(worker, site), site));
  assert.ok(canJoin(request(local, local), site));
  assert.ok(canJoin(request(worker, site, '/campus?name=Alex+Smith'), site));
  assert.ok(!canJoin(request(worker, site), undefined));
  for (const req of [
    request(worker, local), request(local, site), request(worker, site + '.example'),
    request(worker, 'null'), request(worker, site, '/campus?world=other'),
    request(worker, site, '/campus?name=Sam&name=Guest'), request(worker, site, '/campus?name=X&id=1'),
    request(worker, site, '/campus/other'), request(worker, site, '/campus', 'POST'),
    request('http://campus.example', site), request('http://127.0.0.1:8792', local),
    new Request(worker + '/campus', {headers:{Origin:site}}),
    new Request(worker + '/campus', {headers:{Upgrade:'websocket'}})
  ]) assert.ok(!canJoin(req, site));
});

test('names are normalized, unique while connected and never accepted as chat identity', () => {
  assert.equal(newGuest([], now, '   ').name, undefined);
  const player = newGuest([], now, '  OＳama   7  ');
  assert.equal(player.name, 'OSama 7');
  assert.equal(newGuest([player], now, 'osama 7').error, 4005);
  assert.equal(newGuest([], now, 'osama 7').name, 'osama 7');
  for (const name of ['Zoë', 'ليلى', '李雷', 'O’Neill', 'J_2-B', 'a'.repeat(16)]) {
    assert.equal(newGuest([player], now, name).name, name);
  }
  for (const name of ['a'.repeat(17), 'Guest AB23', 'Guest1234', 'System', 'You', '<b>', 'X\u202eZ', 'a\u034fb', {}]) {
    assert.equal(newGuest([], now, name).error, 4004);
  }
  const data = JSON.stringify({type:'chat', id:'ffffffff', name:'Someone', text:'hello'});
  assert.deepEqual(receive(player, data, now).broadcast, {type:'chat', id:player.id, text:'hello'});
});

test('the server assigns guests unique short names', () => {
  const peers = [];
  for (let i = 0; i < 20; i++) peers.push(newGuest(peers, now));
  for (const {id} of peers) assert.match(id, /^[a-f0-9]{8}$/);
  assert.equal(new Set(peers.map(({id}) => id.slice(0, 4))).size, 20);
});

test('pose validation rejects malformed coordinates, extra fields and client-supplied IDs', () => {
  for (const pose of [[Infinity,0,0,0],[10000,0,0,0],['1',0,0,0],[1,2,3,4],
    [0,0,0,{}],[0,0,0,0,0],[0,0,.001,0],['12345678',1,2,3,0],null]) {
    assert.ok(!validPose(pose));
    assert.ok(receive(newGuest([], now), JSON.stringify(pose), now).close);
  }
  assert.ok(!validPose(['peer', 1, 2, 3, -4], 1));
});

test('the server stamps poses, skips duplicates and lets a throttled stop retry', () => {
  const guest = newGuest([], now);
  const pose = samplePose({pos:{x:1.123,y:3,z:4}, state:{yaw:Math.PI*4+.1}});
  assert.deepEqual(pose, [1.12,3,4,.1]);
  const sent = receive(guest, JSON.stringify(pose), now);
  assert.deepEqual(sent, {broadcast:[guest.id, ...pose]});
  assert.ok(validPose(sent.broadcast, 1));
  assert.deepEqual(receive(guest, JSON.stringify(pose), now+10), {});
  const stop = [2,3,4,.1];
  assert.equal(receive(guest, JSON.stringify(stop), now+20).reply.type, 'retry');
  assert.ok(samePose(guest.pose, pose));
  assert.deepEqual(receive(guest, JSON.stringify(stop), now+100), {broadcast:[guest.id, ...stop]});
  assert.ok(samePose(guest.pose, stop));
});

test('campus chat strips control characters, ignores spoofed IDs and stores no text', () => {
  const guest = newGuest([], now);
  const message = JSON.stringify({type:'chat', id:'spoof', text:'  Hello\n <campus>\u202e !  '});
  assert.deepEqual(receive(guest, message, now), {
    broadcast:{type:'chat', id:guest.id, text:'Hello <campus> !'}, echo:true
  });
  assert.ok(!JSON.stringify(guest).includes('Hello'));
  const fast = receive(guest, message, now+999);
  assert.equal(fast.reply.type, 'notice');
  assert.ok(!fast.broadcast);
  assert.ok(receive(guest, message, now+1000).broadcast);
});

test('empty, overlong and link-bearing messages stay private', () => {
  const guest = newGuest([], now);
  for (const text of ['  \t\u200b', 'x'.repeat(161), 'https://example', 'www.test',
    'join me on example.com', 'EXAMPLE．COM', 'example.\u202eorg', '127.0.0.1:8000']) {
    const result = receive(guest, JSON.stringify({type:'chat', text}), now);
    assert.equal(result.reply.type, 'notice');
    assert.ok(!result.broadcast);
  }
  assert.ok(receive(guest, JSON.stringify({type:'chat', text:'x'.repeat(160)}), now).broadcast);
});

test('reject binary, malformed and oversized frames and count even duplicate pose floods', () => {
  for (const data of [new ArrayBuffer(10), '{', ' '.repeat(513), '{"type":"join"}']) {
    assert.ok(receive(newGuest([], now), data, now).close);
  }
  const guest = newGuest([], now);
  for (let i = 0; i < 32; i++) assert.ok(!receive(guest, '[0,0,0,0]', now).close);
  assert.ok(receive(guest, '[0,0,0,0]', now).close);
  assert.ok(!receive(guest, '[0,0,0,0]', now+1000).close);
});

test('stale seats expire only when both activity and heartbeat have stopped', () => {
  const guest = newGuest([], now);
  assert.ok(!expired(guest, null, now+120000));
  assert.ok(expired(guest, null, now+151000));
  assert.ok(!expired(guest, new Date(now+90000), now+151000));
  receive(guest, '[1,2,3,0]', now+90000);
  assert.ok(!expired(guest, null, now+151000));
});

test('only validated look data and the server identity reach other guests', () => {
  const guest = newGuest([], now);
  const look = encodeLook('female');
  const message = JSON.stringify({type:'look', look, id:'spoof', text:'private'});
  assert.deepEqual(receive(guest, message, now), {broadcast:{type:'look', id:guest.id, look}});
  assert.deepEqual(guest.look, look);
  assert.ok(!JSON.stringify(guest).includes('private'));
  for (const bad of [null, {}, [], [1], [...look, 0], look.with(4, 'private')]) {
    assert.ok(receive(guest, JSON.stringify({type:'look', look:bad}), now+3000).close);
    assert.deepEqual(guest.look, look);
  }
});

test('outfit changes are throttled independently of chat and motion', () => {
  const guest = newGuest([], now);
  const initial = encodeLook('male'), update = encodeLook('female');
  const send = (look, ms) => receive(guest, JSON.stringify({type:'look', look}), now+ms);
  assert.ok(send(initial, 0).broadcast);
  assert.deepEqual(send(initial, 500), {});
  assert.ok(receive(guest, '[1,2,3,0]', now+1500).broadcast);
  assert.ok(receive(guest, '{"type":"chat","text":"Hi"}', now+1500).broadcast);
  assert.deepEqual(send(update, 2999), {reply:{type:'retry-look'}});
  assert.deepEqual(guest.look, initial);
  assert.ok(send(update, 3000).broadcast);
  assert.deepEqual(guest.look, update);
  assert.deepEqual(send(update, 6000), {});
  assert.ok(send(initial, 6000).broadcast);
});
