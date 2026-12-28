import test from 'node:test';
import assert from 'node:assert/strict';
import {padelScore} from '../src/padel-score.js';
import {padelMatch} from '../src/padel-match.js';
import {padelAxis,padelAt,padelCourts,courtRise} from '../src/landmarks/padel-plan.js';

test('both level courts and both entries are playable, not the gym, fencing or walkway',()=>{
  for(const court of padelCourts){
    const at=(u,d,y=courtRise)=>{
      const [x,z]=padelAxis.xy(court.mid+u,6.72+d);
      return padelAt({x,y:y-1.84,z},-1.84);
    };
    for(const sign of [-1,1]){
      assert.equal(at(.64,sign*5.43),court);
      assert.equal(at(sign*9.5,4.51),court);
      assert.equal(at(2,sign*5.43),undefined);
      assert.equal(at(2,0,4.7),undefined);
      assert.equal(at(0,sign*7),undefined);
    }
  }
});

const game=(s,side)=>{for(let j=0;j<4;j++)s.point(side)};
test('advantage, deuce, server order, changing ends and winning the second set',()=>{
  const s=padelScore();
  assert.deepEqual(s.labels(),['0','0']);
  assert.equal(s.server,0);
  for(let i=0;i<3;i++){s.point(1);s.point(-1)}
  assert.deepEqual(s.labels(),['40','40']);
  s.point(-1);
  assert.deepEqual(s.labels(),['40','AD']);
  assert.equal(s.receiver,3);
  s.point(1);s.point(1);s.point(1);
  assert.deepEqual(s.games,[1,0]);
  assert.equal(s.end,-1);
  assert.equal(s.server,2);
  assert.equal(s.receiver,0);
  game(s,1);assert.equal(s.server,1);assert.equal(s.end,-1);
  game(s,1);assert.equal(s.server,3);assert.equal(s.end,1);
  for(let i=0;i<3;i++)game(s,1);
  assert.deepEqual(s.sets,[1,0]);
  assert.deepEqual(s.games,[0,0]);
  assert.equal(s.winner,0);
  for(let i=0;i<6;i++)game(s,1);
  assert.equal(s.winner,1);
  assert.deepEqual(s.history,['6–0','6–0']);
});
test('a tie-break needs a two-point lead, rotates serve after one then every two points',()=>{
  for(const quick of [true,false]){
    const s=padelScore(quick);
    if(!quick)for(let i=0;i<6;i++){game(s,1);game(s,-1)}
    assert.ok(s.tiebreak);
    const servers=[0,2,2,1,1,3,3,0,0,2,2,1];
    for(const [i,id] of servers.entries()){
      assert.equal(s.server,id);
      assert.equal(s.box,i%2?-1:1);
      assert.equal(s.end,i<6?1:-1);
      s.point(s.box);
    }
    s.point(-1);
    assert.deepEqual(s.labels(),['6','7']);
    assert.equal(s.winner,0);
    s.point(-1);
    if(quick)assert.equal(s.winner,-1);
    else {
      assert.deepEqual(s.sets,[0,1]);
      assert.equal(s.server,2);
      assert.equal(s.tiebreak,false);
    }
  }
});

const idle=new Set();
function until(m,condition,limit=500){
  for(let i=0;i<limit;i++){
    m.update(1/60,idle);
    if(condition(m.state))return;
  }
  assert.fail('Timed out at '+JSON.stringify(m.state));
}
function tap(m,code='Space'){m.press(code);m.release(code)}
test('a double fault awards one point without switching server or box on the first fault',()=>{
  const m=padelMatch(()=>.5);
  for(let i=0;i<2;i++){
    m.aim(5,0);
    tap(m);
    until(m,s=>s.phase==='point');
    const {score,reason}=m.state;
    assert.equal(score.server,0);
    assert.deepEqual(score.labels(),['0',i?'15':'0']);
    assert.equal(reason,i?'Double fault':'Fault · Service box');
    until(m,s=>s.phase==='ready');
    assert.equal(m.state.second,!i);
    assert.equal(m.players[0].lane,i?-1:1);
  }
});
test('actual serve drop precedes contact and human returns use the requested stroke',()=>{
  for(const code of ['Space','KeyX','KeyQ']){
    const sounds=[];
    const m=padelMatch(()=>.5,name=>sounds.push(name));
    tap(m);
    until(m,s=>s.shots===1);
    assert.deepEqual(sounds,['floor','strike']);
    assert.ok(m.ball.y<1&&m.ball.y>.5&&m.ball.z>6.95);
    until(m,s=>s.shots===2);
    assert.equal(m.ball.side,-1);
    m.press(code);
    until(m,s=>s.shots===3);
    assert.equal(m.ball.side,1);
    assert.equal(m.ball.kind,code==='KeyX'?'slice':code==='KeyQ'?'lob':'volley');
    assert.ok(m.players[0].swing);
  }
});
test('a complete short match ends and restarts, including an automatic opponent service',()=>{
  const m=padelMatch(()=>.5);
  tap(m,'KeyT');
  let received=false;
  for(let i=0;i<1500&&!m.state.score.winner;i++){
    const {phase,server,receiver}=m.state;
    if(phase==='ready'&&server===0){m.aim(7,0);tap(m)}
    if(phase==='live'&&receiver===0)received=true;
    m.update(.08,idle);
  }
  assert.ok(received);
  assert.equal(m.state.phase,'over');
  tap(m);
  assert.equal(m.state.phase,'ready');
  assert.deepEqual(m.state.score.points,[0,0]);
  assert.equal(m.state.score.quick,true);
});
