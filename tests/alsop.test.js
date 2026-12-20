import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {Grid,inside} from '../src/geom.js';
import {exterior} from '../src/landmarks/exterior.js';
import {bridgeTables,terrace} from '../src/landmarks/alsop-court.js';
import {yardGate} from '../src/landmarks/alsop-gate.js';
import {west} from '../src/landmarks/alsop-passage.js';
import {more} from '../src/map.js';

test('Alsop gate closes the service lane but leaves the square unobstructed',()=>{
  const grid=new Grid(),model=exterior(T,{grid},{paint:new T.MeshBasicMaterial()});
  model.orient(west);
  const signs=[];
  yardGate(model,west.len+.059,(x,y,z,w,h)=>signs.push({x,y,z,w,h}));
  const blocked=(u,d)=>{
    const [x,z]=west.xy(u,-d);
    return grid.at(x,z).some(b=>b.top>2&&inside(b.rings,x,z));
  };
  for(let u=west.len;u<53.4;u+=.05){
    assert.ok(blocked(u,.48));
    assert.ok(!blocked(u,-.3));
  }
  assert.equal(signs.length,3);
  for(const [i,s] of signs.entries()){
    assert.ok(s.z>-.48&&s.y-s.h/2>0&&s.y+s.h/2<2.6);
    if(i)assert.ok(s.x-s.w/2>signs[i-1].x+signs[i-1].w/2);
  }
});

test('Alsop seats face their tables and clear the walk from the map stop',()=>{
  const buildings={grid:new Grid()};
  const paint=new T.MeshBasicMaterial();
  const model=exterior(T,buildings,{paint});
  model.orient(west);
  terrace(model,{timber:paint},-.56);
  const at=(x,z)=>buildings.grid.at(x,z).filter(b=>inside(b.rings,x,z));
  const seats=buildings.interactions;
  const sheltered=seats.filter(s=>s.point.y>0);
  assert.equal(sheltered.length,24);
  for(const [u,d] of bridgeTables){
    const [x,z]=west.xy(u,-d);
    const group=sheltered.filter(s=>Math.hypot(s.point.x-x,s.point.z-z)<1.5);
    assert.equal(group.length,8);
    for(const s of group){
      assert.ok(Math.abs(s.point.x-x-1.245*Math.sin(s.yaw))<1e-5);
      assert.ok(Math.abs(s.point.z-z-1.245*Math.cos(s.yaw))<1e-5);
    }
  }
  assert.equal(seats.filter(s=>s.point.y<0).length,16*6);
  for(const {point:{x,y,z},yaw} of seats){
    assert.ok(at(x-.72*Math.sin(yaw),z-.72*Math.cos(yaw)).some(b=>b.top>y));
  }
  const [,x,z,a]=more.find(([name])=>name==='Alsop Bridge');
  for(let d=0;d<55;d+=.1){
    for(const r of [-.4,0,.4]){
      assert.equal(at(x-d*Math.sin(a)+r*Math.cos(a),z-d*Math.cos(a)-r*Math.sin(a)).length,0);
    }
  }
});
