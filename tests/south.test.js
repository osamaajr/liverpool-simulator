import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {inside,toPts,area} from '../src/geom.js';
import {southPaving,southTrees} from '../src/landmarks/south-plan.js';
import {vinePlan,vineFront,bertieDoor} from '../src/landmarks/vine-court.js';
import {stops} from '../src/map.js';
import {ids} from '../src/landmarks/south.js';
import {ids as neighbouringIds} from '../src/landmarks/chatham.js';

const campus=JSON.parse(readFileSync('data/liverpool.json','utf8'));
const ring=id=>toPts(campus.buildings.find(b=>b.id===id).rings[0]);

test('each Chatham Street model has a single mapped footprint and clear planting',()=>{
  const all=[...ids,...neighbouringIds];
  assert.equal(all.length,new Set(all).size);
  const sites=all.map(id=>[id,ring(id)]);
  for(const [x,z] of southTrees)for(const [id,shape] of sites)
    assert.equal(inside([shape],x,z),false,id+' at '+x+','+z);
});

test('Vine Court collision follows the rounded corners and leaves the covered corner outside',()=>{
  for(const [id,east] of [['w193370512',true],['w193370513',false]]){
    const points=ring(id),plan=vinePlan(points,east);
    assert.equal(plan.curves.length,east?2:1);
    assert.ok(area(plan.ring)<area(points));
    for(const {i} of plan.curves)assert.ok(!inside([plan.ring],...points[i]));
    if(east)continue;
    for(const [u,d] of [[.35,-3],[2,-13],[6,-14]]){
      const p=vineFront.xy(u,d);
      assert.ok(inside([plan.ring],...p)&&!inside([plan.ground],...p));
      assert.ok(southPaving.some(a=>inside(a.rings.map(toPts),...p)));
    }
  }
});

test('Bertie & Bella’s has its own map stop outside the solid restaurant footprint',()=>{
  const plan=vinePlan(ring('w193370513'),false);
  const [,x,z,yaw]=stops.find(([name])=>name==='Bertie & Bella’s');
  assert.deepEqual([x,z],vineFront.xy(bertieDoor,6.5));
  assert.equal(yaw,vineFront.angle);
  assert.ok(!inside([plan.ground],x,z));
  for(const u of [1,6.8,bertieDoor,18,22])for(const d of [-.2,-6,-12])
    assert.ok(inside([plan.ground],...vineFront.xy(u,d)));
});
