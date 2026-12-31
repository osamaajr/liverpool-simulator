import test from 'node:test';
import assert from 'node:assert/strict';
import {newGuest,receive} from '../multiplayer/server-protocol.js';
import {spectatorRelay} from '../multiplayer/spectator-relay.js';

const now=8000;
const seat=[1,0],chair=[1,3],workout=[2,1,1500,800];

test('spectator frames have a negotiated, bounded budget independent of normal game inputs',()=>{
  const state=newGuest([],now);
  const packet=(body,delta=0)=>receive(state,JSON.stringify(body),now+delta);
  const frame=(value,delta)=>packet({type:'frame',id:'feedface',frame:value},delta);
  packet({type:'sync',key:'01234567'.repeat(4),stamp:44,spectate:1});
  assert.equal(state.spectate,true);
  for(let i=0;i<10;++i){
    const ms=100*i;
    assert.ok(!packet([i,0,0,0],ms).close);
    assert.equal(packet({type:'play',game:'padel',data:{op:'input'}},ms).game,'padel');
    assert.equal(frame([2,1,i,0],ms).scene,true);
  }
  assert.deepEqual(frame(seat,920).reply,{type:'retry-frame'});
  assert.ok(frame(null,930).scene);
  assert.equal(state.frame,null);
  assert.deepEqual(frame(null,940),{});
  for(let i=0;i<2;i++)assert.deepEqual(frame(null,950),{});
  assert.ok(frame(null,960).close);
  assert.ok(frame(chair,1100).scene);
  assert.deepEqual(frame(chair,1200),{});
  for(const bad of [[1,8],[1,'1'],[2,1,-1,10],['<img>'],Array(91).fill(1)]){
    assert.ok(frame(bad,1300).close);
    assert.deepEqual(state.frame,chair);
  }
});

function room(){
  const players=new Map(),sent=[];
  function add(id,x,extra={}){
    const state={id,pose:[x,0,0,0],spectate:true,...extra};
    players.set(id,{state});
    return state;
  }
  const relay=()=>spectatorRelay(players,(id,json)=>sent.push([id,JSON.parse(json)]));
  return {players,add,relay,sent};
}

test('approaches, late joins, pauses, moving passengers and departures get one correct snapshot',()=>{
  const {players,add,relay,sent}=room();
  const athlete=add('actor',0);
  const near=add('near',20);
  add('legacy',20,{spectate:false});
  const driver=add('driver',300,{ride:['car',0,0,'car-0']});
  const rider=add('rider',10,{seat:['driver',1]});
  const stream=relay();
  athlete.frame=workout;
  stream.publish(athlete);
  assert.deepEqual(sent.splice(0),[['near',{type:'frame',id:'actor',frame:workout}]]);
  stream.move(near);
  stream.move(rider);
  assert.deepEqual(sent,[]);
  const late=add('late',5);
  stream.move(late);
  assert.deepEqual(sent.splice(0),[['late',{type:'frame',id:'actor',frame:workout}]]);
  driver.pose[0]=8;
  stream.move(driver);
  assert.deepEqual(sent.splice(0).map(([id])=>id),['driver','rider']);
  const awake=relay();
  awake.move(driver);
  assert.deepEqual(sent,[]);
  driver.pose[0]=300;
  awake.move(driver);
  assert.deepEqual(sent.splice(0).map(([id,{frame}])=>[id,frame]),[['driver',null],['rider',null]]);
  awake.remove(late.id);
  players.delete(late.id);
  athlete.frame=null;
  awake.publish(athlete);
  assert.deepEqual(sent.splice(0),[['near',{type:'frame',id:'actor',frame:null}]]);
  athlete.frame=seat;
  awake.publish(athlete);
  assert.deepEqual(sent.splice(0).map(([id])=>id),['near','driver','rider']);
  awake.remove(athlete.id);
  awake.move(near);
  assert.deepEqual(sent,[]);
});
