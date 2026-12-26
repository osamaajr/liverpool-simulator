import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {inside,toPts} from '../src/geom.js';
import {at,brownlowLots,brownlowTrees,rows} from '../src/landmarks/brownlow-street-plan.js';
import {streetName} from '../src/streets.js';

const campus=JSON.parse(readFileSync(new URL('../data/liverpool.json',import.meta.url)));
const walls=campus.buildings.filter(b=>b.rings[0].some((x,i,r)=>!(i%2)&&x> -190&&x< -50&&r[i+1]> -246&&r[i+1]<30))
  .map(b=>b.rings.map(toPts));
const cars=[...brownlowLots.values()].flat();
const outlines=cars.map(([x,z,yaw,k])=>{
  const c=Math.cos(yaw),s=Math.sin(yaw),h=k%3?2.24:1.96;
  return [[-h,-.921],[h,-.921],[h,.921],[-h,.921]].map(([u,v])=>[x+u*c+v*s,z-u*s+v*c]);
});

test('Brownlow visitor bays and both side courts clear the buildings and each other',()=>{
  for(const [i,outline] of outlines.entries()){
    for(const point of [...outline,cars[i].slice(0,2)]){
      assert.ok(!walls.some(w=>inside(w,...point)),'car in building at '+point);
      assert.ok(!outlines.some((r,j)=>j!==i&&inside([r],...point)),'overlap at '+point);
    }
    for(const [x,z] of brownlowTrees)assert.ok(!inside([outline],x,z),'tree in parking bay');
  }
  for(const [x,z] of brownlowTrees)assert.ok(!walls.some(w=>inside(w,x,z)),'tree in building at '+[x,z]);
});
test('Brownlow Street stays continuous between Pembroke Place and the Brodie turn',()=>{
  for(let z=-239;z< -15;z+=.29){
    assert.equal(streetName(...at(z)),'Brownlow Street');
    for(const offset of [-2,0,2]){
      const [x,v]=at(z,offset);
      assert.ok(!outlines.some(r=>inside([r],x,v)),'car in travel lane at '+z);
      assert.ok(!walls.some(w=>inside(w,x,v)),'wall in travel lane at '+z);
    }
  }
  for(const [z,pitch,d,skew,slots] of rows){
    assert.ok(pitch/Math.hypot(1,skew)>2.26);
    for(const [i,k] of slots.entries()){
      const [x,v]=at(z+pitch*i,d);
      assert.equal(cars.some(([X,Z])=>Math.hypot(X-x,Z-v)<.01),k>=0);
    }
  }
});
