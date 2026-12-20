import test from 'node:test';
import assert from 'node:assert/strict';
import {pub,reception,streetLevel,terrace,bridgeHeight,gardenHeight} from '../src/landmarks/mount-pleasant.js';

test('The gate and the foot of the steps share a level, with no dip on either through route',()=>{
  const h=(x,z)=>streetLevel(...reception.xy(x,z));
  for(const x of [42,46.5,49.5,terrace.gate,60.4]){
    for(const z of [1.96,2.53,3.6,4.29])
      assert.ok(Math.abs(h(x,z)-bridgeHeight(x))<1e-6);
    for(const z of [4.66,5.79,6.92])assert.ok(Math.abs(h(x,z)-gardenHeight(x))<1e-6);
  }
  for(let x=40;x<74;x+=.05){
    const y=h(x,7.58),dy=h(x+.05,7.58)-y;
    assert.ok(dy>=-1e-6 && dy<.0033);
    if(x<=terrace.gate+.7)assert.equal(y,terrace.base);
    if(x>=terrace.south)assert.equal(y,terrace.landing);
  }
  for(let z=7.25;z<13;z+=.05)assert.equal(h(terrace.gate,z),terrace.base);
  for(const x of [pub.left+.46,pub.door,pub.right-.46]){
    const heights=[6.9,5.08,4.87,4.44,3.95,2.05,1.05].map(z=>Math.round((h(x,z)-terrace.base)*100));
    assert.deepEqual(heights,[0,0,17,34,51,51,51]);
  }
});
