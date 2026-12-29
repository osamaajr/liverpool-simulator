import test from 'node:test';
import assert from 'node:assert/strict';
import {displayName} from '../src/online-name.js';
import {createRacing} from '../multiplayer/racing.js';
import {tracks} from '../src/race-tracks.js';
import {gridPose,raceMatch} from '../src/race-match.js';
import {sprintMatch,straights} from '../src/sprint-match.js';
import {samplePose} from '../src/online-motion.js';
import {connectRace} from '../src/online-race.js';

const a='abcde012',b='baddcafe';
const pose=pos=>samplePose({pos:{...pos,y:0},state:pos});
function campus(){
  const scores=[],events=[];
  const server=createRacing({
    send:(id,data)=>events.push({id,...data}),
    record:(...args)=>scores.push(args)
  });
  const emit=(id,op,now,data={})=>server.message(id,{op,ticket:1,...data},now);
  const join=(id,track,now=0,ticket=1)=>emit(id,'join',now,{track:track.id,ticket});
  return {...server,join,emit,scores,events};
}

test('matchmaking pairs only distinct guests on the same course and echoes each ticket',()=>{
  const game=campus();
  game.join(a,tracks[0],0,5);
  game.join(a,tracks[0],10,5); // A retransmission must not pair with itself.
  game.join(b,tracks[1],20,8);
  game.join(a,tracks[1],50,9);
  assert.deepEqual(game.events.map(e=>e.op),['waiting','waiting','cancel']);
  game.join('cdef1234',tracks[0],200,11);
  const [left,right]=game.events.slice(-2);
  assert.deepEqual(left,{id:a,op:'start',ticket:5,rival:'cdef1234',start:3200,side:-1});
  assert.deepEqual(right,{id:'cdef1234',op:'start',ticket:11,rival:a,start:3200,side:1});
  game.emit(a,'leave',250,{ticket:4});
  assert.ok(game.busy(a));
  game.leave(a,300);
  assert.ok(!game.busy(a)&&!game.busy(right.id)&&game.busy(b));
  assert.equal(game.events.at(-1).reason,'Rival left');
  assert.deepEqual(game.scores,[]);
});

test('bad requests, stale seats, an idle opponent and a restarted Worker never award times',()=>{
  const game=campus();
  for(const payload of [null,{},[],{op:'join',track:'grove'},{op:'join',track:'grove',ticket:'1'}])
    game.message(a,payload,0);
  game.emit(a,'join',0,{track:'constructor'});
  assert.equal(game.busy(a),false);
  game.join(a,tracks[0],0,7);
  game.join(b,tracks[0],15000);
  assert.equal(game.busy(a),false);
  assert.equal(game.events.at(-1).op,'waiting');
  game.emit(a,'heartbeat',15100,{ticket:7});
  assert.equal(game.events.at(-1).reason,'Race expired');
  game.join(a,tracks[0],15200);
  game.emit(b,'finish',15300,{won:true,time:500});
  game.emit(b,'gate',15400,{passed:99});
  game.emit(b,'heartbeat',25000);
  game.emit(b,'heartbeat',28000);
  assert.ok(!game.busy(a)&&!game.busy(b));
  assert.deepEqual(game.scores,[]);
});

test('all four roads use ordered gates, server time and one score per finisher',()=>{
  for(const track of tracks){
    const game=campus();
    game.join(a,track);
    game.join(b,track);
    for(let ms=100;ms<220000&&game.scores.length<2;ms+=100){
      for(const [id,speed] of [[a,18],[b,16]]){
        game.move(id,pose(track.pose(ms*speed/1000)),3000+ms);
      }
    }
    assert.equal(game.scores.length,2,track.name);
    for(const [id,speed] of [[a,18],[b,16]]){
      const time=100*Math.ceil(10*track.length/speed);
      const result=game.events.find(e=>e.id===id&&e.op==='finish');
      assert.equal(result.won,id===a);
      assert.equal(result.time,time);
      assert.deepEqual(game.scores[id===a?0:1],['race:'+track.id,id,time]);
      assert.equal(game.events.filter(e=>e.id===id&&e.op==='gate').length,track.gates.length-1);
      assert.ok(!game.busy(id));
      game.move(id,pose(track.pose(track.length+2)),300000);
    }
    assert.equal(game.scores.length,2);
  }
});

test('a reset can only return to a confirmed gate, never skip ahead',()=>{
  const track=tracks[0],game=campus();
  game.join(a,track);
  game.join(b,track);
  const gate=track.gates[0].s;
  let elapsed=0;
  while(.02*elapsed<gate+4){
    elapsed+=100;
    game.move(a,pose(track.pose(.02*elapsed)),3000+elapsed);
  }
  game.emit(a,'reset',3100+elapsed,{passed:track.gates.length});
  assert.equal(game.events.at(-1).passed,1);
  game.move(a,pose(track.pose(track.length)),3200+elapsed);
  game.move(a,pose(gridPose(track,1,-1,3)),3300+elapsed);
  game.move(a,pose(track.pose(gate-2)),3400+elapsed);
  assert.ok(game.busy(a));
  game.move(a,pose(track.pose(track.gates[3].s)),3500+elapsed);
  assert.ok(!game.busy(a));
  assert.deepEqual(game.scores,[]);
});

