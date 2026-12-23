import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {inside,toPts} from '../src/geom.js';
import {at,offset,station,walkLevel} from '../src/landmarks/chatham-plan.js';
import {tower,towerEntry as e,platform,halfLevel,courtLevel,towerBays,
  towerCars,towerCourt,courtTrees,storeRoof} from '../src/landmarks/chadwick-tower-plan.js';
import {openPassages,streetName} from '../src/streets.js';
import {more} from '../src/map.js';

const data=openPassages(JSON.parse(readFileSync(new URL('../data/liverpool.json',import.meta.url))));
const floor=(u,t)=>walkLevel(...at(u,t));
const close=(a,b)=>assert.ok(Math.abs(a-b)<.00001,a+' differs from '+b);

test('Chadwick Tower occupies the raised block over the lane and clears Oliver Lodge',()=>{
  const blocks=data.buildings.filter(b=>b.id===tower.id);
  assert.equal(blocks.length,1);
  const [{rings,h,minHeight,name}]=blocks;
  assert.equal(name,'Chadwick Tower');
  assert.equal(minHeight,tower.soffit);
  assert.equal(h,tower.roof);
  assert.ok(h>31&&h<32&&minHeight>4.5);
  for(const [u,t] of [[-34.76,99.4],[-21.65,117.83],[-28,113]])assert.ok(inside(rings.map(toPts),...at(u,t)));
  assert.ok(!inside(rings.map(toPts),...at(-28,119)));
  assert.ok(storeRoof.north>tower.south&&storeRoof.south<130);
  assert.equal(streetName(...at(-28,113)),'Chadwick Tower');
  assert.equal(streetName(...at(-16,113)),'Chesnut Street');
  assert.equal(streetName(...at(-48,108)),'Car Park 13.5');
});

test('The return ramp has a level turn and meets the same landing as all three steps',()=>{
  const low=(e.divider+e.rampRight)/2,high=(e.divider+e.rampLeft)/2;
  close(floor(low,107.16),courtLevel);
  close(floor(high,107.16),platform);
  close(floor(e.door,106.94),platform);
  for(let t=110.43;t<112.04;t+=.07){
    for(let u=e.rampLeft+.1;u<e.rampRight;u+=.1)close(floor(u,t),halfLevel);
  }
  let previous=courtLevel;
  for(const u of [low,high])for(let j=0;j<=100;j++){
    const y=floor(u,e.head+(e.turn-e.head)*(u===low?j:100-j)/100);
    assert.ok(y>=previous-1e-8&&y-previous<.002);
    previous=y;
  }
  close(previous,platform);
  for(const u of [-32,e.door,-24.02]){
    const levels=[110.62,110.23,109.93,109.61].map(t=>Math.round(1000*floor(u,t)));
    assert.deepEqual(levels,[44,164,284,404]);
  }
  close(floor(-20,113),courtLevel);
  assert.equal(floor(0,113),undefined);
});

test('Blue Badge bays and parked vehicles stay off the through route and map arrivals',()=>{
  assert.equal(towerBays.filter(b=>b.badge).length,4);
  for(const {u,t,width,depth,badge} of towerBays){
    if(badge){assert.equal(width,2.5);assert.equal(depth,5.2)}
    assert.ok(inside([towerCourt],u,t));
    assert.ok(t+depth/2<=111.4||t-depth/2>=116.4);
  }
  assert.equal(towerCars.length,towerBays.filter(b=>b.car!=null).length);
  for(const [u,t,,car] of towerCars){
    assert.ok(towerBays.some(b=>b.u===u&&b.t===t&&b.car===car));
    assert.ok(Math.abs(t-113.5)>3.5);
  }
  for(const title of ['Chadwick Tower','Chadwick Tower Court','Car Park 13.5']){
    const [,x,z]=more.find(([name])=>name===title);
    const u=offset(x,z),t=station(x,z);
    assert.ok(t>112.6&&t<114);
    for(const [a,b,w,d] of courtTrees)assert.ok(Math.abs(u-a)>w/2+.4||Math.abs(t-b)>d/2+.4);
  }
});
