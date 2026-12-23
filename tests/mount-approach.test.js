import test from 'node:test';
import assert from 'node:assert/strict';
import {streetPoint,roadPoint,end,oxford,kerbRuns,entrances,eastFlare} from '../src/landmarks/pleasant-road.js';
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

test('Mount Pleasant kerbs remain continuous around the bend to Oxford Street',()=>{
  assert.deepEqual(streetPoint(end),roadPoint(end));
  assert.deepEqual(streetPoint(oxford),[-99.9,336.6]);
  for(let d=end;d<oxford;d+=.1){
    const [x,z]=streetPoint(d,4.125),[u,v]=streetPoint(d,-4.125-eastFlare(d));
    assert.ok(Math.abs(Math.hypot(x-u,z-v)-8.25-eastFlare(d))<1e-6);
    for(const side of [-7.2,7.2]){
      const [a,b]=streetPoint(d,side),[c,e]=streetPoint(d+.1,side);
      const span=Math.hypot(a-c,b-e);
      assert.ok(span>.04&&span<.16,'Footway folds or breaks near '+d);
    }
  }
});

test('Each Mount Pleasant kerb follows the openings on its side, including facing drives',()=>{
  const kerb=(side,d)=>kerbRuns(side).some(([a,b])=>d>=a&&d<=b);
  for(const {d,side,width} of entrances){
    for(let i=-width/2+.1;i<width/2-1e-6;i+=.1){
      assert.equal(kerb(side,d+i),false);
      const opposite=entrances.some(e=>e.side===-side&&Math.abs(e.d-d-i)<e.width/2-1e-6);
      assert.equal(kerb(-side,d+i),!opposite);
    }
    for(const sign of [-1,1])assert.equal(kerb(side,d+sign*(width/2+.2)),true);
  }
});
