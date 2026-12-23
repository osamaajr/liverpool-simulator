import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {area,Grid,inside,toPts} from '../src/geom.js';
import {arcade,arcadeTables} from '../src/landmarks/alsop-arcade.js';
import {alsopGround} from '../src/landmarks/alsop.js';
import {crownLawns,crownPaths} from '../src/landmarks/crown-garden-plan.js';
import {crownPlan,crownIds} from '../src/landmarks/crown-place.js';
import {exterior,line} from '../src/landmarks/exterior.js';
import {stops,more} from '../src/map.js';
import * as T from 'three';

const data=JSON.parse(readFileSync('data/liverpool.json','utf8'));
test('Crown Place steps in height without bridging its courtyards',()=>{
  for(const [index,id] of crownIds.entries()){
    const ring=toPts(data.buildings.find(b=>b.id===id).rings[0]);
    const plan=crownPlan(index,ring);
    for(let i=0;i<ring.length;i++){
      const faces=plan.walls.filter(w=>w.i===i);
      const w=line(ring[i],ring[(i+1)%ring.length]).len;
      assert.ok(faces.every(f=>f.frame.len>.01));
      assert.ok(Math.abs(faces.reduce((s,f)=>s+f.frame.len,0)-w)<1e-6);
    }
    if(index===3){assert.equal(plan.top,plan.base);continue}
    assert.ok(plan.top>plan.base);
    assert.ok(Math.abs(area(plan.upper))<Math.abs(area(ring)));
    for(const [a,b] of plan.returns){
      const cut=line(a,b);
      for(let x=.01;x<cut.len;x+=.1)assert.ok(inside([ring],...cut.xy(x,0)),id+' roof at '+x);
    }
  }
});

test('Crown Place reception and Grove Street have distinct stepped elevations',()=>{
  const plan=i=>crownPlan(i,toPts(data.buildings.find(b=>b.id===crownIds[i]).rings[0]));
  const reception=plan(0),grove=plan(2);
  const front=reception.walls.filter(w=>w.i===13);
  assert.deepEqual(front.map(w=>w.rows),[6,8]);
  assert.ok(Math.abs(front[0].frame.len-14.18)<.001);
  assert.ok(inside([reception.upper],227,96));
  assert.ok(!inside([reception.upper],205,91));
  assert.deepEqual(grove.walls.filter(w=>w.i===0).map(w=>w.rows),[9,6]);
  assert.ok(inside([grove.upper],332,60));
  assert.ok(!inside([grove.upper],336,75));
});

test('Crown Place arrivals land on the paths shared by the map and model',()=>{
  for(const title of ['Crown Place','Crown Place · Reception','Crown Place · Gardens','Central Teaching Hub']){
    const [,x,z]=[...stops,...more].find(([n])=>n===title);
    assert.ok(crownPaths.some(([,,r])=>inside([r],x,z)),title+' misses paving');
    assert.ok(!crownLawns.some(r=>inside([r],x,z)),title+' in planting');
  }
  for(const [x,z] of [[273,62],[276,78],[273,92]])assert.ok(crownLawns.some(r=>inside([r],x,z)));
});

test('The shop walls and tables leave the middle of Alsop Arcade open',()=>{
  const walls=alsopGround.map(toPts);
  const buildings={grid:new Grid()};
  const model=exterior(T,buildings,{paint:new T.MeshBasicMaterial()});
  model.orient(arcade);
  arcadeTables(model);
  assert.equal(buildings.interactions.length,12);
  const at=(u,v)=>{
    const [x,z]=arcade.xy(u,v);
    return inside(walls,x,z)||buildings.grid.at(x,z).some(b=>inside(b.rings,x,z));
  };
  for(let z=1.1;z>=-9.91;z-=.1)for(const x of [11.5,11.96,12.42])assert.ok(!at(x,z));
  for(const p of [[7,-2.9],[17,-2.87],[11.96,-10.7],[10.61,-5.49]])assert.ok(at(...p));
  const [,x,z,yaw]=more.find(([n])=>n==='Alsop Arcade');
  const end=arcade.xy(11.96,-9);
  assert.ok(Math.abs(Math.sin(yaw)*(end[1]-z)-Math.cos(yaw)*(end[0]-x))<.48);
});

test('The Brownlow Hill stop accounts for the third-person camera offset',()=>{
  const [,x,z,yaw,pitch]=more.find(([n])=>n==='Brownlow Hill · Peach Street');
  const d=4.15*Math.cos(pitch);
  assert.ok(Math.hypot(x+d*Math.sin(yaw)-142.1433,z+d*Math.cos(yaw)-42.2503)<.06);
  assert.ok(Math.abs(-yaw*180/Math.PI-112.99)<.03);
});
