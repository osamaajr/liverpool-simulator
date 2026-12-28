import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {inside,toPts} from '../src/geom.js';
import {paddingtonPlan,villageIds,collegeId,hotelId,heights,garage,smith,plazaSteps,collegeFlight,collegeApron,
  villageFloor,onNmrLawn,collegePlan,hotelPlan,villageTrees} from '../src/landmarks/paddington-plan.js';

const source=JSON.parse(readFileSync('data/liverpool.json','utf8'));
const data=paddingtonPlan(source);
const find=id=>data.buildings.find(b=>b.id===id);

test('the village includes the complete car park and keeps the Smithdown Lane route clear',()=>{
  for(const id of villageIds){
    assert.equal(data.buildings.filter(b=>b.id===id).length,1);
    assert.equal(find(id).h,heights[id]);
  }
  for(const corner of garage)assert.ok(inside([data.edge],...corner));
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

test('the Kaplan landing descends to the eastern path and leaves a level bypass',()=>{
  const [x,z,a,w,n]=collegeFlight;
  const at=(d,u=0)=>villageFloor(x+Math.cos(a)*u-Math.sin(a)*d,z-Math.sin(a)*u-Math.cos(a)*d)??0;
  for(let i=0;i<=20;i++){
    const d=2.04+(collegeApron-2.04)*i/20;
    assert.ok(Math.abs(at(d)-.153*n*(1-i/20))<1e-8);
    assert.equal(at(d,-w/2-.5),0);
  }
});
