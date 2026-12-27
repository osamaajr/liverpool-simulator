import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {ashtonGrade} from '../src/landmarks/ashton-grade.js';
import {front,nose,railStations,formA,ramp,rampEnd,wall,plazaLevel,plazaStop} from '../src/landmarks/research-plan.js';
import {duncanDoor,rossDoor,inCrown} from '../src/landmarks/life-plan.js';
import {researchPlaza} from '../src/landmarks/research-plaza.js';
import {exterior} from '../src/landmarks/exterior.js';
import {more} from '../src/map.js';

// Build the same meshes and floor index as the game. No browser or GPU
// needed for checking the heights or where the collisions were placed.
const tile=[0,0,1,1];
const mat={
  paint:new T.MeshLambertMaterial(),art:{text:()=>tile},campus:{art:{brand:tile}},
  texture:()=>null,canvas:()=>({fillRect(){},getImageData:()=>({data:[]}),putImageData(){}})
};
const base=ashtonGrade().heightAt;
const buildings={heightAt:base,grid:{add(){}}};
const kit=exterior(T,buildings,mat);
researchPlaza(T,buildings,{...kit,mat});
const at=([x,z])=>buildings.crownFloor(x,z);

test('West Derby Street has seven consistent risers in every lane and around the return',()=>{
  for(const point of [d=>[219.63,-158.67-.182*3.41+1.016*d],
    ...[1.51,4.77,8.58,13.03].map(u=>d=>front.xy(u,d))]){
    const rises=[];
    let last=at(point(-2.3));
    for(let i=-229;i<330;i++){
      const y=at(point(i/100));
      assert.ok(Number.isFinite(y));
      if(Math.abs(y-last)>.01)rises.push(Math.round((y-last)*100));
      last=y;
    }
    assert.deepEqual(rises,[14,14,14,14,14,14,14]);
  }
  for(const mesh of kit.root.children)assert.ok(mesh.geometry.attributes.position.array.every(Number.isFinite));
});

test('The Ross ramp meets the raised court and has no hidden steps',()=>{
  for(const d of [wall+.32,-.98,-.34]){
    let prev=at(ramp.xy(0,d));
    assert.ok(Math.abs(prev-plazaLevel(base,...ramp.xy(0,d)))<.018);
    for(let u=.1;u<rampEnd;u+=.1){
      const h=at(ramp.xy(u,d));
      assert.ok(Math.abs(h-prev)<.009);
      prev=h;
    }
    assert.ok(Math.abs(prev-base(...ramp.xy(rampEnd,d)))<.055);
  }
  for(const p of [duncanDoor.xy(0,1.84),rossDoor.xy(0,1.84),formA]){
    assert.ok(Math.abs(at(p)-plazaLevel(base,...p))<.019);
  }
});

test('The map arrives on the low side and the approach stays free of generated trees and lamps',()=>{
  assert.ok(more.includes(plazaStop));
  const [,x,z]=plazaStop;
  assert.ok(inCrown(x,z));
  for(const p of [...nose(0),...railStations.map(u=>front.xy(u,-1)),formA])assert.ok(inCrown(...p));
});
