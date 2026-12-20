import test from 'node:test';
import assert from 'node:assert/strict';
import {doorProgress} from '../src/landmarks/guild-doors.js';

test('Guild door sensors work from both sides and hold the opening clear',()=>{
  for(const side of [-1,1]){
    const state={t:0,hold:0};
    const step=(x,z)=>doorProgress(state,x,z*side,2.147,1/30);
    assert.equal(step(3,1),0);
    const part=step(.4,2.5);
    assert.ok(part>0&&part<1);
    assert.equal(step(0,1.4),1);
    for(let i=0;i<60;i++)assert.equal(step(.5,0),1);
    for(let i=0;i<20;i++)assert.equal(step(0,-5),1);
    for(let i=0;i<40;i++)step(0,-5);
    assert.equal(state.t,0);
  }
});
