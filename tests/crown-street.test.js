import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {inside,closest,toPts} from '../src/geom.js';
import {ashtonGrade} from '../src/landmarks/ashton-grade.js';
import {line} from '../src/landmarks/exterior.js';
import {kerb,northEnd,hillEnd,crownLane,crownPoint,cuts,westCuts} from '../src/landmarks/crown-plan.js';
import {court,service,itDrive,entranceLane,loadingLane,parkingLane,itLane,lifeRings,crownTrees,lawn,bioDoor} from '../src/landmarks/life-plan.js';
import {drape,crownRoad,registerPaving} from '../src/landmarks/crown-road.js';

const ground=ashtonGrade().heightAt;
const span=(r,fn)=>r.forEach((a,i)=>fn(a,r[(i+1)%r.length]));
test('Every Crown Street entrance meets a lowered section without paving the road',()=>{
  for(const [side,openings,strips] of [[1,cuts,[entranceLane,entranceLane,loadingLane]],[-1,westCuts,[parkingLane,itLane]]]){
    openings.forEach(({a,b},index)=>{
      for(let t=a+.12;t<b-.11;t+=.15){
        const ring=[strips[index]];
        assert.ok(inside(ring,...kerb(t,side,.042)),t+' missing approach');
        assert.ok(!inside(ring,...kerb(t,side,-.042)),t+' over kerb');
      }
    });
  }
  // The old triangular intrusion was from a secondary drive patch. Check
  // every border against the actual curved road, not just the main court.
  for(const r of [court,service,itDrive,entranceLane,loadingLane,parkingLane,itLane]){
    span(r,([x,z],[X,Z])=>{
      const n=Math.ceil(Math.hypot(X-x,Z-z)*5);
      for(let j=0;j<n;j++){
        const u=x+(X-x)*j/n,v=z+(Z-z)*j/n;
        if(!inside([crownLane],u,v))continue;
        let min=Infinity;
        span(crownLane,(a,b)=>min=Math.min(min,closest(u,v,...a,...b)[2]));
        assert.ok(min<1e-8,'road overlap at '+[u,v]);
      }
    });
  }
});

test('Crown Street ties into Brownlow Hill and leaves a clear walk around the theatres',()=>{
  const hill=line([267.2,29.8],[266.1,21.1]);
  for(const side of [-1,1]){
    const [x,z]=hill.xy(hill.len,side*4.118);
    const [X,Z]=kerb(hillEnd,side);
    assert.ok(Math.hypot(X-x,Z-z)<1e-6);
  }
  for(let s=-12;s<hillEnd;s+=.2){
    const [x,z]=kerb(s);
    span(toPts(lifeRings[0]),(a,b)=>assert.ok(closest(x,z,...a,...b)[2]>2.15**2));
    for(const side of [-1,1]){
      const [u,v]=kerb(s,side,1.35);
      for(const [a,b] of crownTrees)assert.ok(Math.hypot(u-a,v-b)>1.15);
    }
  }
  for(let x=-12.51;x< -3;x+=.1)for(let z=0;z<=8.9;z+=.25)
    assert.ok(!inside([lawn],...bioDoor.xy(x,z)),'lawn overlaps bay');
});

test('The parked-car court and its sloping gate follow the same terrain triangles as the player',()=>{
  const buildings={heightAt:ground},road=[],paving=[];
  crownRoad(T,buildings,{road,paving,add(){},orient(){},box(){},line(){}});
  for(let u=northEnd+.4;u<hillEnd;u+=.37){
    const [x,z]=crownPoint(u);
    assert.ok(Math.abs(buildings.crownFloor(x,z)-ground(x,z)-.0384)<.005);
    for(const side of [1,-1]){
      const [X,Z]=kerb(u,side,1.4);
      assert.ok(Math.abs(buildings.crownFloor(X,Z)-ground(X,Z)-.027)<.005);
    }
  }
  const meshes=[court,entranceLane].map((ring,i)=>{
    const shape=new T.Shape(ring.map(([x,z])=>new T.Vector2(x,-z)));
    const g=new T.ShapeGeometry(shape).rotateX(-Math.PI/2);
    return drape(T,g,(x,z)=>ground(x,z)+(i?.039:.031));
  });
  registerPaving(buildings,meshes);
  for(let x=210.3;x<292;x+=1.03)for(let z=-100.2;z< -72;z+=.97){
    const lane=inside([entranceLane],x,z);
    if(!lane&&!inside([court],x,z))continue;
    assert.ok(Math.abs(buildings.crownFloor(x,z)-ground(x,z)-(lane?.039:.031))<1e-5);
  }
});
