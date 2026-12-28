import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {Grid,inside,toPts} from '../src/geom.js';
import {exterior} from '../src/landmarks/exterior.js';
import {hotelGate} from '../src/landmarks/paddington-yards.js';
import {roofPads} from '../src/relief-mesh.js';
import {paddingtonPlan,villageIds,collegeId,hotelId,heights,garage,smith,plazaSteps,landingDepth,square,squareBeds,
  villageFloor,onNmrLawn,collegePlan,hotelPlan,villageTrees,hotelDrive} from '../src/landmarks/paddington-plan.js';

const source=JSON.parse(readFileSync('data/liverpool.json','utf8'));
const data=paddingtonPlan(source);
const find=id=>data.buildings.find(b=>b.id===id);

test('Grove Street has a clear drive past the lamps and a lifting hotel gate in both directions',()=>{
  const {surface,lights}=hotelDrive;
  for(const [x,z] of lights)assert.ok(!inside([surface],x,z-.9));
  const buildings={grid:new Grid()};
  hotelGate(exterior(T,buildings,{paint:new T.MeshLambertMaterial()}));
  const blocked=(x,z)=>buildings.grid.at(x,z).some(b=>inside(b.rings,x,z));
  const tick=buildings.parkingArms[0];
  for(const side of [-1,1]){
    assert.ok(blocked(395,-36.02));
    const car=new T.Vector3(395+side*5,0,-36.02+side*.765);
    for(let i=0;i<65;i++)tick(1/60,car,{activity:'car',speed:0,yaw:0},null);
    for(let x=377;x<=420;x+=.5)for(const d of [-2.5,0,2.5]){
      const z=-36.02+.153*(x-395)+d;
      assert.ok(inside([surface],x,z)&&!blocked(x,z),`blocked at ${x}, ${z}`);
    }
    assert.ok(blocked(395-.47,-36.02+3.06),'post stays solid');
    for(let i=0;i<150;i++)tick(1/60,new T.Vector3(),{},null);
  }
  assert.ok(blocked(395,-36.02));
});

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

test('the Novotel cantilever stays level over the sloping forecourt',()=>{
  const hotel=find(hotelId),{tower,axis}=hotelPlan(hotel.footprint);
  const rings=hotel.rings.map(toPts),zs=rings[0].map(p=>p[1]);
  const pad=roofPads({x0:380,z0:-90,x1:450,z1:-30,shift:(x,z)=>.03*x-.05*z},
    [{rings,h:hotel.h,box:[390,Math.min(...zs),440,Math.max(...zs)],
      roofOutline:hotel.footprint,roofLift:1.5}]);
  for(const pt of [...tower,axis.xy(.1,8),axis.xy(4.8,13)])
    assert.ok(Math.abs(pad(...pt)-1.5)<1e-6,String(pt));
  assert.ok(pad(385,-65)>2);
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
