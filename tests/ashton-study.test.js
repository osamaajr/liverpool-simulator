import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {Grid, inside} from '../src/geom.js';
import {exterior} from '../src/landmarks/exterior.js';
import {studyGarden} from '../src/landmarks/ashton-study.js';

test('Ashton seats face the counters or open paving and leave the arch route clear', () => {
  const buildings = {grid: new Grid()};
  const paint = new T.MeshBasicMaterial();
  const model = exterior(T, buildings, {paint, soft: paint});
  studyGarden(T, model, {shrub: paint});
  const at = (x, z) => buildings.grid.at(x,z).filter(b => b.base < 1.8 && inside(b.rings,x,z));
  const seats = buildings.interactions;
  assert.equal(seats.filter(s => s.kind === 'stool').length, 16);
  assert.equal(seats.filter(s => s.kind === 'bench').length, 12);
  for (const {point, yaw, kind} of seats) {
    const {x,y,z} = point;
    assert.ok(at(x,z).some(b => b.top === y), 'seat must sit on its surface');
    const ahead = d => at(x - d*Math.sin(yaw), z - d*Math.cos(yaw));
    if (kind === 'stool') {
      assert.ok(ahead(.5).some(b => b.top > 1), 'stool faces counter');
      assert.deepEqual(ahead(-.6), [], 'stool has a clear approach');
    } else {
      assert.deepEqual(ahead(.8), [], 'bench faces clear paving');
    }
  }
  for (let x=55; x<69; x+=.25) {
    for (const z of [-30.5,-29.35,-28.2]) assert.deepEqual(at(x,z), []);
  }
});
