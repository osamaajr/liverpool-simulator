import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {createAvatar} from '../src/avatar.js';
import {motorcycles,buildMotorcycle,forkAngle} from '../src/motorcycles.js';

const paint=new T.MeshLambertMaterial({vertexColors:true});
const machines=motorcycles.map(spec=>({spec,model:buildMotorcycle(T,paint,spec)}));

test('motorcycle footprints enclose the parked models and only the tyres touch the road',()=>{
  assert.deepEqual(motorcycles.map(s=>s.name),['motorbike','moped','scrambler']);
  const ray=new T.Raycaster();
  ray.ray.direction.set(0,-1,0);
  for(const {spec,model} of machines){
    const {length,height,width,seat,peg}=spec;
    const {min,max}=new T.Box3().setFromObject(model,true);
    assert.ok(Math.max(max.x,-min.x)<=length&&Math.max(max.z,-min.z)<=width);
    assert.ok(Math.abs(min.y)<.001&&max.y<=height);
    for(const part of ['Frame','Front fork'])assert.ok(new T.Box3().setFromObject(model.getObjectByName(part),true).min.y>.12);
    // Compare the rider targets with actual upholstery, foot pegs and deck.
    for(const [x,y,z] of [[...seat,0],peg,[peg[0],peg[1],-peg[2]]]){
      ray.ray.origin.set(x,y+.03,z);
      const hit=ray.intersectObject(model.getObjectByName('Frame'),false)[0];
      assert.ok(hit&&Math.abs(hit.point.y-y)<.002,spec.name);
    }
  }
});

test('the forks and front wheels steer together while both tyres roll on the ground',()=>{
  const centre=new T.Vector3();
  for(const {spec,model} of machines){
    const {axle,radius,forkX}=spec,steering=model.getObjectByName('Steering');
    for(const steer of [-1,0,1])for(const speed of [-1,0,spec.speed]){
      const roll=steer+speed/3;
      model.userData.animate({steer,speed,roll});
      model.updateMatrixWorld(true);
      assert.equal(steering.rotation.y,forkAngle({steer,speed}));
      for(const front of [false,true]){
        const wheel=model.getObjectByName(front?'frontWheel':'rearWheel');
        const target=front?steering.localToWorld(new T.Vector3(axle-forkX,radius,0)):new T.Vector3(-axle,radius,0);
        assert.ok(wheel.getWorldPosition(centre).distanceTo(target)<1e-6);
        assert.equal(wheel.rotation.z,-roll);
        assert.ok(Math.abs(new T.Box3().setFromObject(wheel,true).min.y)<.003);
      }
    }
  }
});

test('braking works in daylight, brightens the night tail light and clears when parked',()=>{
  for(const {model} of machines){
    const head=model.getObjectByName('Headlamp'),tail=model.getObjectByName('Tail light');
    const {setLights}=model.userData;
    setLights(false,{braking:true});
    assert.equal(head.material,paint);
    assert.ok(tail.material.isMeshBasicMaterial);
    const braking=tail.material.color.r;
    setLights(true,{braking:false});
    assert.ok(head.material.isMeshBasicMaterial&&tail.material.color.r<braking);
    setLights(true,{braking:true});
    assert.equal(tail.material.color.r,braking);
    setLights(false);
    assert.equal(head.material,paint);
    assert.equal(tail.material,paint);
  }
});

test('riders hold both turning grips and steady a stopped bike without stretching their legs',()=>{
  for(const style of [{height:90,build:80,shoes:'Runners'},'male',{height:110,build:140,shoes:'Boots'}]){
    const {rig,pose,dispose}=createAvatar(style);
    rig.rotation.y=-Math.PI/2;
    for(const {spec,model} of machines){
      const cab={...spec,motorcycle:true},fork=model.getObjectByName('Steering');
      const [x,y,z]=spec.grip,[px,py,pz]=spec.peg;
      for(const speed of [0,.6,1,3,-1.45,0])for(const steer of [-1,1]){
        const state={speed,steer,roll:0};
        model.userData.animate(state);
        pose(1/60,speed,forkAngle(state),false,0,'car',cab);
        for(const side of [-1,1]){
          const name=side>0?'right':'left';
          const hand=rig.getObjectByName(name+'Forearm').localToWorld(new T.Vector3(0,-.333,0));
          const grip=fork.localToWorld(new T.Vector3(x-spec.forkX,y,side*z));
          assert.ok(hand.distanceTo(grip)<.001);
          const shoe=rig.getObjectByName(name+'Shoe');
          const sole=shoe.localToWorld(new T.Vector3(0,-.092,-.065));
          if(side===1||speed===3)assert.ok(sole.distanceTo(new T.Vector3(px,py,side*pz))<.001);
          if(side<0){
            const ground=new T.Box3().setFromObject(shoe,true).min.y+.046;
            assert.ok(ground>=-.001);
            if(!speed)assert.ok(ground<.001,spec.name);
          }
        }
      }
    }
    pose(1/60,0,0,false);
    const left=rig.getObjectByName('leftShoe'),right=rig.getObjectByName('rightShoe');
    assert.ok(Math.abs(left.getWorldPosition(new T.Vector3()).z+right.getWorldPosition(new T.Vector3()).z)<1e-6);
    dispose();
  }
});
