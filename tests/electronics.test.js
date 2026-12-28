import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {inside,toPts} from '../src/geom.js';
import {openPassages,streetName} from '../src/streets.js';
import {blockB,electronicsLink,entryU,storeU,frontage,localPoint,electronicsTrees,
  electronicsApron,bays,rearLevel,rampHeight,rampDepth} from '../src/landmarks/electronics-plan.js';

const data=openPassages(JSON.parse(readFileSync('data/liverpool.json','utf8')));
const blocks=data.buildings.filter(b=>b.id===blockB||b.id===electronicsLink);
const at=(u,v)=>blocks.filter(b=>inside(b.rings.map(toPts),...frontage.xy(u,v)));

test('Block B has a shallow street range, higher west hall and lower workshops',()=>{
  assert.equal(blocks.length,6);
  for(const [u,v,h] of [[1,-3,14.59],[30,-10,14.59],[6,-38,10.76],[18,-30,3.06],[23,-26,4.27],[56,-43,4.76]]){
    assert.deepEqual(at(u,v).map(b=>b.h),[h]);
    const [a,b]=localPoint(...frontage.xy(u,v));
    assert.ok(Math.hypot(u-a,v-b)<1e-7);
  }
  assert.equal(at(1,-30).length,0);
  assert.equal(streetName(...frontage.xy(61,-25)),'Electrical Engineering · Block B');
  assert.equal(streetName(...frontage.xy(70,-11)),'Brownlow Hill · service yard');
});

test('the link crosses above head height and the lane remains open all the way to the loading bay',()=>{
  const span=at(-3.2,-4.25);
  assert.equal(span.length,1);
  assert.equal(span[0].id,electronicsLink);
  assert.equal(span[0].minHeight,4.47);
  for(let v=-53;v<4;v+=.3){
    assert.ok(at(-3.2,v).every(b=>b.minHeight>3));
    if(v< -11)assert.equal(at(61.6,v).length,0);
  }
  for(const [x,z] of electronicsTrees)assert.ok(!blocks.some(b=>inside(b.rings.map(toPts),x,z)));
});

test('the rear doors have separate clear approaches and only the central door has a slope',()=>{
  for(let j=0;j<=20;j++){
    const v=-46.48-rampDepth*j/20;
    const h=rearLevel(...frontage.xy(entryU,v))??0;
    assert.ok(Math.abs(h-rampHeight*(1-j/20))<1e-6);
    assert.equal(rearLevel(...frontage.xy(storeU,v)),undefined);
  }
  for(const [u,v] of bays){
    assert.ok(electronicsApron(...frontage.xy(u,v)));
    assert.ok(Math.abs(u-storeU)>2.62&&Math.abs(u-entryU)>2.8&&Math.abs(u-61.7)>4);
    assert.equal(at(u,v).length,0);
    for(const [x,z] of electronicsTrees){
      const [a,b]=localPoint(x,z);
      assert.ok(Math.abs(a-u)>1.52||Math.abs(b-v)>2.52);
    }
  }
  assert.ok(!electronicsApron(...frontage.xy(29,-62)));
});
