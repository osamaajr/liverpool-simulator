import test from 'node:test';
import assert from 'node:assert/strict';
import {padelTeam} from '../src/padel-ai.js';
import {makeBall,strike,stepBall} from '../src/padel-physics.js';

const pair=()=>[[1,1,8],[1,-1,3.2],[-1,-1,7.55],[-1,1,7.55]]
  .map(([side,lane,depth])=>({side,lane,x:lane*2.38,z:depth*side,vx:0,vz:0}));

function play({team=padelTeam(()=>.5),players=pair(),dt=1/120,kind='serve',
               from=[1.7,.86,7.55],to=[-2,-5.9],receiver=null}={}){
  const [x,y,z]=from;
  const ball=strike({...makeBall(),x,y,z},Math.sign(z),kind,...to);
  const user={...players[0]},events=[];
  let windup;
  for(let tick=0;tick<4/dt;tick++){
    const event=stepBall(ball,dt);
    if(event)events.push(event.type);
    if(event?.winner||event?.let)return {event,events,windup};
    const previous={...ball};
    const command=team.step(players,ball,dt,receiver);
    assert.deepEqual(ball,previous);
    assert.deepEqual(players[0],user);
    for(const p of players.slice(1)){
      assert.ok(Math.abs(p.x)<5&&p.z*p.side>0&&Math.abs(p.z)<10);
      assert.ok(Math.hypot(p.vx,p.vz)<=5.26);
    }
    if(team.windup){
      windup=team.windup;
      assert.ok(windup.time<0&&windup.time>=-.2);
    }
    if(command){
      const p=players[command.index];
      assert.equal(windup.index,command.index);
      assert.equal(windup.kind,command.kind);
      assert.equal(team.windup,null);
      assert.ok(command.targetZ*p.side<0&&command.power>0&&command.power<=1);
      assert.ok(Math.hypot(p.x-ball.x,p.z-ball.z)<1.1);
      return {command,events,ball};
    }
  }
  assert.fail('Expected a stroke or a terminal event');
}

test('both diagonals wait for the service bounce, including a side glass return',()=>{
  const team=padelTeam(()=>.5);
  for(const dt of [1/90,1/120,1/240]){
    for(const sign of [1,-1]){
      team.reset();
      const receiver=sign===1?2:3;
      const result=play({team,dt,receiver,from:[sign*2,.88,7.5],to:[-sign*4.45,-6.7,.65]});
      assert.equal(result.command.index,receiver);
      assert.equal(result.ball.bounces,1);
      assert.deepEqual(result.events,['floor','glass']);
    }
  }
});

test('the teammate respects serve order, covers their lane and leaves diagonal shots to the user',()=>{
  const players=pair();
  players[1].z=7.55;
  const serve={players,from:[2,.83,-7.5],to:[-2,5.85]};
  assert.equal(play({...serve,receiver:0}).windup,undefined);
  assert.equal(play({...serve,receiver:1}).command.index,1);
  assert.equal(play({kind:'drive',from:[-2,.9,-7.5],to:[-2,7]}).command.index,1);
  const result=play({kind:'drive',from:[-3,.9,-7.5],to:[2,7.55]});
  assert.equal(result.windup,undefined);
  assert.equal(result.event.winner,-1);
});

test('net players volley, put away short lobs and retreat for deeper overheads',()=>{
  for(const [kind,z,expected] of [['drive',-7,'volley'],['lob',-4.5,'smash'],['lob',-7.8,'bandeja']]){
    const players=pair();
    players[2].z=players[3].z=-3.25;
    const result=play({players,kind,from:[-2,1,7],to:[-2,z]});
    assert.equal(result.command.index,2);
    assert.equal(result.command.kind,expected);
    assert.equal(result.ball.bounces,0);
  }
});

test('a pair caught out of position cannot hit through the second bounce',()=>{
  const players=pair();
  players[2].x=players[3].x=4.5;
  players[2].z=-.8;
  players[3].z=-2.2;
  const result=play({players,kind:'drive',from:[1.9,.82,7.45],to:[-4.38,-6.75,.6]});
  assert.equal(result.event.winner,1);
  assert.equal(result.events.filter(e=>e==='floor').length,2);
});
