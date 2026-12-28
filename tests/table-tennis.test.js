import assert from 'node:assert/strict';
import test from 'node:test';
import {more} from '../src/map.js';
import {tableTennisAt,pingPongTables} from '../src/table-tennis-plan.js';
import {tableTennisMatch,nextServer} from '../src/table-tennis-match.js';

function until(m,done,dt=1/120){
  for(let n=0;n<6/dt;n++){
    if(done(m.state))return;
    m.update(dt);
  }
  assert.fail('Timed out in '+JSON.stringify(m.state));
}

test('both ends, sides and all three map arrivals reach their own table at campus grade',()=>{
  const arrivals=more.filter(([name])=>/^(table tennis|Roxby · Table Tennis)/i.test(name));
  assert.equal(arrivals.length,3);
  pingPongTables.forEach((table,i)=>{
    const [,x,z]=arrivals[i];
    const y=-3+table.top-.76;
    assert.equal(tableTennisAt({x,y,z},-3),table);
    assert.equal(tableTennisAt({x,y:y+1,z},-3),undefined);
    for(const [u,v] of [[0,-2.1],[0,2.1],[-1.6,0],[1.6,0],[0,3.4]]){
      const [x,z]=table.xy(u,v);
      assert.equal(tableTennisAt({x,y,z},-3),v===3.4?undefined:table);
    }
  });
});

test('serve toss, own bounce and far bounce land on the selected line even at low frame rates',()=>{
  for(const dt of [1/144,1/30,.08]){
    const taps=[];
    const m=tableTennisMatch(()=>.5,(cue,b)=>taps.push([cue,b.x,b.z]));
    m.aim(.51,-.23);
    const start=m.ball.y;
    m.hit();
    m.update(.215);
    assert.ok(m.ball.y-start>.16);
    until(m,s=>s.shots===2,dt);
    assert.deepEqual(taps.map(e=>e[0]),['bat','table','table','bat']);
    assert.ok(taps[0][2]>1.37&&taps[1][2]>0&&taps[1][2]<1.37);
    assert.ok(Math.abs(taps[2][1]-.51)<.001&&Math.abs(taps[2][2]+1.18)<.001);
  }
});

test('one shot per bounce, directed placement and different skid speeds',()=>{
  const speeds={};
  for(const kind of ['drive','slice','topspin']){
    const m=tableTennisMatch(()=>.5);
    m.hit();
    m.hit('slice');
    until(m,s=>s.canHit);
    assert.equal(m.state.bounced,false);
    m.aim(-.45,.15);
    m.hit(kind);
    m.hit('drive');
    until(m,s=>s.shots===3);
    assert.equal(m.state.kind,kind);
    assert.equal(m.state.receiver,1);
    assert.ok(Math.abs(m.state.bounce.x+.45)<.001);
    until(m,s=>s.bounced);
    speeds[kind]=Math.abs(m.ball.vz);
    assert.ok(m.ball.vy>0);
  }
  assert.ok(speeds.topspin>speeds.drive&&speeds.drive>speeds.slice);
});

test('a missed return scores once, including a CPU serve, and a completed game can restart',()=>{
  const m=tableTennisMatch(()=>.5);
  for(let n=0;n<11;n++){
    assert.equal(m.state.server,Math.floor(n/2)%2);
    if(!m.state.server)m.hit();
    until(m,s=>s.phase==='point');
    assert.deepEqual(m.state.score,[0,n+1]);
    until(m,s=>s.phase!=='point');
  }
  assert.equal(m.state.phase,'over');
  assert.equal(m.state.winner,1);
  m.hit();
  assert.equal(m.state.phase,'ready');
  assert.deepEqual(m.state.score,[0,0]);
  assert.equal(m.state.server,0);
});

test('serve changes each point at deuce and a win needs a two-point margin',()=>{
  assert.equal(nextServer([10,10]),0);
  assert.equal(nextServer([10,11]),1);
  assert.equal(nextServer([12,12]),0);
  const m=tableTennisMatch(()=>.5);
  m.state.score=[10,10];
  m.hit();
  until(m,s=>s.phase==='point');
  until(m,s=>s.phase!=='point');
  assert.equal(m.state.phase,'ready');
  assert.equal(m.state.server,1);
  until(m,s=>s.phase==='over');
  assert.deepEqual(m.state.score,[10,12]);
});

test('a player can win a full game by varying placement and playing topspin',()=>{
  let seed=123;
  const m=tableTennisMatch(()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/2**32));
  let direction=1;
  for(let i=0;i<9000&&m.state.phase!=='over';i++){
    if(m.state.phase==='ready'||m.state.canHit&&!m.state.queued){
      m.aim(2*direction,.14);
      direction*=-1;
      m.hit('topspin');
    }
    m.update(1/30);
  }
  assert.equal(m.state.phase,'over');
  assert.equal(m.state.winner,0);
});
