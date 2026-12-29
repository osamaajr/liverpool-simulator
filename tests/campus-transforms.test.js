import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {prepareCampusTransforms} from '../src/campus-transforms.js';
import {motorPool} from '../src/transport.js';
import {Grid} from '../src/geom.js';

test('camera travel leaves fixed campus matrices alone and keeps mobile descendants live',()=>{
  const scene=new T.Scene(),district=new T.Group(),wall=new T.Object3D();
  district.position.set(20,5,-30);
  wall.position.set(3,0,7);
  const hinge=new T.Group(),door=new T.Object3D(),animated=new T.Object3D();
  hinge.userData.mobile=true;
  door.position.x=1;
  hinge.add(door);
  animated.animations.push(new T.AnimationClip('switch',1,[]));
  district.add(wall,hinge,animated);
  scene.add(district);
  const camera=new T.PerspectiveCamera();
  scene.add(camera);
  prepareCampusTransforms(scene,district);
  assert.deepEqual(wall.matrixWorld.elements.slice(12,15),[23,5,-23]);
  const multiply=wall.matrixWorld.multiplyMatrices;
  let multiplies=0;
  wall.matrixWorld.multiplyMatrices=function(...args){multiplies++;return multiply.apply(this,args)};
  for(const x of [0,1,0]){
    camera.position.x=x;
    hinge.rotation.y=x*Math.PI/2;
    door.position.y=x;
    animated.position.z=x;
    scene.updateMatrixWorld();
    assert.equal(camera.matrixWorld.elements[12],x);
    assert.equal(animated.matrixWorld.elements[14],-30+x);
    assert.deepEqual(door.matrixWorld.elements.slice(12,15),x?[20,6,-31]:[21,5,-30]);
  }
  assert.equal(multiplies,0);
  wall.position.x=4;
  wall.updateMatrix();
  scene.updateMatrixWorld();
  assert.equal(wall.matrixWorld.elements[12],24);
  assert.equal(multiplies,1);
});

test('manual vehicle frames and cycle fittings still update on every placement and return',t=>{
  const previous=globalThis.document;
  t.after(()=>{
    if(previous===undefined)delete globalThis.document;
    else globalThis.document=previous;
  });
  globalThis.document={createElement:()=>({getContext:()=>({fillRect(){},fillText(){}})})};
  const scene=new T.Scene(),features=new T.Group(),paint=new T.MeshLambertMaterial();
  const rack={frame:new T.Matrix4(),accessories:m=>m.box(0,1,0,.2,.2,.2,0xffffff)};
  const buildings={grid:new Grid(),heightAt:()=>0,walks:{level:()=>0},bikes:[rack]};
  const pool=motorPool(T,features,buildings,paint);
  const bus=new T.Group();
  pool.special(new T.Matrix4().makeTranslation(27,0,11),null,bus,{name:'bus',length:5,width:1.2});
  scene.add(features);
  features.traverse(node=>{if(!node.userData.mobile)node.matrixAutoUpdate=false});
  prepareCampusTransforms(scene);
  assert.equal(bus.matrixWorld.elements[12],27);
  const [cycle,vehicle]=buildings.rides;
  const state={pitch:.04,bank:.02,roll:.3,phase:.5,steer:0};
  for(const [ride,model] of [[cycle,cycle.fittings],[vehicle,bus]]){
    ride.pickup();
    for(const x of [0,12,0]){
      ride.place(new T.Vector3(x,0,1),0,state);
      scene.updateMatrixWorld();
      assert.ok(model.matrixWorld.equals(ride.frame));
    }
    ride.park();
    scene.updateMatrixWorld();
    assert.ok(model.matrixWorld.equals(ride.frame));
  }
});
