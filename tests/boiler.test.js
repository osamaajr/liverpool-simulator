import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {inside,toPts} from '../src/geom.js';
import {courtCars,rows,bay,cornerBed,cornerTree,entrance,turn,apron,court,wardBody,link}
  from '../src/landmarks/boiler-plan.js';

const data=JSON.parse(readFileSync(new URL('../data/liverpool.json',import.meta.url)));
const footprint=id=>toPts(data.buildings.find(b=>b.id===id).rings[0]);
const block=footprint('w264210361'),plant=footprint('w42737358');

test('Only the low link occupies the passage between the two courts',()=>{
  const upper=wardBody(block);
  assert.equal(upper.length,block.length-2);
  for(const u of [2,10,18]){
    assert.ok(inside([block],...link.xy(u,0)));
    assert.ok(!inside([upper],...link.xy(u,0)));
  }
  assert.ok(inside([upper],2.83,-171.3));
});

test('Every rear court car fits a distinct marked bay clear of both walls',()=>{
  const bays=[];
  for(const row of rows)for(let j=0;j<row.n;j++){
    bays.push([bay(row,j,0),bay(row,j+1,0),bay(row,j+1,4.76),bay(row,j,4.76)]);
  }
  const used=new Set();
  assert.equal(courtCars.length,14);
  for(const [x,z,a] of courtCars){
    const slot=bays.find(b=>inside([b],x,z));
    assert.ok(slot&&!used.has(slot));
    used.add(slot);
    for(const u of [-2.215,2.215])for(const v of [-.91,.91]){
      const corner=[x+u*Math.cos(a)+v*Math.sin(a),z-u*Math.sin(a)+v*Math.cos(a)];
      assert.ok(inside([slot],...corner));
      for(const wall of [block,plant,apron])assert.ok(!inside([wall],...corner));
    }
  }
  for(let v=1;v<28;v+=.25)for(const u of [-2,0,2])assert.ok(inside([apron],...court(u,v)));
});

test('The turn meets the Ashton entrance and the tree stays behind the kerb',()=>{
  assert.ok(inside([cornerBed],...cornerTree));
  assert.ok(!inside([entrance],...cornerTree));
  assert.deepEqual(turn.slice(3,5),entrance.slice(2,4));
  const points=[[14.72,-124.2],[15,-129.45],[22.15,-129.73],[48,-131.48]];
  for(let j=1;j<points.length;j++){
    const [x,z]=points[j-1],[X,Z]=points[j];
    for(let i=0;i<=100;i++){
      const p=[x+(X-x)*i/100,z+(Z-z)*i/100];
      assert.ok(inside([turn],...p)||inside([entrance],...p));
    }
  }
});
