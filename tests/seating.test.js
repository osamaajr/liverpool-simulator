import test from 'node:test';
import assert from 'node:assert/strict';
import {Matrix4, Vector3} from 'three';
import {seating} from '../src/interactions.js';

test('a translated bench registers a seat in world coordinates', () => {
  const buildings = {};
  seating(buildings, new Matrix4().makeTranslation(10, 2, -5), 1, 0.5, 3);
  assert.deepEqual(buildings.interactions, [
    {point: new Vector3(11, 2.5, -2), yaw: Math.PI, kind: 'bench'}
  ]);
});
