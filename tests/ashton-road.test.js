import test from 'node:test';
import assert from 'node:assert/strict';
import {inside} from '../src/geom.js';
import {ashtonRoad} from '../src/landmarks/ashton-plan.js';
import {tangent,carriageway} from '../src/landmarks/dover-plan.js';
import {gate} from '../src/landmarks/ashton-planting.js';
import {street,path,band,mouth,join,approach,fleet,bay,depth,count,accessStart,accessEnd,
  apron,ashtonStreetMap,layby} from '../src/landmarks/ashton-street-plan.js';

const close=([x,z],[X,Z])=>assert.ok(Math.hypot(x-X,z-Z)<1e-7);
test('Ashton meets the Dover bend and both Pembroke kerb returns',()=>{
  for(const s of [-1,1]){
    const d=s*3.53;
    const [start,bend,end]=path(tangent,mouth,d);
    assert.ok(carriageway.some(([x,z])=>Math.hypot(x-start[0],z-start[1])<1e-7));
    close(bend,ashtonRoad.xy(ashtonRoad.len,d));
    close(end,approach.xy(join,d));
  }
  // There must be no gap, reversed section or step in plan at the bend.
  for(let u=tangent+.05;u<mouth;u+=.1)assert.ok(inside([ashtonStreetMap[0][0]],...street(u,0)));
  assert.ok(inside([layby],...street(123.29,4.58)));
});

test('All four corners of each car sit inside a single marked bay',()=>{
  const used=new Set();
  const slots=Array.from({length:count},(_,i)=>[bay(i,0),bay(i+1,0),bay(i+1,depth),bay(i,depth)]);
  for(const [x,z,yaw] of fleet){
    const c=Math.cos(yaw),s=Math.sin(yaw);
    const i=slots.findIndex(r=>inside([r],x,z));
    assert.ok(i>=0&&!used.has(i));used.add(i);
    const [[a,b],,,[A,B]]=slots[i];
    assert.ok(A>a&&B>b,'diagonal runs uphill towards Sherrington');
    assert.ok(Math.abs((A-a)*s+(B-b)*c)<1e-7);
    // Include a margin around the plates and folded-in mirrors.
    for(const u of [-2.19,2.19])for(const v of [-1,1]){
      const corner=[x+u*c+v*s,z-u*s+v*c];
      assert.ok(inside([slots[i]],...corner)&&inside([apron],...corner));
    }
  }
  assert.equal(used.size,13);
  assert.ok(accessStart>count&&accessEnd>accessStart+2);
});

test('The map keeps the path behind parking and the opening between beds clear',()=>{
  const beds=ashtonStreetMap.filter(([,colour])=>colour==='#82a579').map(([ring])=>ring);
  assert.equal(beds.length,2);
  for(let u=gate[0]+.05;u<gate[1];u+=.1)assert.ok(!inside(beds,...street(u,-10.36)));
  for(const point of apron)assert.ok(!inside([band(7,82,6.71,8.31)],...point));
});
