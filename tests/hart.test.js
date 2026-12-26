import test from 'node:test';
import assert from 'node:assert/strict';
import {inside} from '../src/geom.js';
import {hart} from '../src/landmarks/mount-pleasant.js';
import {apron,bays,hatches,transfer,bayDepth,bayWidth,rowFront,rowBack,route,walk,inHartCourt} from '../src/landmarks/hart-plan.js';

test('Hart has three accessible bays with shared side transfer strips on the tarmac',()=>{
  assert.deepEqual([bayWidth,bayDepth,transfer],[2.5,4.5,1.4]);
  assert.equal(hatches.length,4);
  assert.equal(bays.length,6);
  for(const [i,x] of bays.slice(3).entries()){
    assert.ok(Math.abs(x-bayWidth/2-hatches[i]-transfer)<1e-6);
    assert.ok(Math.abs(x+bayWidth/2-hatches[i+1])<1e-6);
  }
  const edges=[...bays.flatMap(x=>[x-bayWidth/2,x+bayWidth/2]),hatches.at(-1)+transfer];
  for(const u of edges)for(const v of [rowFront,rowBack]){
    const [x,z]=hart.xy(u,v);
    assert.ok(inside([apron],x,z),'bay off the apron at '+[x,z]);
    assert.ok(inHartCourt(x,z),'unprotected parking at '+[x,z]);
  }
});

test('The Mount Pleasant to crypt path stays connected through the bends and outside the bays',()=>{
  for(let i=1;i<route.length;i++){
    const [x,z]=route[i-1],[u,v]=route[i];
    for(let k=1;k<64;k++){
      const a=x+(u-x)*k/64,b=z+(v-z)*k/64;
      assert.ok(inside([walk],a,b),'path gap at '+[a,b]);
      assert.ok(!inside([apron],a,b),'path overlaps the drive at '+[a,b]);
    }
  }
});
