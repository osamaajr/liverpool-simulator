import assert from 'node:assert/strict';
import test from 'node:test';
import {at,offset,station} from '../src/landmarks/chatham-plan.js';
import {track} from '../src/landmarks/chatham-track.js';
import {sprintAt,sprintMatch,sprintPaces,straights,topSpeed} from '../src/sprint-match.js';

test('Chatham Street starts on the painted lines and runs in opposite directions',()=>{
  const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-6);
  const here=(u,t,h=0)=>{
    const [x,z]=at(u,t);
    return sprintAt({x,z,y:h-3},-3);
  };
  assert.equal(here(0,0),straights[1]);
  assert.equal(here(-.2,114),straights[0]);
  for(const t of [track.start,track.start+track.length]){
    assert.equal(here(3,t),null);
    assert.equal(here(0,t,2.5),null);
  }
  assert.equal(here(0,50),null);
  for(const route of straights){
    const a=route.pose(0),b=route.pose(100);
    near(station(a.x,a.z),route===straights[0]?track.start+100:track.start);
    near(a.x-b.x,100*Math.sin(a.yaw));
    near(a.z-b.z,100*Math.cos(a.yaw));
    for(let i=0;i<=100;i++){
      const left=route.pose(i,-1),right=route.pose(i,1);
      near(Math.abs(offset(left.x,left.z)),track.lane/2);
      near(Math.hypot(left.x-right.x,left.z-right.z),track.lane);
      near(station(left.x,left.z),station(right.x,right.z));
    }
    assert.equal(sprintAt({...a,y:0}),route);
    assert.notEqual(sprintAt({...b,y:0}),route);
  }
});

test('taps before GO give no advantage, one push fades, and idle races end without a time',()=>{
  const r=sprintMatch();
  for(let i=0;i<180;i++){r.tap();r.advance(1/60)}
  assert.equal(r.time,0);
  r.advance(.6);
  assert.equal(r.distance,0);
  assert.ok(r.cpu.distance>0);
  r.tap();
  r.advance(.45);
  assert.ok(r.speed>1);
  r.advance(5);
  assert.equal(r.speed,0);
  assert.ok(r.distance<3);
  r.advance(20);
  assert.equal(r.result.time,null);
  assert.equal(r.result.won,false);
  assert.equal(r.cpu.distance,100);
  const t=r.time;
  r.tap();r.advance(1);
  assert.equal(r.time,t);
});

function run(pace,period,dt=.02){
  const r=sprintMatch(straights[0],pace);
  r.advance(3.2);
  for(let i=0;i<150&&!r.result;i++){
    r.tap();
    for(let t=0;t<period-1e-8;t+=dt)r.advance(Math.min(dt,period-t));
    assert.ok(r.speed<=topSpeed);
  }
  assert.equal(r.distance,100);
  return r.result;
}
test('cadence controls the sprint, all three rivals can win or lose',()=>{
  for(const pace of sprintPaces){
    const slow=run(pace,.5),fast=run(pace,.2);
    assert.ok(!slow.won&&slow.cpu<slow.time);
    assert.ok(fast.won&&fast.time<slow.time);
  }
  assert.equal(run(sprintPaces[1],.25).won,true);
  assert.equal(run(sprintPaces[2],.25).won,false);
});
test('the same rhythm at 20 and 120 fps finishes within one millisecond',()=>{
  const a=run(sprintPaces[2],.25,1/20),b=run(sprintPaces[2],.25,1/120);
  assert.ok(Math.abs(a.time-b.time)<.001);
  assert.ok(Math.abs(a.cpu-b.cpu)<.001);
});
test('a photo finish compares crossing times within a single frame',()=>{
  for(const gap of [.01,-.01]){
    const r=sprintMatch();
    r.advance(3+4);
    r.distance=99.97;
    r.cpu.distance=r.distance+gap;
    r.speed=r.cpu.speed=8;
    r.advance(.02);
    assert.equal(r.result.won,gap<0);
    assert.ok(r.result.cpu>4&&r.result.cpu<4.01);
    assert.ok(r.result.time>4&&r.result.time<4.01);
  }
});
