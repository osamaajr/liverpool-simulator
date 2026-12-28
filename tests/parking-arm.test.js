import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {Grid,inside} from '../src/geom.js';
import {exterior,line} from '../src/landmarks/exterior.js';

test('A sloping drive carries a striped arm and its sign together, leaving the post fixed',()=>{
  const buildings={grid:new Grid(),shift:()=>1.4};
  const paint=new T.MeshLambertMaterial(),sign=new T.MeshBasicMaterial();
  const m=exterior(T,buildings,{paint},()=>.6);
  const road=line([24,-28],[27,-24]);
  m.orient(road);
  m.matrix.elements[9]=.08;
  m.box(0,.5,0,.4,1,.4,0x222222);
  m.barrierArm(1,5,0,(box,arm)=>{
    box(2.5,0,0,5,.1,.09,0xffffff);
    arm.solid(new T.CircleGeometry(.2),2,0,.06,1,1,1,0xffffff,sign);
  });
  m.finish('Post');
  const [arm,post]=m.root.children;
  const badge=arm.children[0],origin=new T.Vector3(24,3,-28);
  const tick=buildings.parkingArms[0];
  const point=new T.Vector3(24,2,-28),vehicle={point,length:2.21,width:.91,yaw:road.angle};
  const blocked=()=>buildings.grid.at(...road.xy(3,0)).some(b=>inside(b.rings,...road.xy(3,0)));
  function wait(frames,gap){
    const [x,z]=road.xy(2.5,gap);
    point.set(x,2,z);
    for(let j=0;j<frames;j++)tick(1/60,point,{activity:'car',speed:0,yaw:vehicle.yaw},vehicle);
  }
  assert.ok(blocked());
  assert.ok(arm.position.distanceTo(origin)<1e-6);
  assert.equal(badge.material,sign);
  assert.equal(badge.userData.mobile,true);
  wait(65,-4);
  assert.ok(!blocked());
  assert.ok(Math.abs(badge.localToWorld(new T.Vector3(2,0,.06)).y-5)<1e-6);
  assert.equal(post.rotation.z,0);
  wait(150,20);
  assert.ok(blocked());
  assert.ok(Math.abs(badge.localToWorld(new T.Vector3(2,0,.06)).y-3)<1e-6);
});

test('A long vehicle turning or parked across the end of an arm holds it until the tail clears',()=>{
  const buildings={grid:new Grid()};
  const m=exterior(T,buildings,{paint:new T.MeshLambertMaterial()});
  m.barrierArm(1,4,0,box=>box(2,0,0,4,.1,.1,0xffffff));
  const arm=m.root.children[0],tick=buildings.parkingArms[0];
  const bus={point:new T.Vector3(2,0,8),length:5.9,width:1.26,yaw:0};
  const state={activity:'car',speed:0,yaw:0};
  for(let i=0;i<70;i++)tick(1/60,bus.point,state,bus);
  assert.equal(arm.rotation.z,Math.PI/2);
  bus.point.set(2,0,0);
  tick(1/60,bus.point,state,bus);
  bus.point.set(6,0,-3);
  bus.yaw=-Math.PI/4;
  const walker=new T.Vector3(12,0,10);
  for(let i=0;i<150;i++)tick(1/60,walker,{},null);
  assert.equal(arm.rotation.z,Math.PI/2);
  bus.point.set(10,0,-7);
  for(let i=0;i<150;i++)tick(1/60,walker,{},null);
  assert.equal(arm.rotation.z,0);
});
