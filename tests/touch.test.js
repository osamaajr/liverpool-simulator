import assert from 'node:assert/strict';
import test from 'node:test';
import {stickKeys} from '../src/touch.js';

test('touch movement has a dead zone, eight directions and a sprint ring',()=>{
  assert.deepEqual(stickKeys(.1,.1),[]);
  assert.deepEqual(stickKeys(.04,-.6),['KeyW']);
  assert.deepEqual(stickKeys(-.3,.4),['KeyA','KeyS']);
  assert.deepEqual(stickKeys(.8,-.8),['KeyD','KeyW','ShiftLeft']);
  assert.deepEqual(stickKeys(-1,.1),['KeyA','ShiftLeft']);
});
