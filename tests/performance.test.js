import test from 'node:test';
import assert from 'node:assert/strict';
import {summarize,regressions,sceneStorage} from '../tools/frame-stats.mjs';

test('FPS uses total elapsed time and the 1% low uses the slowest frames', () => {
  const intervals = [...Array(198).fill(10), 60, 100];
  const stats = summarize({intervals, submit:[2,4], gpu:[4,6]});
  assert.equal(stats.fps,93.46);
  assert.equal(stats.low1Fps,12.5);
  assert.equal(stats.worstMs,100);
  assert.equal(stats.p95Ms,10);
  assert.equal(stats.over50Ms,2);
  assert.equal(stats.submitMs,3);
  assert.equal(stats.gpuMs,5);
});

test('short and unsupported measurements stay unavailable', () => {
  const stats = summarize({intervals:[20,20], submit:[1,1], gpu:[]});
  assert.equal(stats.low1Fps,null);
  assert.equal(stats.gpuMs,null);
  assert.throws(() => summarize({intervals:[0]}), /invalid/);
});

test('regression guard compares matching runs and flags resource growth', () => {
  const before = {offlineBytes:1000,pixels:[320,200],scenes:{
    Quad:{calls:100,triangles:500,geometries:20,textures:10,meanMs:25}
  }};
  const after = structuredClone(before);
  after.scenes.Quad.meanMs = 50;
  after.scenes.Quad.calls = 110;
  assert.deepEqual(regressions(before,after),[]);
  after.scenes.Quad.calls++;
  after.offlineBytes += 55;
  assert.equal(regressions(before,after).length,2);
  assert.throws(() => regressions(before,{...after,scenes:{}}),/Missing measurement/);
  assert.throws(() => regressions(before,{...after,pixels:[100,100]}),/profiles differ/);
});

test('scene storage counts shared buffers and texture sources once', () => {
  const array = new Float32Array(12);
  const geometry = {attributes:{normal:{array},position:{array:array.subarray(1)}}};
  const map = {isTexture:true,image:{width:10,height:20}};
  const data = {isTexture:true,image:{data:new Uint8Array(100)}};
  const material = {map,uniforms:{other:{value:data},clone:{value:{...map}}}};
  const copy = {geometry,material,instanceMatrix:{array:new Float32Array(16)}};
  const scene = {traverse:visit => [{geometry,material},copy,{}].forEach(visit)};
  assert.deepEqual(sceneStorage(scene), {geometryBytes:112,textureSourceBytes:900});
  assert.equal(sceneStorage(null),null);
});
