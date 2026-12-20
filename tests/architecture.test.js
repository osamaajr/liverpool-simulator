import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {inside,toPts} from '../src/geom.js';
import {architectureGround} from '../src/landmarks/architecture.js';

test('the studio overhang shelters a walkable recess beside the LSA entrance',()=>{
  const campus=JSON.parse(readFileSync('data/liverpool.json','utf8'));
  const footprint=campus.buildings.find(b=>b.id==='w1491017251').rings[0];
  const studio=[toPts(footprint)],lobby=[toPts(architectureGround(footprint))];
  assert.ok(inside(studio,98.8,275));
  assert.ok(!inside(lobby,98.8,275));
  assert.ok(inside(lobby,101.5,275));
  for(let x=87;x<103.8;x+=.25)
    assert.ok(!inside(lobby,x,283.1+(x-87)*.126));
  assert.ok(inside(lobby,105,285.3));
});
