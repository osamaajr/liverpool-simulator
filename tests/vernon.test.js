import test from 'node:test';
import assert from 'node:assert/strict';
import {inside} from '../src/geom.js';
import {campusEdge} from '../src/campus-edge.js';
import {east,hotel,trees,carriageway} from '../src/landmarks/lowhill-plan.js';
import {villageTrees} from '../src/landmarks/paddington-plan.js';
import {onApproach} from '../src/landmarks/west-derby-plan.js';
import {northKerb,southKerb,vernonRoad,refuges} from '../src/landmarks/vernon-plan.js';

test('Mount Vernon continues both Low Hill kerbs and reaches all three junction arms',()=>{
  assert.deepEqual(east.at(-1),northKerb[0]);
  assert.deepEqual(hotel.at(-1),southKerb[0]);
  for(const [x,z] of [[445,-109],[535,-95],[580,-91],[567,-142],[592,-45],[642,-79]]){
    assert.ok(inside([vernonRoad],x,z),[x,z].join());
    assert.ok(!refuges.some(r=>inside([r],x,z)),[x,z].join());
  }
});

test('Street trees clear the lanes and the Mount Vernon refuges are scenery',()=>{
  for(const [x,z] of [...trees,...villageTrees]){
    if(x<390)continue;
    for(const ring of [carriageway,vernonRoad])assert.ok(!inside([ring],x,z),[x,z].join());
  }
  for(const island of refuges)for(const [x,z] of island)
    assert.ok(!inside([campusEdge],x,z),String([x,z]));
  // Both halves of Low Hill have fixed lighting and planting.
  for(const [x,z] of [[393,-222],[377.75,-244],[379.23,-265],[380.71,-286]])
    assert.ok(onApproach(x,z),String([x,z]));
});
