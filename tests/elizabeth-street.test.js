import test from 'node:test';
import assert from 'node:assert/strict';
import {inside} from '../src/geom.js';
import {kerb,northEnd} from '../src/landmarks/crown-plan.js';
import {derby} from '../src/landmarks/west-derby-plan.js';
import {crownWest,crownEast,gate,gateIsland,serviceRoad,junction,fork,refuge,
  splitter,cycleScooters,rows,badge,badgePitch,badgeSlots,pitch,cars,parking,
  courtLawn,mapAreas} from '../src/landmarks/clinical-plan.js';

test('Crown Street fans out between the existing kerbs with two separate pedestrian islands',()=>{
  for(const [edge,u,side] of [[crownWest,0,-1],[crownEast,31.5,1]]){
    assert.deepEqual(edge[0],derby(u,5.49));
    assert.deepEqual(edge.at(-1),kerb(northEnd,side));
  }
  for(const [island,other] of [[refuge,fork],[fork,refuge]]){
    assert.ok(mapAreas.find(([r])=>r===island));
    for(const p of island){
      assert.ok(inside([junction],...p));
      assert.ok(!inside([other],...p));
    }
  }
  assert.ok(inside([fork],130.79,-196.75));
  assert.ok(inside([fork],132.31,-196.19));
  assert.ok(inside([refuge],...splitter.xy(splitter.len/2,0)));
});

test('The centre island divides the Elizabeth Street drive and the cycle bay stays on pavement',()=>{
  for(const p of gateIsland)assert.ok(inside([serviceRoad],...p));
  for(const u of [9.81,13.09]){
    assert.ok(inside([gateIsland],...gate.xy(u,0)));
    for(const s of [-1,1]){
      const p=gate.xy(u,s*1.59);
      assert.ok(inside([serviceRoad],...p)&&!inside([gateIsland],...p));
    }
  }
  assert.equal(cycleScooters.length,5);
  for(const [i,[x,z]] of cycleScooters.entries()){
    for(const ring of [junction,serviceRoad,courtLawn])assert.ok(!inside([ring],x,z));
    for(const [a,b] of cycleScooters.slice(0,i))assert.ok(Math.hypot(x-a,z-b)>.76);
  }
});

test('Four Sherrington bays and their shared access strips fit inside the court without parked cars',()=>{
  const f=rows[0].f;
  assert.deepEqual(badge,{width:2.35,length:4.9,access:1.3,count:4});
  const span=badgePitch*badge.count+badge.access;
  assert.ok(span<=pitch*badgeSlots);
  const apron=[f.xy(0,-9.22),f.xy(span,-9.22),f.xy(span,-3.02),f.xy(0,-3.02)];
  for(const p of apron)assert.ok(inside([parking],...p));
  for(const [x,z] of cars)assert.ok(!inside([apron],x,z));
});
