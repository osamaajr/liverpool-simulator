import test from 'node:test';
import assert from 'node:assert/strict';
import {tracks} from '../src/race-tracks.js';
import {clock,paces,raceMatch} from '../src/race-match.js';

function driver(track,pace){
  const events=[];
  const race=raceMatch(track,pace,undefined,finish=>events.push(finish)),pos=race.reset();
  let metres=0;
  const tick=(speed=0,step=.02)=>race.advance(step,pos,pos,dt=>{
    metres+=dt*speed;
    Object.assign(pos,track.pose(metres),{speed});
  });
  return {race,pos,tick,events};
}

test('the countdown holds both cars and releases only the remaining part of the frame',()=>{
  const {race,pos,tick}=driver(tracks[0]);
  const start={...pos};
  assert.ok(Math.hypot(pos.x-race.cpu.pose.x,pos.z-race.cpu.pose.z)>2);
  for(let i=0;i<149;i++)tick(10);
  assert.deepEqual(pos,start);
  assert.equal(race.cpu.distance,0);
  tick(10,.04);
  assert.ok(Math.abs(race.time-.02)<1e-8&&race.cpu.distance>0);
  assert.ok(Math.abs(race.distance-.2)<.01);
});

test('all tracks have mandatory gates, smooth bends and a beatable computer',()=>{
  for(const track of tracks){
    let previous=0;
    for(const gate of track.gates){
      assert.ok(gate.s-previous>12&&gate.s-previous<76,track.name);
      previous=gate.s;
    }
    assert.ok(Math.abs(previous-track.length)<1e-6);
    const {race,tick,events,pos}=driver(track,paces.at(-1));
    for(let i=0;i<10000&&!race.result;i++)tick(22);
    assert.equal(race.passed,track.gates.length,track.name);
    assert.ok(race.result.won,track.name);
    assert.equal(pos.speed,22,'The winner drives through the finish');
    assert.ok(Math.abs(race.time-track.length/22)<.001);
    assert.equal(race.result.cpu,null);
    tick(22);
    assert.equal(race.time,race.result.time);
    assert.deepEqual(events,track.gates.map((_,i)=>i===track.gates.length-1));
    let last=Infinity;
    // Average speed including the standing start and all corners, in m/s.
    for(const [pace,minimum] of [[paces[0],15],[paces[1],17.8],[paces[2],19.8]]){
      const slow=driver(track,pace);
      let braking=false;
      for(let i=0;i<15000&&!slow.race.result;i++){
        slow.tick(10);
        braking||=slow.race.cpu.braking;
      }
      assert.ok(braking);
      assert.ok(track.length/slow.race.result.cpu>minimum,track.name+' '+pace.name);
      assert.ok(!slow.race.result.won&&slow.race.result.cpu<last,track.name+' '+pace.name);
      assert.equal(slow.pos.speed,10,'The runner-up also drives through the finish');
      last=slow.race.result.cpu;
    }
  }
});

test('skips, reverse crossings and a wide miss do not count, recovery preserves race progress',()=>{
  const track=tracks[1],{race,pos,events}=driver(track);
  race.time=0;
  const cross=(s,offset=0,direction=1)=>{
    Object.assign(pos,track.pose(s-direction,offset));
    race.advance(.02,pos,pos,()=>Object.assign(pos,track.pose(s+direction,offset)));
  };
  cross(track.length);
  cross(track.gates[1].s);
  cross(track.gates[0].s,0,-1);
  cross(track.gates[0].s,10);
  assert.equal(race.passed,0);
  assert.deepEqual(events,[]);
  assert.ok(race.offCourse);
  cross(track.gates[0].s);
  assert.equal(race.passed,1);
  pos.yaw+=Math.PI;
  race.advance(.02,pos,pos,()=>{});
  assert.ok(race.wrongWay);
  const {time,cpu:{distance}}=race;
  assert.deepEqual(race.reset(),track.pose(track.gates[0].s));
  assert.equal(race.passed,1);
  assert.equal(race.time,time);
  assert.equal(race.cpu.distance,distance);
  assert.ok(!race.wrongWay&&!race.offCourse);
  cross(track.gates[0].s);
  assert.deepEqual(events,[false]);
});

test('times round cleanly over the minute boundary',()=>{
  assert.equal(clock(-1),'0:00.00');
  assert.equal(clock(59.998),'1:00.00');
  assert.equal(clock(183.65),'3:03.65');
});
