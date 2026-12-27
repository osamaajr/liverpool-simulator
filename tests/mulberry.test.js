import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {inside,toPts} from '../src/geom.js';
import {openPassages,streetName} from '../src/streets.js';
import {sportsTrees} from '../src/landmarks/sports-ground.js';
import {lotCars,laneCars,aisle,mulberryTrees,mulberryStops,garden,hallHeight} from '../src/landmarks/mulberry-plan.js';

const plan=openPassages(JSON.parse(readFileSync('data/liverpool.json')));
const cars=[...lotCars.get(42729334),...lotCars.get(24729848),...laneCars];
function extent([x,z,a,i],u,v){
  const c=Math.cos(a),s=Math.sin(a);
  return Math.abs((u-x)*c-(v-z)*s)<(i%3===0?1.94:2.21)+.08&&Math.abs((u-x)*s+(v-z)*c)<1.01;
}

test('The garden, service lane and car parks share unblocked destinations',()=>{
  const buildings=plan.buildings.map(b=>b.rings.map(toPts));
  for(const [title,x,z] of mulberryStops){
    assert.ok(inside([plan.edge],x,z),title);
    assert.ok(!buildings.some(r=>inside(r,x,z)),title);
    assert.ok(!cars.some(c=>extent(c,x,z)),title);
  }
  const [,x,z]=mulberryStops.find(([title])=>title.endsWith('Garden'));
  assert.ok(inside([garden],x,z));
  assert.equal(streetName(x,z),'Mulberry Court');
  for(const id of ['w1509755885','w1509755886']){
    assert.equal(plan.buildings.find(b=>b.id===id).h,hallHeight);
  }
});
test('The west and east rows leave the junction and the zebra clear',()=>{
  for(const [x,z] of [...mulberryTrees,...toPts(sportsTrees)]){
    assert.ok(!cars.some(c=>extent(c,x,z)),`Tree in a vehicle at ${x},${z}`);
  }
  for(let i=-32;i<48;i+=.25)for(const z of [-1.45,0,1.45])
    assert.ok(!cars.some(c=>extent(c,...aisle.xy(i,z))));
  for(let i=0;i<106;i+=.25)for(const x of [-2,0,2])
    assert.ok(!cars.some(c=>extent(c,...aisle.xy(x,i))));
  for(let i=-8;i<4;i+=.15)assert.ok(!cars.some(c=>extent(c,...aisle.xy(i,53))));
});
test('No two parked bodies overlap in the opposing or angled rows',()=>{
  for(const [j,[x,z,a,i]] of cars.entries()){
    const c=Math.cos(a),s=Math.sin(a);
    for(const u of [-1,0,1])for(const v of [-.9,.9]){
      const k=u*(i%3===0?1.94:2.21);
      const others=cars.filter((p,index)=>index!==j&&extent(p,x+k*c+v*s,z-k*s+v*c));
      assert.equal(others.length,0,`Vehicle ${j} overlaps ${JSON.stringify(others)}`);
    }
  }
});