test('an off-course shortcut locks gate progress until the server approves recovery',()=>{
  const game=campus(),track=tracks[0];
  game.join(a,track);
  game.join(b,track);
  for(let i=1;i<=30;i++)game.move(a,pose(track.pose(0,-i)),3000+100*i);
  assert.equal(game.events.at(-1).op,'miss');
  game.emit(a,'reset',6200);
  assert.equal(game.events.at(-1).op,'grid');
  assert.equal(game.events.at(-1).passed,0);
  assert.deepEqual(game.scores,[]);
});

test('heartbeats never keep an idle match alive indefinitely',()=>{
  const game=campus();
  game.join(a,tracks[1]);
  game.join(b,tracks[1]);
  for(let t=3000;t<=36000;t+=3000){
    game.emit(a,'heartbeat',t);
    game.emit(b,'heartbeat',t);
  }
  assert.ok(!game.busy(a)&&!game.busy(b));
  assert.deepEqual(game.scores,[]);
});

test('sprints check lane, real elapsed time, speed, progress and a rival who moved',()=>{
  const track=straights[0];
  for(const reason of ['wrong lane','jump','reverse','false time','no contest']){
    const game=campus();
    game.join(a,track);
    game.join(b,track);
    if(reason!=='no contest')game.move(b,pose(track.pose(.5,1)),3100);
    if(reason==='wrong lane')game.move(a,pose(track.pose(.5,1)),3100);
    if(reason==='jump')game.move(a,pose(track.pose(60,-1)),3100);
    if(reason==='reverse'){
      game.move(a,pose(track.pose(1,-1)),3100);
      game.move(a,pose(track.pose(.5,-1)),3200);
    }
    if(reason==='false time'||reason==='no contest'){
      const speed=reason==='false time'?11.2:10;
      for(let i=1;i<=100;i++)game.move(a,pose(track.pose(Math.min(100,i*speed/10),-1)),3000+i*100);
    }
    assert.ok(!game.busy(a)&&!game.busy(b),reason);
    assert.deepEqual(game.scores,[],reason);
  }
});

// Loop the regular client and server together. Only the ordinary rounded
// movement poses are delivered as players tap or drive.
function fixture(){
  const callbacks=new Map(),results=[],messages=[];
  const server=createRacing({
    send(id,data){messages.push([id,data]);callbacks.get(id)?.(data)},
    record(...args){results.push(args)}
  });
  let now=0;
  function enter(id,track){
    const games={
      id,now:()=>now,label:displayName,
      send(game,data){assert.equal(game,'race');server.message(id,data,now);return true},
      on(game,fn){assert.equal(game,'race');callbacks.set(id,fn);return ()=>callbacks.delete(id)}
    };
    const pace={online:true};
    const race=track.direction?sprintMatch(track,pace):raceMatch(track,pace);
    const pos={};
    function place(){Object.assign(pos,race.reset())}
    if(!track.direction)place();
    connectRace(race,games,track.direction?{}:{place});
    return {race,pos};
  }
  return {server,callbacks,results,messages,enter,setTime:t=>{now=t}};
}

test('both 100 m directions synchronize the countdown, taps, runner-up and cleanup',()=>{
  for(const track of straights){
    const {enter,server,setTime,callbacks,results}=fixture();
    const first=enter(a,track).race;
    first.tap();
    first.advance(.1);
    assert.equal(first.signal,'Waiting for a rival');
    const second=enter(b,track).race;
    assert.deepEqual([first.side,second.side],[-1,1]);
    for(let ms=10;ms<30000&&!second.result;ms+=10){
      setTime(ms);
      for(const [r,id,period] of [[first,a,130],[second,b,240]]){
        if(ms%period===0)r.tap();
        r.advance(.01);
        if(ms<=3000)assert.equal(r.distance,0);
        if(ms%100===0)server.move(id,pose(track.pose(r.distance,r.side)),ms);
      }
    }
    assert.equal(first.result?.won,true);
    assert.equal(second.result?.won,false);
    assert.equal(second.result.cpu,first.result.time);
    assert.equal(first.pace.name,'Guest BADD');
    assert.equal(callbacks.size,0);
    assert.deepEqual(results.map(([name,id])=>[name,id]),[['race:'+track.id,a],['race:'+track.id,b]]);
  }
});

test('a road race has no CPU and only server confirmations advance checkpoints',()=>{
  const {enter,callbacks,server,setTime,results}=fixture();
  const track=tracks[0];
  const l=enter(a,track),r=enter(b,track);
  assert.deepEqual(l.pos,gridPose(track,0,-1));
  assert.deepEqual(r.pos,gridPose(track,0,1));
  for(let ms=20;ms<=84000&&!r.race.result;ms+=20){
    setTime(ms);
    for(const [{race,pos},id,speed] of [[l,a,19],[r,b,17]]){
      race.advance(.02,pos,pos,()=>Object.assign(pos,track.pose(speed*(ms-3000)/1000)));
      if(ms%100===0)server.move(id,pose(pos),ms);
      assert.equal(race.cpu.speed,0);
    }
  }
  assert.ok(l.race.result?.won);
  assert.equal(r.race.result?.won,false);
  assert.equal(results.length,2);
  assert.equal(callbacks.size,0);
});

test('disconnect, stale replies and leaving release client callbacks',()=>{
  const {enter,callbacks,server}=fixture();
  const old=enter(a,tracks[0]);
  old.race.stop();
  assert.ok(!server.busy(a));
  const current=enter(a,tracks[0]);
  callbacks.get(a)({op:'finish',ticket:1,time:1,won:true});
  assert.equal(current.race.result,null);
  callbacks.get(a)(null);
  current.race.advance(3);
  assert.ok(current.race.dismiss);
  assert.equal(callbacks.size,0);
});
