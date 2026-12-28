import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {inside,toPts} from '../src/geom.js';
import {paddingtonPlan,villageIds,collegeId,hotelId,heights,garage,smith,plazaSteps,landingDepth,square,squareBeds,
  villageFloor,onNmrLawn,collegePlan,hotelPlan,villageTrees} from '../src/landmarks/paddington-plan.js';

const source=JSON.parse(readFileSync('data/liverpool.json','utf8'));
const data=paddingtonPlan(source);
const find=id=>data.buildings.find(b=>b.id===id);

test('the full car park remains as scenery outside the Smithdown Lane route',()=>{
  for(const id of villageIds){
    assert.equal(data.buildings.filter(b=>b.id===id).length,1);
    assert.equal(find(id).h,heights[id]);
  }
  for(const corner of garage)assert.ok(!inside([data.edge],...corner));
  const walls=data.buildings.map(b=>b.rings.map(toPts));
  for(let i=0;i<=140;i++){
    const [x,z]=smith.xy(i,0);
    assert.ok(inside([data.edge],x,z));
    assert.ok(!walls.some(rings=>inside(rings,x,z)),`building at ${i} m`);
    assert.ok(!villageTrees.some(([u,v])=>Math.hypot(x-u,z-v)<3.2),`tree at ${i} m`);
  }
});

test('Kaplan’s glazed corner and the Novotel overhang allow walking underneath',()=>{
  const college=find(collegeId),hotel=find(hotelId);
  const {high}=collegePlan(college.footprint);
  assert.ok(inside([high],405.6,30.3));
  assert.ok(!inside(college.rings.map(toPts),405.6,30.3));
  assert.ok(inside(college.rings.map(toPts),418,46));
  const {tower,axis}=hotelPlan(hotel.footprint);
  assert.ok(inside([tower],...axis.xy(2,8)));
  assert.ok(!inside(hotel.rings.map(toPts),...axis.xy(2,8)));
  assert.ok(inside(hotel.rings.map(toPts),...axis.xy(8,8)));
});

test('plaza staircases match the treads and end at pavement level',()=>{
  for(const [x,z,a,w,n] of plazaSteps){
    const height=(v,u=0)=>villageFloor(x+Math.sin(a)*v+Math.cos(a)*u,z+Math.cos(a)*v-Math.sin(a)*u);
    assert.equal(height(-1.3),.153*n);
    const grade=(X,Z)=>.12+.01*(Z-z)+.02*(X-x);
    for(let j=0;j<n;j++){
      const v=-.78+.331*j,X=x+Math.sin(a)*v,Z=z+Math.cos(a)*v;
      assert.ok(Math.abs(villageFloor(X,Z,grade)-grade(X,Z)-.153*(n-j))<1e-8);
    }
    for(let j=0;j<n;j++)assert.equal(height(-.78+.331*j),.153*(n-j));
    assert.equal(height(-.78+.331*n),undefined);
    assert.equal(height(0,w/2+.01),undefined);
  }
});

test('The Grove Street diagonal walk stays clear of automatic tree placement',()=>{
  assert.ok(onNmrLawn(341.76,-3.93));
  assert.ok(!onNmrLawn(357.45,-95.88));
});

test('both landings meet the side path continuously across their full widths',()=>{
  for(const [x,z,a,w,n,apron] of plazaSteps){
    const at=(d,u)=>villageFloor(x+Math.cos(a)*u-Math.sin(a)*d,z-Math.sin(a)*u-Math.cos(a)*d)??0;
    for(let i=0;i<=20;i++){
      const d=landingDepth+(apron-landingDepth)*i/20;
      for(const u of [-w/2+.1,0,w/2-.1])assert.ok(Math.abs(at(d,u)-.153*n*(1-i/20))<1e-8);
      assert.equal(at(d,-w/2-.5),0);
      assert.equal(at(d,w/2+.5),0);
    }
    assert.equal(at(apron+.01,0),0);
  }
});

test('the forecourt trees sit in their planters, leaving the gap to Kaplan open',()=>{
  for(const [i,bed] of squareBeds.entries()){
    assert.ok(bed.every(([x,z])=>inside([square],x,z)));
    assert.equal(villageTrees.filter(([x,z])=>inside([bed],x,z)).length,i===0?2:1);
  }
  for(let z=13;z<29;z+=.5)assert.ok(!inside(squareBeds,432,z));
});
