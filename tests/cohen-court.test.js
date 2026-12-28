import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {inside,toPts} from '../src/geom.js';
import {openPassages} from '../src/streets.js';
import {electronicsApron} from '../src/landmarks/electronics-plan.js';
import {libraryRear,libraryBays,stallWidth,stallDepth,skew,lawn,court,lawnTrees,
  rearPoint,westPath,inLibraryCourt} from '../src/landmarks/cohen-plan.js';

const map=openPassages(JSON.parse(readFileSync('data/liverpool.json')));
const here=libraryRear.xy;
const covered=(k,x,z)=>map.areas.some(a=>a.k===k&&inside(a.rings.map(toPts),...here(x,z)));

test('The Library lawn wraps the projecting wing and the path stops at the west gate',()=>{
  const path=map.paths.find(p=>p.p[0]===64.9&&p.p[1]===4.1);
  const [x,z]=rearPoint(...path.p.slice(-2));
  assert.ok(Math.abs(x-westPath[1][0])<.01&&Math.abs(z-13.5)<.03);
  for(const [u,v] of [[-17,10],[-14,15],[-3,4],[2,14]]){
    assert.ok(inside([lawn],u,v)&&covered('grass',u,v));
    assert.ok(!covered('paving',u,v));
  }
  for(const [u,v] of [[-40,13.5],[1,-11],[4,-26],[9,-13],[20,-27],[12.41,-3.71]])
    assert.ok(covered('paving',u,v),'paving at '+[u,v]);
});

test('Car park rows leave the loading lane, trees and Engineering apron clear',()=>{
  const occupied=libraryBays.filter(b=>b.model!==null);
  assert.ok(occupied.length>30&&occupied.some(b=>b.accessible));
  for(const {x,z} of libraryBays){
    for(const dx of [-stallWidth/2,stallWidth/2])for(const dz of [-stallDepth/2,stallDepth/2]){
      const p=[x+dx,z+dz-skew*dx];
      assert.ok(p[0]>10.64&&inside([court],...p),'outside court at '+p);
      assert.ok(inLibraryCourt(...here(...p))&&!electronicsApron(...here(...p)),'overlap at '+p);
    }
  }
  for(const [x,z] of lawnTrees){
    const [u,v]=rearPoint(x,z);
    assert.ok(occupied.every(b=>Math.abs(b.x-u)>1.81||Math.abs(b.z-v)>3.14));
  }
  for(let t=-45;t<18;t+=.25)assert.ok(covered('paving',8.53,t),'service route at '+t);
  for(const x of [4.28,7.25,10.64])for(const z of [-46.47,-44.88,-33.83,-8.41])
    assert.ok(inLibraryCourt(...here(x,z)),'automatic parking allowed in service lane at '+[x,z]);
});
