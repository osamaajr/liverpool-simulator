import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from 'three';
import {Grid,inside,closest,rng} from '../src/geom.js';
import {exterior} from '../src/landmarks/exterior.js';
import {sphinxTerrace} from '../src/landmarks/sphinx-terrace.js';
import {reception,pub} from '../src/landmarks/mount-pleasant.js';

test('Sphinx terrace keeps both short seats clear and connects the bridge and gate',()=>{
  const buildings={grid:new Grid()};
  const paint=new T.MeshLambertMaterial(),materials={paint,shrub:paint,timber:paint};
  const m=exterior(T,buildings,materials);
  m.orient(reception);
  sphinxTerrace(m,materials,new T.IcosahedronGeometry(),rng(501),()=>{});
  m.finish('Sphinx terrace');
  for(const mesh of m.root.children)
    assert.ok(mesh.geometry.attributes.position.array.every(Number.isFinite));
  const objects=[...new Set([...buildings.grid.map.values()].flat())];
  assert.equal(objects.filter(o=>Math.abs(o.top-.762)<.001).length,8);
  assert.equal(buildings.interactions.length,30);
  for(const {point:{x,z},yaw} of buildings.interactions){
    assert.ok(objects.some(o=>o.top<.96&&inside(o.rings,x,z)));
    const target=[x-.88*Math.sin(yaw),z-.88*Math.cos(yaw)];
    assert.ok(objects.some(o=>Math.abs(o.top-.762)<.001&&inside(o.rings,...target)));
  }
  const clear=(u,v)=>{
    const p=reception.xy(u,v);
    for(const {rings} of objects){
      assert.ok(!inside(rings,...p));
      for(const r of rings)for(let i=0;i<r.length;i++)
        assert.ok(closest(...p,...r[i],...r[(i+1)%r.length])[2]>.35**2,
          'obstructed at '+[u,v]);
    }
  };
  for(let x=41;x<72;x+=.1)clear(x,11.48);
  for(let z=8.49;z<12;z+=.1){
    clear(pub.door,z);
    clear(55.93,z);
  }
  clear(49.58,10.21);
  clear(57.7,10.21);
});
