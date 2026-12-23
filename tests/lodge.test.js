import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {inside,toPts} from '../src/geom.js';
import {streetName,openPassages} from '../src/streets.js';
import {at,walkLevel} from '../src/landmarks/chatham-plan.js';
import {lodgeId,passage,serviceLane,researchFront} from '../src/landmarks/lodge-plan.js';
import {more} from '../src/map.js';

const data=openPassages(JSON.parse(readFileSync(new URL('../data/liverpool.json',import.meta.url))));
const walls=data.buildings.filter(b=>b.id===lodgeId).map(({rings,h})=>({rings:rings.map(toPts),h}));
const height=(x,z)=>walls.find(({rings})=>inside(rings,x,z))?.h;
const floor=(u,t)=>walkLevel(...at(u,t))??0;

test('Oliver Lodge has a clear through route between the two ground floor wings',()=>{
  const {left,right,north,south,roof}=passage;
  assert.ok(walls.length>1);
  assert.equal(right-left,7.5);
  for(let t=north+.2;t<south;t+=.25){
    for(const u of [left+.15,0,2,right-.15])assert.equal(height(...at(u,t)),undefined);
    for(const u of [left-.2,right+.2])assert.equal(height(...at(u,t)),roof);
    assert.ok(inside([serviceLane],2,t));
    assert.ok(!inside([serviceLane],0,t));
  }
  for(let t=151;t<191;t+=.2){
    assert.ok(inside([serviceLane],1,t));
    assert.equal(height(...at(1,t)),undefined);
  }
  assert.equal(height(...at(-6,150)),3.59);
  assert.equal(height(...at(-20,162)),4.68);
  assert.equal(height(...at(-12,161)),undefined);
  assert.equal(height(...at(22,165)),10.1);
  assert.equal(height(...at(22,182)),12.93);
});

test('Only the east door landing rises above the paving and both approaches are continuous',()=>{
  for(let t=115;t<=196;t+=.05)assert.ok(Math.abs(floor(1.76,t))<.06);
  for(let u=-2;u>=-15;u-=.05)assert.ok(Math.abs(floor(u,160.64)-floor(u-.05,160.64))<.002);
  for(const direction of [-1,1]){
    let previous=floor(4.6,passage.door);
    assert.ok(previous>.15&&previous<.16);
    for(let j=1;j<=140;j++){
      const h=floor(4.6,passage.door+j*.05*direction);
      assert.ok(h<=previous&&previous-h<.016);
      previous=h;
    }
    assert.equal(previous,floor(1.76,passage.door));
  }
});

test('Physics and Surface Science have distinct reachable map destinations on the correct walls',()=>{
  for(const [number,name] of [['208','Oliver Lodge Building'],['210','Surface Science Research Centre']]){
    const [label,x,z,yaw]=more.find(s=>s[5]?.split(' ').includes(number));
    assert.equal(label,name);
    assert.equal(height(x,z),undefined);
    assert.equal(streetName(x,z),name);
    const [a,b]=researchFront.slice(3,5);
    const [X,Z]=number==='208'?at(passage.right,passage.door):at((a[0]+b[0])/2,(a[1]+b[1])/2);
    const d=Math.hypot(X-x,Z-z);
    assert.ok(Math.abs(X-x+Math.sin(yaw)*d)<.6);
    assert.ok(Math.abs(Z-z+Math.cos(yaw)*d)<.6);
  }
});
