import assert from 'node:assert/strict';
import test from 'node:test';
import {renderScale} from '../src/render-scale.js';

function frames(scale,count,ms) {
  let changes=0;
  for (let i=0;i<count;i++) if (scale.sample(ms)) changes++;
  return changes;
}

test('manual graphics modes never adapt',()=>{
  for (const mode of ['high','fast']) {
    const scale=renderScale(mode);
    assert.equal(frames(scale,200,120)+frames(scale,200,10),0);
    assert.equal(scale.value,mode==='high'?1:.72);
  }
});

test('automatic scale responds to sustained overload, ignores hitches and recovers slowly',()=>{
  const scale=renderScale('auto');
  scale.sample(300);
  frames(scale,29,16);
  assert.equal(scale.value,1);
  frames(scale,29,45);
  scale.reset();
  assert.equal(scale.sample(50),false);
  assert.equal(frames(scale,150,110),3);
  assert.equal(scale.value,.72);
  scale.reset();
  assert.equal(frames(scale,119,16),0);
  assert.equal(scale.sample(16),true);
  assert.ok(scale.value>.72 && scale.value<.8);
  frames(scale,1000,16);
  assert.equal(scale.value,1);
});
