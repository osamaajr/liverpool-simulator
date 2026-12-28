import test from 'node:test';
import assert from 'node:assert/strict';
import {inside} from '../src/geom.js';
import {kerb,northEnd} from '../src/landmarks/crown-plan.js';
import {derby} from '../src/landmarks/west-derby-plan.js';
import {crownWest,crownEast,gate,gateIsland,serviceRoad,junction,fork,refuge,
  splitter,cycleScooters,cyclePosts,dockPad,gateMouth,gateArms,gateNotice,returns,rows,badge,badgePitch,badgeSlots,pitch,cars,parking,
  courtLawn,mapAreas,verge} from '../src/landmarks/clinical-plan.js';

test('the Elizabeth Street grass verge has no folds at either kerb return',()=>{
  const side=([x,z],[u,v],[a,b])=>(u-x)*(b-z)-(v-z)*(a-x);
  for(let i=0;i<verge.length;i++)for(let j=i+2;j<verge.length;j++){
    const a=verge[i],b=verge[i+1],c=verge[j],d=verge[(j+1)%verge.length];
    assert.ok(side(a,b,c)*side(a,b,d)>=0||side(c,d,a)*side(c,d,b)>=0,
      'crossing edges '+i+' and '+j);
  }
  assert.ok(inside([verge],144,-144));
});

test('Crown Street fans out between the existing kerbs with two separate pedestrian islands',()=>{
  for(const [edge,u,side] of [[crownWest,0,-1],[crownEast,34.5,1]]){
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
  assert.deepEqual(gateArms.map(a=>a.side),[1,-1]);
  for(const v of [-.232,.232])assert.ok(inside([gateIsland],...gate.xy(gateNotice,v)));
  for(const {u,side,reader} of gateArms){
    for(const [x,z] of [[u,side*.164],[reader,side*.276]])
      assert.ok(inside([gateIsland],...gate.xy(x,z)),'motor and reader on raised island');
    for(const s of [-1,1]){
      const p=gate.xy(u,s*1.59);
      assert.ok(inside([serviceRoad],...p)&&!inside([gateIsland],...p));
    }
  }
  assert.deepEqual(returns[0].at(-1),serviceRoad[0]);
  assert.deepEqual(returns[1].at(-1),serviceRoad.at(-1));
  for(const [x,z] of [...cyclePosts,...dockPad]){
    for(const ring of [junction,gateMouth,serviceRoad,courtLawn])assert.ok(!inside([ring],x,z));
  }
  assert.equal(cycleScooters.length,5);
  for(const [i,[x,z]] of cycleScooters.entries()){
    assert.ok(inside([dockPad],x,z));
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
