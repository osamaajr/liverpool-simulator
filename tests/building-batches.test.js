import assert from 'node:assert/strict';
import test from 'node:test';
import {buildBuildings} from '../src/buildings.js';

test('wall indices reuse only the diagonal while keeping facade seams and roof faces separate', t => {
  // The brick texture is painted once but never sampled by this geometry test.
  const previous = globalThis.document;
  t.after(() => {
    if (previous === undefined) delete globalThis.document;
    else globalThis.document = previous;
  });
  globalThis.document = {createElement: () => ({getContext: () => ({fillRect(){}})})};
  const footprint = {id:'w1', h:6, rings:[[0,0, 6,0, 6,5, 0,5]]};
  const {group, stats} = buildBuildings({buildings:[footprint]}, () => 0);
  const {geometry} = group.children[0];
  const {position, normal, aFac} = geometry.attributes;
  const indices = geometry.index.array;
  assert.equal(stats.triangles, 10);
  assert.equal(indices.length, 30);
  assert.equal(position.count, 22);
  for (let wall = 0; wall < 4; wall++) {
    const i = wall * 4;
    assert.deepEqual([...indices.slice(wall * 6, wall * 6 + 6)], [i,i+1,i+2,i,i+2,i+3]);
    assert.equal(aFac.getX(i), aFac.getX(i+3));
    assert.equal(aFac.getX(i+1), aFac.getX(i+2));
    assert.equal(aFac.getY(i+2), 6);
    assert.equal(normal.getY(i), 0);
  }
  assert.equal(normal.getZ(0), -1);
  assert.equal(normal.getX(4), 1);
  assert.deepEqual([...indices.slice(-6)], [16,17,18,19,20,21]);
});
