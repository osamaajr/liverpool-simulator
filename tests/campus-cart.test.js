import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {createAvatar} from '../src/avatar.js';
import {grip} from '../src/driver.js';
import {buildCampusCart,campusCart} from '../src/campus-cart.js';

const paint=new T.MeshLambertMaterial({vertexColors:true});

test('The utility cart fits its footprint with four tyres down and independent steering',()=>{
  const cart=buildCampusCart(T,paint);
  const {length,width,height,axle}=campusCart;
  for(const steer of [-1,0,1]){
    cart.userData.animate({steer});
    const {min,max}=new T.Box3().setFromObject(cart,true);
    assert.ok(min.z>=-width&&max.z<=width&&min.x>=-length&&max.x<=length);
    assert.ok(Math.abs(min.y)<.001&&max.y<=height);
    const contacts=new Set();
    for(const mesh of cart.children){
      if(new T.Box3().setFromObject(mesh,true).min.y>.001)continue;
      const {x,z}=mesh.position;
      assert.equal(Math.abs(x),axle);
      assert.equal(Math.sign(mesh.rotation.y),x>0?steer:0);
      contacts.add([Math.sign(x),Math.sign(z)].join());
    }
    assert.equal(contacts.size,4);
  }
  cart.userData.animate({roll:.7,steer:.6});
  for(const mesh of cart.children.filter(m=>Math.abs(m.position.x)===axle))
    assert.equal(mesh.rotation.z,-.7);
});

test('The offset bench clears the canopy and keeps hands on the steering wheel',()=>{
  const cart=buildCampusCart(T,paint),{cabin,animate}=cart.userData;
  const wheel=cart.getObjectByName('Steering wheel');
  for(const spec of ['male','female',{height:110,build:140,hair:'Bun'},{height:90,build:80}]){
    const {rig,pose}=createAvatar(spec);
    rig.position.set(cabin.x,0,cabin.driver);
    rig.rotation.y=-Math.PI/2;
    for(const steer of [-1,0,1]){
      animate({steer});
      pose(1/60,0,steer,false,0,'car',cabin);
      cart.updateMatrixWorld(true);
      rig.updateMatrixWorld(true);
      const {min,max}=new T.Box3().setFromObject(rig,true);
      assert.ok(min.y>.289&&max.y<cabin.top-.01);
      assert.ok(max.x<campusCart.axle-campusCart.radius-.025);
      for(const s of [-1,1]){
        const arm=rig.getObjectByName(s>0?'rightForearm':'leftForearm');
        const hand=new T.Vector3(0,-.333,0).applyMatrix4(arm.matrixWorld);
        const rim=new T.Vector3(0,0,s*grip).applyMatrix4(wheel.matrixWorld);
        assert.ok(hand.distanceTo(rim)<.001);
      }
    }
  }
});

test('Running lights, brake lights and reverse lamps can switch independently',()=>{
  const cart=buildCampusCart(T,paint),{setLights}=cart.userData;
  const lamps=cart.children.filter(o=>o.material.isMeshBasicMaterial);
  const [rear,front]=lamps.sort((a,b)=>a.geometry.attributes.position.getX(0)-b.geometry.attributes.position.getX(0));
  const lit=()=>[front.material.visible,rear.material.visible];
  assert.deepEqual(lit(),[false,false]);
  setLights(true);
  assert.deepEqual(lit(),[true,true]);
  setLights(false,{braking:true});
  assert.deepEqual(lit(),[false,true]);
  assert.ok(rear.material.color.b<.1);
  setLights(false,{speed:-1});
  assert.ok(rear.material.color.b>.5);
  setLights(false);
  assert.deepEqual(lit(),[false,false]);
});
