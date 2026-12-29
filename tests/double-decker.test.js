import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {createAvatar} from '../src/avatar.js';
import {grip} from '../src/driver.js';
import {buildDoubleDecker,doubleDecker} from '../src/double-decker.js';

const paint=new T.MeshLambertMaterial({vertexColors:true});

test('Double-decker fits its chassis and has four rolling contacts and two steerable front wheels',()=>{
  const bus=buildDoubleDecker(T,paint);
  const {length,width,height,radius,axle}=doubleDecker;
  const wheels=bus.children.filter(c=>c.name==='Bus wheel');
  assert.equal(wheels.length,4);
  const bounds=new T.Box3().setFromObject(bus,true);
  for(const point of [bounds.min,bounds.max]){
    assert.ok(Math.abs(point.x)<=length&&Math.abs(point.z)<=width);
  }
  assert.ok(Math.abs(bounds.max.y-height)<.001&&Math.abs(bounds.min.y)<.001);
  assert.equal(new Set(wheels.map(w=>w.geometry)).size,1);
  bus.userData.animate({roll:1.3,steer:1});
  for(const wheel of wheels){
    assert.equal(Math.abs(wheel.position.x),axle);
    assert.equal(wheel.position.y,radius);
    assert.equal(wheel.rotation.z,-1.3);
    assert.equal(wheel.rotation.y>0,wheel.position.x>0);
  }
});

test('The same lit route display serves both ends and the boarding side, independent of night lamps',()=>{
  const bus=buildDoubleDecker(T,paint);
  const display=bus.children.find(child=>child.material.map?.isDataTexture);
  assert.equal(display.geometry.index.count,18);
  const {data}=display.material.map.image;
  assert.ok(data.some(value=>value>0));
  const lamps=bus.children.find(child=>!child.material.visible);
  bus.userData.setLights(true,{});
  assert.ok(lamps.material.visible);
  bus.userData.setLights(false,{});
  assert.ok(!lamps.material.visible&&display.material.visible);
});

test('Seated driver clears the bus floor and holds the moving wheel at both steering limits',()=>{
  const bus=buildDoubleDecker(T,paint);
  const cab=bus.userData.cabin,helm=bus.getObjectByName('Bus steering wheel');
  assert.ok(cab.x>doubleDecker.axle&&cab.driver>0);
  for(const spec of [{height:110,build:140,hair:'Bun'},{height:90,build:80}]){
    const {rig,pose}=createAvatar(spec);
    rig.position.set(cab.x,0,cab.driver);
    rig.rotation.y=-Math.PI/2;
    for(const steer of [-1,0,1]){
      pose(1/60,0,steer,false,0,'car',cab);
      bus.userData.animate({steer,roll:0});
      rig.updateMatrixWorld(true);
      bus.updateMatrixWorld(true);
      const bounds=new T.Box3().setFromObject(rig,true);
      assert.ok(bounds.min.y>.318&&bounds.max.y<cab.top);
      for(const s of [-1,1]){
        const arm=rig.getObjectByName(s>0?'rightForearm':'leftForearm');
        const hand=new T.Vector3(0,-.333,0).applyMatrix4(arm.matrixWorld);
        const target=new T.Vector3(0,0,s*grip).applyMatrix4(helm.matrixWorld);
        assert.ok(hand.distanceTo(target)<.001);
      }
    }
  }
});
