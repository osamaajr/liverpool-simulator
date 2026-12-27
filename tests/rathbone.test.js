import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {toPts,inside} from '../src/geom.js';
import {openPassages,streetName} from '../src/streets.js';
import {exterior,line} from '../src/landmarks/exterior.js';
import {rendall,yard} from '../src/landmarks/rendall-plan.js';
import {greenPaving,greenTrees,walkAxis,doorAxis,links,beds,roofLevel} from '../src/landmarks/rathbone-plan.js';
import {rathbonePlant} from '../src/landmarks/rathbone-roofs.js';
import {entrance} from '../src/landmarks/myrtle-gate-plan.js';

const campus=openPassages(JSON.parse(readFileSync(new URL('../data/liverpool.json',import.meta.url))));
const building=campus.buildings.find(b=>b.id==='r1282618');
const [outline,...courts]=building.rings.map(toPts);

test('Both Rathbone light wells remain open all the way through the roof plant',()=>{
  assert.equal(building.h,roofLevel);
  assert.equal(courts.length,2);
  const blocks=[],m=exterior(T,{grid:{add:b=>blocks.push(b)}},{paint:new T.MeshLambertMaterial()});
  m.orient(line(outline[1],outline[2]));
  rathbonePlant(m,roofLevel);
  m.finish('Roof');
  const v=new T.Vector3();
  for(const mesh of m.root.children){
    const attr=mesh.geometry.attributes.position;
    for(let i=0;i<attr.count;i++){
      v.fromBufferAttribute(attr,i);
      assert.ok(inside([outline,...courts],v.x,v.z),'roof overhang at '+v.toArray());
    }
  }
  assert.ok(blocks.length>0);
  for(const b of blocks)for(const p of b.rings[0]){
    assert.ok(b.base>=roofLevel&&b.top>b.base);
    assert.ok(inside([outline,...courts],...p),'collider above court at '+p);
  }
});

test('The Bedford approach, east walk and three garden links meet on paving',()=>{
  const [u,v]=yard(...entrance.xy(0,0));
  assert.ok(Math.abs(u-doorAxis)<.02);
  const check=(x,z)=>{
    const p=rendall.xy(x,z);
    assert.ok(greenPaving.some(poly=>inside([poly],...p)),'gap in paving at '+[x,z]);
    assert.ok(!greenTrees.some(([a,b])=>Math.hypot(a-p[0],b-p[1])<.55));
    assert.ok(!beds.some(([a,b,c,d])=>x>a&&x<c&&z>b&&z<d));
  };
  for(let z=50.1;z<v-.6;z+=.1)check(doorAxis,z);
  for(let x=doorAxis;x<43;x+=.127)for(const off of [-.76,0,.76])check(x,walkAxis+off);
  for(const x of links)for(let z=walkAxis;z<74;z+=.1)check(x,z);
  assert.equal(streetName(...rendall.xy(30.7,walkAxis)),'Eleanor Rathbone Green');
  assert.equal(streetName(...rendall.xy(doorAxis,76)),'Eleanor Rathbone Building');
});
