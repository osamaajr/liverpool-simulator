import assert from 'node:assert/strict';
import test from 'node:test';
import {rng} from '../src/geom.js';
import {beach,court,sandHeight} from '../src/landmarks/beach-plan.js';
import {volleyballAt,volleyballMatch,radius} from '../src/volleyball-match.js';

function until(m,done,seconds=15,dt=1/60){
  for(let i=0;i<seconds/dt;i++){
    if(done(m.state))return;
    m.update(dt);
  }
  assert.fail('Timed out in '+JSON.stringify(m.state));
}

test('the sand at both ends is playable at campus grade, the road and pavement are clear',()=>{
  for(const [dx,dz,play] of [[0,9,true],[2,-10,true],[-6,1,true],[7.1,0,false],[0,17,false]]){
    const u=court.x+dx,v=court.z+dz,[x,z]=beach.xy(u,v),y=-3+sandHeight(u,v);
    assert.equal(volleyballAt({x,y,z},-3)?.kind,play?'volleyball':undefined);
    assert.equal(volleyballAt({x,y:y+1,z},-3),undefined);
  }
});

test('serve toss, aim and player positioning respect the sand court at low frame rates',()=>{
  const m=volleyballMatch(rng(1)),s=m.state;
  m.toggleLength();
  m.update(3,new Set(['ArrowRight','ArrowUp']));
  assert.equal(s.phase,'ready');
  assert.equal(s.aimX,court.side-.05);
  assert.equal(s.aimZ,-court.end+.05);
  m.hit();
  m.toggleLength();
  assert.equal(s.goal,21);
  m.update(.36);
  assert.equal(s.phase,'toss');
  assert.ok(m.ball.y>2);
  until(m,s=>s.phase==='live',2,.1);
  assert.equal(s.receiver,3);
  assert.equal(s.contacts,1);
  const start=m.players[0].x;
  m.update(.5,new Set(['KeyD','ShiftLeft']));
  assert.ok(m.players[0].x>start+2&&m.players[0].vx>6.5);
  until(m,()=>m.ball.z<0,2,.1);
  assert.ok(m.ball.y-radius>2.3);
});

test('dig, partner set and short tip need separate, timed inputs',()=>{
  const hits=[],m=volleyballMatch(rng(1),type=>hits.push(type)),s=m.state;
  m.hit();
  until(m,s=>s.phase==='live'&&s.receiver===0);
  assert.equal(s.action,'dig');
  assert.deepEqual(hits.slice(0,3),['serve','dig','set']);
  m.hit();
  assert.equal(s.queued,null);
  until(m,s=>s.canHit&&s.remaining<.15);
  m.hit();
  m.hit('spike');
  assert.equal(s.queued,'normal');
  until(m,s=>s.action==='set');
  assert.equal(s.receiver,1);
  until(m,s=>s.action==='attack'&&s.canHit&&s.remaining<.15);
  m.hit('tip');
  until(m,s=>s.action==='dig');
  assert.equal(hits.at(-1),'tip');
  assert.ok(s.receiver>=2&&s.mark.z>-3.5);
});

test('CPU serves after a missed ball, wins by two at deuce and can be challenged again',()=>{
  const m=volleyballMatch(rng(1)),s=m.state;
  s.score=[6,6];
  m.hit();
  until(m,s=>s.phase==='point');
  assert.deepEqual(s.score,[6,7]);
  assert.equal(m.ball.y,radius);
  until(m,s=>s.phase==='ready');
  assert.equal(s.server,2);
  until(m,s=>s.phase==='over');
  assert.deepEqual(s.score,[6,8]);
  assert.equal(s.winner,1);
  m.update(.5);
  m.hit();
  assert.equal(s.phase,'ready');
  assert.equal(s.server,0);
  assert.equal(s.started,false);
  assert.deepEqual(s.score,[0,0]);
});

test('a whole doubles match rotates service, covers all three shots and rewards placement',()=>{
  const m=volleyballMatch(rng(7)),s=m.state,turns=new Set(),servers=new Set();
  let lastWinner=0,lastServer=0,otherServer=3;
  for(let i=0;i<60*360&&s.phase!=='over';i++){
    if(s.phase==='point')lastWinner=s.winner;
    if(s.phase==='ready'){
      if(Math.floor(lastServer/2)!==lastWinner){
        [lastServer,otherServer]=[otherServer^1,lastServer];
      }
      assert.equal(s.server,lastServer);
      servers.add(s.server);
      if(!s.server)m.hit();
    }
    if(s.canHit&&!s.queued&&s.remaining<.14){
      turns.add(s.action);
      const [,,left,right]=m.players;
      const x=Math.abs(left.z)<Math.abs(right.z)?-3.55:3.55;
      m.aim(x-s.aimX,-7.45-s.aimZ);
      m.hit(s.action==='attack'?'spike':'normal');
    }
    m.update(1/60);
  }
  assert.equal(s.phase,'over');
  assert.equal(s.winner,0);
  assert.ok(s.score[0]>=s.goal&&s.score[0]-s.score[1]>=2);
  assert.equal(servers.size,4);
  assert.deepEqual(turns,new Set(['dig','set','attack']));
});
