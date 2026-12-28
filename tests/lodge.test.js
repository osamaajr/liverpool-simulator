import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {inside,toPts} from '../src/geom.js';
import {streetName,openPassages} from '../src/streets.js';
import {at,walkLevel} from '../src/landmarks/chatham-plan.js';
import {exterior} from '../src/landmarks/exterior.js';
import {lodgeId,passage,serviceLane,researchFront,artsReturns,artsYard} from '../src/landmarks/lodge-plan.js';
import {arts} from '../src/landmarks/terrace-plan.js';
import {terraceRoofs} from '../src/landmarks/terrace-roofs.js';
import {more} from '../src/map.js';

const data=openPassages(JSON.parse(readFileSync(new URL('../data/liverpool.json',import.meta.url))));
const walls=data.buildings.filter(b=>b.id===lodgeId).map(({rings,h})=>({rings:rings.map(toPts),h}));
const height=(x,z)=>walls.find(({rings})=>inside(rings,x,z))?.h;
const floor=(u,t)=>walkLevel(...at(u,t))??0;

test('Both rear wings meet the Arts terrace and leave a paved route around the labs',()=>{
  const terrace=data.buildings.find(b=>b.id==='w274228064').rings.map(toPts);
  for(const {ring:[[a,n],[b],[,s]],h} of artsReturns){
    for(const u of [a+.15,(a+b)/2,b-.15]){
      assert.equal(height(...at(u,n+.12)),h);
      assert.equal(height(...at(u,s-.06)),h);
      assert.ok(inside(terrace,...at(u,s-.06)));
    }
  }
  // The grass shader reads the terrain layer, independently of the mesh.
  const paving=data.areas.filter(a=>a.k==='paving').map(a=>a.rings.map(toPts));
  const route=[[-69,106],[-69,159.79],[-41.5,159.79],[-41.5,165.18],
    [-35.55,165.18],[-35.55,166.76],[-14.13,166.76],[-14.13,160]];
  for(let j=1;j<route.length;j++){
    const [a,b]=route[j-1],[x,z]=route[j];
    const count=Math.ceil(Math.hypot(x-a,z-b)*4);
    for(let k=0;k<=count;k++){
      const u=a+(x-a)*k/count,t=b+(z-b)*k/count;
      assert.ok(inside([artsYard],u,t));
      assert.ok(paving.some(rings=>inside(rings,...at(u,t))));
      assert.equal(height(...at(u,t)),undefined);
      assert.ok(!inside(terrace,...at(u,t)));
    }
  }
});

test('The Arts attic closes down to the rear deck and the west return has a hipped roof',()=>{
  const paint=new T.MeshBasicMaterial(),mat={paint,brick:paint,slate:paint};
  const model=exterior(T,{},mat);
  terraceRoofs(T,model,mat);
  const ray=new T.Raycaster();
  for(const u of [11,24,46,57]){
    const [x,z]=arts.xy(u,-16),[X,Z]=arts.xy(u,-6);
    ray.set(new T.Vector3(x,12.29,z),new T.Vector3(X-x,0,Z-z).normalize());
    const wall=ray.intersectObject(model.root,true)[0];
    assert.ok(wall&&wall.distance<6,'gap under roof at '+u);
  }
  function top(u,t){
    const [x,z]=at(u,t);
    ray.set(new T.Vector3(x,22,z),new T.Vector3(0,-1,0));
    return ray.intersectObject(model.root,true)[0]?.point.y;
  }
  const ridge=top(-61.73,168);
  assert.ok(ridge>artsReturns[1].h+1.6);
  for(const p of [[-61.73,162.44],[-64.45,168],[-59.08,168]]){
    assert.ok(top(...p)<ridge-1);
  }
  assert.equal(top(-55,160),undefined);
});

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
