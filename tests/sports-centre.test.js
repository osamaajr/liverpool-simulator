import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {closest,inside,toPts} from '../src/geom.js';
import {stops,more} from '../src/map.js';
import {sportsFront,hallStart,roofHeight,baskets,beds,tables,courts,loopPath,loop,sportsLevel,sportsPlanting} from '../src/landmarks/sports-plan.js';

test('The sports hall fits the east wall, with a lower centre and matching raised ends',()=>{
  const data=JSON.parse(readFileSync('data/liverpool.json','utf8'));
  const ring=toPts(data.buildings.find(b=>b.id==='w42729313').rings[0]);
  for(const [x,[u,v]] of [[0,ring[3]],[sportsFront.len,ring[2]]]){
    const [X,Z]=sportsFront.xy(x,0);
    assert.ok(Math.hypot(X-u,Z-v)<1e-6);
  }
  assert.ok(Math.abs(roofHeight(hallStart)-roofHeight(sportsFront.len))<1e-6);
  assert.ok(roofHeight((hallStart+sportsFront.len)/2)<10);
  assert.ok(roofHeight(hallStart)>12);
});

test('Both free throws face into their own painted surface and clear the outside tables',()=>{
  assert.equal(courts.length,2);
  assert.equal(tables.length,2);
  assert.equal(baskets[1].angle-baskets[0].angle,Math.PI/2);
  baskets.forEach(({x,z,angle},i)=>{
    for(const s of [-1,1])for(let t=.1;t<=7.5;t+=.1){
      const u=x+Math.sin(angle)*t+Math.cos(angle)*s*1.3;
      const v=z+Math.cos(angle)*t-Math.sin(angle)*s*1.3;
      assert.ok(inside([courts[i]],u,v));
      assert.ok(!inside([courts[1-i]],u,v));
      assert.ok(sportsLevel(...sportsFront.xy(u,v))>0);
    }
    for(const [a,b] of tables)assert.ok(!inside([courts[i]],a,b));
  });
});

test('Two continuous running lanes and four map arrivals clear trees and planters',()=>{
  const path=loopPath();
  const length=path.reduce((d,[x,z],i)=>{
    const [X,Z]=path[(i+1)%path.length];return d+Math.hypot(X-x,Z-z);
  },0);
  assert.ok(Math.abs(length-40)<1);
  const pads=beds.map(([a,b,c,d])=>[[a,c],[b,c],[b,d],[a,d]].map(p=>sportsFront.xy(...p)));
  function check(x,z){
    assert.ok(sportsLevel(x,z)>0);
    for(const [a,b,,w] of sportsPlanting)assert.ok(Math.hypot(x-a,z-b)>.36+w*.174);
    for(const pad of pads){
      assert.ok(!inside([pad],x,z));
      pad.forEach((p,i)=>assert.ok(closest(x,z,...p,...pad[(i+1)%4])[2]>.39**2));
    }
  }
  for(const side of [-1,1])for(const p of loopPath(loop.r+side*loop.lane/2))check(...sportsFront.xy(...p));
  for(const name of ['Sports and Fitness Centre','Basketball and table tennis','Container gym','Oxford Street basketball']){
    const [,x,z]=[...stops,...more].find(row=>row[0]===name);
    check(x,z);
  }
});
