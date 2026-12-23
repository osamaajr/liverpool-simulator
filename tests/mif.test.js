import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {Grid,inside} from '../src/geom.js';
import {stops} from '../src/map.js';
import {exterior} from '../src/landmarks/exterior.js';
import {factoryOutline,mifFront,walkLevel} from '../src/landmarks/chatham-plan.js';
import {pathFurniture} from '../src/landmarks/mif-garden.js';

test('MIF approach rises smoothly to the recessed entrance between the two bays',()=>{
  const height=(x,z)=>walkLevel(...mifFront.xy(x,z))??0;
  for(const x of [-1,0,1]){
    let last=height(x,9);
    assert.equal(last,0);
    for(let i=89;i>=16;i--){
      const h=height(x,i/10);
      assert.ok(h>=last&&h-last<.003);
      last=h;
    }
    assert.equal(last,.18);
    assert.ok(!inside([factoryOutline],x,1.6));
    assert.ok(inside([factoryOutline],x,1.5));
  }
  assert.ok(!inside([factoryOutline],-6,1));
  assert.ok(inside([factoryOutline],5,4));
  assert.ok(inside([factoryOutline],14,7));
  for(const x of [-11,8])assert.ok(height(x,1)<1e-8);
});

test('MIF seating leaves the direct route from the map to the doors clear',()=>{
  const buildings={grid:new Grid()},paint=new T.MeshBasicMaterial();
  const m=exterior(T,buildings,{paint,decals:paint,soft:paint});
  m.orient(mifFront);
  pathFurniture(T,m,{solar:m.full,direction:m.full},paint);
  const at=(x,z)=>buildings.grid.at(x,z).filter(b=>inside(b.rings,x,z));
  assert.equal(buildings.interactions.length,16);
  for(const {point:{x,y,z}} of buildings.interactions){
    assert.ok(at(x,z).some(b=>Math.abs(b.top-y)<.01));
  }
  const [,x,z,yaw]=stops.find(([name])=>name==='Materials Innovation Factory');
  const c=Math.cos(yaw),s=Math.sin(yaw);
  for(let i=0;i<=330;i++)for(const r of [-2,0,2]){
    assert.equal(at(x-i/10*s+r*c,z-i/10*c-r*s).length,0);
  }
  const [X,Z]=mifFront.xy(0,2);
  assert.ok(Math.hypot(x-33*s-X,z-33*c-Z)<.01);
});
