import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {Grid,inside} from '../src/geom.js';
import {exterior} from '../src/landmarks/exterior.js';
import {eastGarden,gardenStops,gardenRoute,pads,resin,courtGrass,world} from '../src/landmarks/chemistry-walk-plan.js';
import {walkLevel} from '../src/landmarks/chatham-plan.js';
import {robinsonFront} from '../src/landmarks/robinson-front.js';
import {teachingLabsEast} from '../src/landmarks/teaching-labs-east.js';
import {gardenSeats} from '../src/landmarks/east-garden-seats.js';

function model(){
  const paint=new T.MeshBasicMaterial();
  const buildings={grid:new Grid(),interactions:[]};
  const m=exterior(T,buildings,{paint,brick:paint,panes:paint,soft:paint,timber:paint});
  return {paint,buildings,m};
}

test('East Garden pads meet the resin route and the map stops are on the walking surface',()=>{
  for(const {paving} of pads){
    assert.ok(paving.some(([u,v])=>inside([resin],u,v)),'Gap between paving and resin');
  }
  for(const [u,v] of gardenRoute.slice(1,-1))assert.equal(walkLevel(...eastGarden.xy(u,v)),.131);
  for(const [i,y] of [.131,.093,.093].entries()){
    const [name,x,z]=gardenStops[i];
    assert.equal(walkLevel(x,z),y,name);
  }
  for(const [u,v,y] of [[14.9,71.5,.087],[26,61,.097],[26,76.5,.099],[50,64,undefined],[18,24.7,.086]])
    assert.equal(walkLevel(...eastGarden.xy(u,v)),y);
});

test('Garden has 15 usable seat positions off the through route and outside the Regius lawn',()=>{
  const {m,paint,buildings}=model();
  m.local(...eastGarden.xy(0,0),eastGarden.angle,()=>gardenSeats(T,m,paint));
  const seats=buildings.interactions.map(({point})=>[point.x,point.z]);
  assert.equal(seats.length,15);
  assert.deepEqual(pads.map(({paving})=>seats.filter(p=>inside([world(paving)],...p)).length),[1,3,1,6]);
  for(const p of seats){
    assert.ok(!inside([world(resin)],...p));
    assert.ok(!inside([world(courtGrass)],...p));
  }
  for(const p of world(gardenRoute)){
    assert.ok(!buildings.grid.at(...p).some(item=>inside(item.rings,...p)));
  }
});

test('Laboratory façades, CTL roof, and raised sign pier generate finite mesh data',()=>{
  const {m,paint}=model();
  robinsonFront(T,m,{brick:paint},paint);
  teachingLabsEast(m);
  assert.ok(m.root.children.length>=2);
  for(const mesh of m.root.children){
    for(const [key,a] of Object.entries(mesh.geometry.attributes))
      assert.ok(a.array.every(Number.isFinite),mesh.name+' '+key);
  }
});
