import test from 'node:test';
import assert from 'node:assert/strict';
import {inside} from '../src/geom.js';
import {east,hotel,trees,carriageway} from '../src/landmarks/lowhill-plan.js';
import {northKerb,southKerb,vernonRoad,vernonStops,refuges} from '../src/landmarks/vernon-plan.js';

test('Mount Vernon continues both Low Hill kerbs and reaches all three junction arms',()=>{
  assert.deepEqual(east.at(-1),northKerb[0]);
  assert.deepEqual(hotel.at(-1),southKerb[0]);
  for(const [x,z] of [[445,-109],[535,-95],[580,-91],[567,-142],[592,-45],[642,-79]]){
    assert.ok(inside([vernonRoad],x,z),[x,z].join());
    assert.ok(!refuges.some(r=>inside([r],x,z)),[x,z].join());
  }
});

test('Mount Vernon street trees and map destinations stay out of the traffic lanes',()=>{
  for(const [x,z] of [...trees,...vernonStops.map(([,x,z])=>[x,z])]){
    if(x<390)continue;
    for(const ring of [carriageway,vernonRoad])assert.ok(!inside([ring],x,z),[x,z].join());
  }
});
