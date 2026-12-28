import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {createAvatar} from '../src/avatar.js';
import {buildCar,rollingCabin,nearbyCars} from '../src/car-cabin.js';
import {grip} from '../src/driver.js';

const paint=new T.MeshLambertMaterial({vertexColors:true});
const cars=[0,1,2].map(i=>buildCar(paint,0x365379,i,i));

test('Clear windscreens and different rear tints share the parked body transform',()=>{
  const privacy=new Set();
  for(const detail of cars){
    const {color}=detail.glass.attributes;
    assert.equal(color.count,24);
    for(let i=0;i<color.count;i++)assert.ok(color.getW(i)>0&&color.getW(i)<1);
    assert.ok(color.getW(0)<.25);
    privacy.add(color.getW(8));
    const group=new T.Group(),parked=nearbyCars(group,paint,new T.MeshBasicMaterial(),detail,2);
    parked.add(0,new T.Matrix4().makeRotationX(.1).setPosition(23,4,-78));
    parked.flush(1);
    const [body,panes]=group.children;
    assert.equal(body.instanceMatrix,panes.instanceMatrix);
    assert.equal(panes.count,1);
    parked.flush(0);
    assert.ok(!body.visible&&!panes.visible);
  }
  assert.equal(privacy.size,3);
});

test('Drivers clear the roof and underbody and keep both hands on the turning wheel',()=>{
  for(const spec of ['male','female',{height:110,build:140,hair:'Bun'},{height:90,build:80}]){
    const {rig,pose}=createAvatar(spec);
    rig.rotation.y=-Math.PI/2;
    const group=new T.Group(),car=rollingCabin(group,paint);
    for(const detail of cars){
      car.load(detail);
      const wheel=group.children.find(c=>c.geometry===detail.wheel);
      rig.position.z=detail.layout.driver;
      assert.ok(rig.position.z>0);
      for(const t of [-1,0,1]){
        pose(1/60,0,t,false,0,'car',detail.layout);
        car.steer(t);
        rig.updateMatrixWorld(true);
        group.updateMatrixWorld(true);
        const body=new T.Box3().setFromObject(rig,true);
        assert.ok(body.max.y<detail.layout.top-.01&&body.min.y>.25);
        for(const s of [-1,1]){
          const arm=rig.getObjectByName(s>0?'rightForearm':'leftForearm');
          const hand=new T.Vector3(0,-.333,0).applyMatrix4(arm.matrixWorld);
          const rim=new T.Vector3(0,0,s*grip).applyMatrix4(wheel.matrixWorld);
          assert.ok(hand.distanceTo(rim)<.001);
        }
      }
      pose(1/60,0,0,false);
      rig.updateMatrixWorld(true);
      assert.ok(new T.Box3().setFromObject(rig,true).max.y>1.51);
    }
  }
});
