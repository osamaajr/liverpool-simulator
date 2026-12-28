import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {gardenHouse} from '../src/landmarks/garden-house.js';
import {exterior} from '../src/landmarks/exterior.js';
import {gardenPaths,housePlan,plant,grove,squareTrees} from '../src/landmarks/square.js';
import {closest,toPts} from '../src/geom.js';
import {frame,streetParking} from '../src/landmarks/cambridge-plan.js';

test('The Garden House has a solid drum, a low ribbed cupola, nine seats and one open bay',()=>{
  const b={grid:{add(){}},interactions:[]};
  const m=exterior(T,b,{paint:new T.MeshLambertMaterial()});
  gardenHouse(T,m);
  const mesh=m.root.children[0];
  for(const a of Object.values(mesh.geometry.attributes))assert.ok(a.array.every(Number.isFinite));
  mesh.geometry.computeBoundingBox();
  const {min,max}=mesh.geometry.boundingBox;
  assert.ok(max.y>4.6&&Math.abs(max.y-housePlan.h)<.03&&max.x-min.x>5.2);
  assert.equal(b.interactions.length,9);
  for(const {point:p} of b.interactions){
    assert.ok(Math.hypot(p.x,p.z)>1.52&&Math.hypot(p.x,p.z)<2);
    assert.ok(p.z> -1.7);
  }
});

test('The gravel loop closes and stays clear of trunks and the west gate has an open parking bay',()=>{
  const loop=toPts(gardenPaths[0].p);
  assert.deepEqual(loop[0],loop.at(-1));
  for(const [x,z] of [...toPts(grove),...squareTrees]){
    for(let i=1;i<loop.length;i++)
      assert.ok(closest(x,z,...loop[i-1],...loop[i])[2]>1.45**2,'trunk at '+[x,z]);
  }
  const gate=plant(-51.4,-1.96),road=plant(-59,-1.96);
  for(const bay of streetParking)assert.ok(closest(...frame.xy(...bay),...gate,...road)[2]>3.6**2);
});
