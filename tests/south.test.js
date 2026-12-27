import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {inside,toPts,area} from '../src/geom.js';
import {courtIslands,courtShelters,vineBeds,vineGates,vineGrass,vineGravel} from '../src/landmarks/vine-plan.js';
import {chathamWalk,southPaving,southTrees} from '../src/landmarks/south-plan.js';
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

test('Vine Court planting and ground finishes stay on the paved site and out of the halls',()=>{
  const buildings=['w193370513','w193370512','w44724315','w442504077','w85621318'].map(ring);
  const base=southPaving.map(a=>a.rings.map(toPts));
  function check(x,z){
    const p=chathamWalk.xy(x,z);
    assert.ok(base.some(rings=>inside(rings,...p)), 'uncovered ground '+[x,z]);
    assert.ok(!buildings.some(shape=>inside([shape],...p)), 'inside a wall '+[x,z]);
  }
  for(const polygon of [...vineGrass,...vineGravel])for(const p of polygon)check(...p);
  for(const {bounds:[a,b,c,d],trees} of courtIslands){
    for(const x of [a,c])for(const z of [b,d])check(x,z);
    for(const [x,z] of trees)assert.ok(x>a&&x<c&&z>b&&z<d);
  }
  for(const [x,z,w,d,a] of courtShelters){
    for(const u of [-w/2,w/2])for(const v of [-d/2,d/2])
      check(x+u*Math.cos(a)+v*Math.sin(a),z+v*Math.cos(a)-u*Math.sin(a));
  }
  for(const [x,z,w,d,u,v] of vineBeds){
    assert.ok(Math.abs(u)<w/2&&Math.abs(v)<d/2);
    for(const dx of [-w/2,w/2])for(const dz of [-d/2,d/2])check(x+dx,z+dz);
  }
});

test('Vine Court gates meet both returns and leave a clear opening',()=>{
  for(const [i,{left,right,z,opening,width,swing,reader}] of vineGates.entries()){
    const shape=ring(i?'w193370512':'w193370513');
    for(const x of [left,right])assert.ok(inside([shape],...chathamWalk.xy(x,z)), 'detached fence '+[x,z]);
    assert.deepEqual([width,swing,reader],i?[.85,1,.85]:[1.1,-1,.96]);
    for(const x of [opening-width/2-.13,opening+width/2+.13])
      assert.ok(!inside([shape],...chathamWalk.xy(x,z)), 'obstructed opening '+[x,z]);
  }
});
