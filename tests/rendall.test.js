import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from 'three';
import {exterior} from '../src/landmarks/exterior.js';
import {rendallBuilding} from '../src/landmarks/rendall.js';
import {inside,toPts} from '../src/geom.js';
import {openPassages,streetName} from '../src/streets.js';
import {rendall,yard,rendallId,lane,links,rect,world,terraceWings,yardPaving,bedfordCars,yardTrees} from '../src/landmarks/rendall-plan.js';

const data=openPassages(JSON.parse(readFileSync('data/liverpool.json','utf8')));
const building=data.buildings.find(b=>b.id===rendallId);
test('All Rendall glass and cladding stays inside the two-storey envelope',()=>{
  const mat={paint:new T.MeshLambertMaterial(),panes:new T.MeshLambertMaterial(),
    brick:new T.MeshLambertMaterial(),soft:new T.MeshBasicMaterial()};
  const m=exterior(T,{grid:{add(){}}},mat);
  rendallBuilding(T,m,mat,{sign(){}});
  assert.ok(m.root.children.some(o=>o.material===mat.panes));
  for(const {geometry:g} of m.root.children){
    g.computeBoundingBox();
    const {min,max}=g.boundingBox;
    assert.ok(min.y>-.2&&max.y<10.5&&min.x> -1&&max.x<41.5&&min.z> -1&&max.z<49.5);
  }
});
test('The Rendall east passage connects to the court and the other three wings stay solid',()=>{
  const blocked=(x,z)=>inside(building.rings.map(toPts),...rendall.xy(x,z));
  assert.ok(blocked(6,29.31)&&blocked(26,9)&&blocked(26,39)&&blocked(38,19));
  for(let x=13.5;x<44;x+=.2){
    assert.ok(!blocked(x,29.31));
    assert.ok(yardPaving.some(p=>inside(p.rings.map(toPts),...rendall.xy(x,29.31))));
  }
  assert.equal(streetName(...rendall.xy(26,29.31)),'Rendall Courtyard');
  assert.equal(streetName(...rendall.xy(78,-6)),'Garstang Museum');
});
test('South terrace wings and trees stay clear of the path from Chatham to Bedford Street South',()=>{
  const obstacles=terraceWings.map(([x,X,z])=>world(rect(x,-13,X,z)));
  const clear=(x,z)=>!obstacles.some(r=>inside([r],...rendall.xy(x,z)));
  for(let x=0;x<=101;x+=.1)for(const d of [-1,0,1])assert.ok(clear(x,lane+d));
  for(const x of links)assert.ok(clear(x,-4.36));
  const blocks=data.buildings.map(b=>b.rings.map(toPts));
  for(const [x,z] of [...bedfordCars,...yardTrees]){
    const [u,v]=yard(x,z);
    assert.ok(!blocks.some(b=>inside(b,x,z))&&clear(u,v),u+', '+v);
    if(u>0)assert.ok(Math.abs(v-lane)>1.47);
    assert.ok(Math.hypot(x-rendall.xy(u,v)[0],z-rendall.xy(u,v)[1])<1e-7);
  }
});
