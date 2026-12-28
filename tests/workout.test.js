import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {createAvatar} from '../src/avatar.js';
import {workout} from '../src/workout.js';
import {exterior,line} from '../src/landmarks/exterior.js';
import {container} from '../src/landmarks/sports-court.js';
import {sportsFront} from '../src/landmarks/sports-plan.js';
import {resistanceMachines} from '../src/landmarks/calisthenics.js';

function stations(){
  const buildings={grid:{add(){}},shift:()=>-1.85};
  const model=exterior(T,buildings,{paint:new T.MeshBasicMaterial()});
  model.orient(sportsFront);
  container(T,model);
  model.orient(line([97.6,206.62],[107.6,207.43]));
  resistanceMachines(model);
  for(const station of buildings.interactions){
    assert.equal(station.kind,'workout');
    assert.equal(station.equipment.userData.mobile,true);
    station.point.y+=buildings.shift();
  }
  return buildings.interactions;
}

function athlete(style){
  const avatar=createAvatar(style);
  const pose=avatar.pose;
  avatar.pose=(dt,p,e,s,j,gesture)=>pose(dt,p,e,s,j,gesture&&((body)=>{
    avatar.body=body;
    gesture(body);
  }));
  return avatar;
}

const sizes=[{height:90,build:80,shoulders:88},{height:110,build:140,shoulders:112}];
test('both hands follow each moving grip and soles stay planted throughout a rep',()=>{
  const all=stations();
  assert.deepEqual(all.map(s=>s.id),['bench','boxing','chest','shoulder']);
  for(const style of sizes){
    const avatar=athlete(style);
    for(const station of all){
      const {equipment,grip,id,point}=station;
      if(id==='boxing')continue;
      const bench=id==='bench',state={camYaw:1,camPitch:-.2};
      const rest=equipment.position.clone(),rotation=equipment.quaternion.clone();
      const set=workout(station,avatar,new T.Vector3(),state);
      let moved=false;
      for(let i=1;i<=210;i++){
        set.update(1/60);
        const {limbs,pack,head}=avatar.body;
        assert.equal(pack.visible,false);
        if(bench&&i<54){
          const centre=equipment.worldToLocal(head.localToWorld(new T.Vector3(0,.135,0)));
          assert.ok(Math.hypot(centre.y,centre.z)>.2,'clear the racked bar');
        }
        if(i<(bench?51:27))continue;
        if(bench?equipment.position.distanceTo(rest)>.2:equipment.rotation.x!==0)moved=true;
        for(const {side,forearm,shoe} of limbs){
          const target=grip.clone();
          target.x*=id==='shoulder'?side:-side;
          const palm=forearm.localToWorld(new T.Vector3(0,-.333,0));
          assert.ok(palm.distanceTo(equipment.localToWorld(target))<.001,id+' hand');
          const floor=point.y-(bench?.4635:id==='chest'?.45:0);
          assert.ok(Math.abs(shoe.localToWorld(new T.Vector3(0,-.092,0)).y-floor)<.001,id+' foot');
        }
      }
      assert.ok(moved);
      assert.match(set.label,/1 rep$/);
      set.stop();
      assert.ok(equipment.position.equals(rest)&&equipment.quaternion.equals(rotation));
      assert.equal(avatar.body.pack.visible,true);
      assert.equal(state.camYaw,1);
    }
    avatar.dispose();
  }
});

test('boxing impacts move the bag from its hanger and stopping restores the kit',()=>{
  const station=stations().find(s=>s.id==='boxing');
  const bag=station.equipment,origin=bag.position.clone();
  for(const style of sizes){
    const avatar=athlete(style);
    const set=workout(station,avatar,new T.Vector3(),{});
    set.update(.4);
    assert.equal(bag.rotation.x,0);
    let t=.4,hits=0;
    for(const at of [.48,.84,1.32,1.77,2.47,2.86]){
      set.update(at-t);
      const limb=avatar.body.limbs[hits%2];
      const p=bag.worldToLocal(limb.glove.localToWorld(new T.Vector3(0,-.355,0)));
      assert.ok(Math.abs(Math.hypot(p.x,p.z)-.187-.105)<.015,'glove at the bag');
      assert.ok(limb.glove.visible);
      set.update(.12);
      t=at+.12;
      assert.match(set.label,new RegExp(++hits+' hits?$'));
      assert.ok(bag.position.equals(origin));
      assert.ok(Math.abs(bag.rotation.x)>.01);
    }
    set.stop();
    assert.ok(avatar.body.limbs.every(l=>!l.glove.visible));
    assert.equal(bag.rotation.x,0);
    assert.equal(bag.rotation.z,0);
    avatar.dispose();
  }
});
