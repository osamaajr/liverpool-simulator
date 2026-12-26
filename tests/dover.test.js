import test from 'node:test';
import assert from 'node:assert/strict';
import {inside} from '../src/geom.js';
import {annexe,museum,museumSign,museumLawn,labLawn,along,carriageway,outer,inner,crossing,stripes,bollards,tangent,pocket,island,garden,trees,bay,bays,cars,directory} from '../src/landmarks/dover-plan.js';
import {ashtonRoad,westKerb} from '../src/landmarks/ashton-plan.js';

test('Dover Street kerbs meet both straights and the crossing stays within the bend',()=>{
  assert.deepEqual(outer[0],along(35,-3.02));
  assert.deepEqual(inner[0],along(35,3.04));
  assert.deepEqual(outer.at(-1),ashtonRoad.xy(tangent,-westKerb+.11));
  for(const d of [-1.44,1.44])for(const u of [stripes[0]-.23,stripes.at(-1)+.23])
    assert.ok(inside([carriageway],...crossing.xy(u,d)),'paint reaches pavement at '+[u,d]);
  for(const [x,z] of [directory,...trees,...bollards])assert.ok(!inside([carriageway],x,z),'obstruction at '+[x,z]);
});

test('Dover kerbed beds contain the tree trunks and leave room for the directory',()=>{
  for(const [i,point] of trees.entries())assert.ok(inside([i===0?pocket:i<4?island:garden],...point));
  assert.ok(!inside([island,pocket,garden],...directory));
});

test('Parked cars fit the marked Dover bays, clear of the carriageway and rear footway',()=>{
  const row=[bay(0,0),bay(bays,0),bay(bays,5.01),bay(0,5.01)];
  for(const [x,z,yaw,i] of cars){
    const c=Math.cos(yaw),s=Math.sin(yaw),half=i%3===0?1.95:2.215;
    for(const u of [-half,half])for(const v of [-.91,.91]){
      assert.ok(inside([row],x+u*c+v*s,z-u*s+v*c));
    }
  }
});

test('The museum follows its L-shaped footprint and leaves both paths and the service court clear',()=>{
  const wings=[museum,annexe];
  assert.ok(inside(wings,-24,-70));
  assert.ok(inside(wings,-8,-71));
  assert.ok(inside(wings,-15,-65));
  for(const point of [[-10,-65],[-30,-64],[-26,-77],[-7,-76],[-38,-64]]){
    assert.ok(!inside(wings, ...point),'blocked at '+point);
  }
  assert.ok(inside([museumLawn],...museumSign));
  for(const [x,z] of [...museumLawn,...labLawn]){
    assert.ok(!inside(wings,x,z)&&!inside([carriageway],x,z));
  }
});
