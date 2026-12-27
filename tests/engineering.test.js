import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {toPts,inside} from '../src/geom.js';
import {labPlan,toStreet} from '../src/landmarks/brownlow-plan.js';
import {line} from '../src/landmarks/exterior.js';
import {whelan,thompsonGround,arch,courtPlanting,engineeringCars,brodieEast,canopyReach,entryCentre,approach,yard,workshopCourt} from '../src/landmarks/engineering-plan.js';

const buildings=JSON.parse(readFileSync(new URL('../data/liverpool.json',import.meta.url))).buildings;
const footprint=id=>toPts(buildings.find(b=>b.id===id).rings[0]);
const tower=footprint('w42733258'),thompson=toPts(thompsonGround);
const walls=[whelan,thompson,tower,footprint('w264210365'),footprint('w1037383969'),toPts(toStreet(labPlan))];
const free=(x,z)=>walls.every(w=>!inside([w],x,z));

test('The Whelan link leaves a continuous opening between the two ground footprints',()=>{
  const opening=line(...arch);
  for(let d=0;d<=16;d+=.25){
    for(const x of [-1,0,1])assert.ok(free(...opening.xy(opening.len/2+x-.036*d,-d)));
  }
  assert.equal(inside([whelan],-43,-30),true);
  assert.equal(inside([thompson],-34,-30),true);
});

test('Engineering car bays and garden trees are outside the surrounding buildings',()=>{
  const spaces=engineeringCars.map(([x,z,a,i])=>{
    const r=i%3===0?1.94:2.21;
    return [[-r,-.91],[r,-.91],[r,.91],[-r,.91]].map(([u,v])=>
      [x+u*Math.cos(a)+v*Math.sin(a),z-u*Math.sin(a)+v*Math.cos(a)]);
  });
  for(const [i,car] of spaces.entries())for(const [x,z] of car){
    assert.ok(free(x,z),'Bay '+i+' clear of walls');
    assert.ok(inside([approach],x,z)||inside([yard],x,z)||inside([workshopCourt],x,z),'Bay '+i+' on paving');
    for(const [j,other] of spaces.entries())if(j!==i)assert.ok(!inside([other],x,z));
  }
  for(const [x,z] of courtPlanting)assert.ok(free(x,z));
  for(let d=.02;d<=4;d+=.1){
    const [x,z]=brodieEast.xy(entryCentre,d);
    assert.ok(free(x,z)&&spaces.every(car=>!inside([car],x,z)));
  }
});

test('Open-air walk beside Brodie and car-free rear service court',()=>{
  for(const [x,z] of engineeringCars)assert.ok(!inside([yard],x,z));
  for(let t=entryCentre-7.63;t<=entryCentre+7.63;t+=.1){
    for(const offset of [.08,1,1.58])assert.ok(free(...brodieEast.xy(t,canopyReach+offset)));
  }
});
