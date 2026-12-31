import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {createAvatar} from '../src/avatar.js';
import {workout,workoutMotion} from '../src/workout.js';
import {spectatorFrame} from '../src/spectator-source.js';
import {exercises} from '../src/spectator-frame.js';
import {exterior,line} from '../src/landmarks/exterior.js';
import {container} from '../src/landmarks/sports-court.js';
import {sportsFront} from '../src/landmarks/sports-plan.js';
import {bodyweightStations,gymAxis,resistanceMachines} from '../src/landmarks/calisthenics.js';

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
test('502 workouts use the actual lanes, rails, rings, footrests and ladder rungs',()=>{
  const buildings={grid:{add(){}}};
  const model=exterior(T,buildings,{paint:new T.MeshBasicMaterial()});
  model.orient(gymAxis);
  bodyweightStations(T,model);
  const all=buildings.interactions;
  assert.deepEqual(all.map(s=>s.id),['sitUps','pushUps','triceps','rows','dips','dips','rings','monkeyBars']);
  assert.ok(all.every(s=>s.kind==='workout'));
  assert.ok(Math.abs(all[4].point.distanceTo(all[5].point)-.64)<.001);
  const up=new T.Vector3(0,1,0);
  const grips={pushUps:[.325,.51],triceps:[.325,.87],rows:[.325,1.23],dips:[.32,1.23],rings:[.335,1.4]};
  for(const station of all)station.point.y-=1.79;
  for(const style of sizes){
    const avatar=athlete(style);
    for(const station of all){
      const {point,id,yaw}=station;
      const state={camYaw:-1,camPitch:.16};
      const set=workout(station,avatar,new T.Vector3(),state);
      const local=(joint,...p)=>joint.localToWorld(new T.Vector3(...p)).sub(point).applyAxisAngle(up,-yaw);
      const rungs=new Set(),taps=set.effort?.goal??0;
      let first,motion=0;
      for(let i=0;i<(id==='monkeyBars'?240:75);i++){
        if(i%6===0&&i/6<taps)set.tap();
        set.update(1/30);
        const {limbs,head,pack}=avatar.body;
        assert.equal(pack.visible,false);
        const top=local(head,0,.12,0);
        first??=top;
        motion=Math.max(motion,top.distanceTo(first));
        let supported=false;
        for(const {forearm,shoe,side} of limbs){
          const palm=local(forearm,0,-.333,0);
          const foot=local(shoe,0,-.092,id==='pushUps'?-.204:id==='rows'?.093:0);
          if(id==='sitUps'){
            assert.ok(Math.abs(foot.y-(.489-.012*(foot.z+.03)))<.001);
            assert.ok(foot.z<-.64&&foot.z>-.70);
          }else if(id==='monkeyBars'){
            const rung=Math.round(palm.z/.329);
            if(Math.hypot(palm.y-2.48,palm.z-rung*.329)<.001){
              supported=true;
              rungs.add(rung);
            }
          }else{
            const [x,y]=grips[id];
            assert.ok(Math.hypot(palm.x-side*x,palm.y-y,palm.z)<.001,id+' grip');
            if(id==='rings'||id==='dips')assert.ok(foot.y>.1,id+' shoe clearance');
            else assert.ok(Math.abs(foot.y-.024)<.001,id+' planted shoe');
          }
        }
        if(id==='monkeyBars')assert.ok(supported,'always hold at least one rung');
      }
      if(id==='monkeyBars')assert.deepEqual([...rungs].sort((a,b)=>a-b),[-3,-2,-1,0,1,2,3]);
      assert.ok(motion>.13,id+' range of motion');
      assert.match(set.label,id==='monkeyBars'?/2 crossings$/:/1 rep$/);
      set.stop();
      assert.equal(state.camYaw,-1);
      assert.equal(state.camPitch,.16);
      assert.ok(avatar.body.pack.visible);
    }
    avatar.dispose();
  }
});

test('a guest uses the same grips, time and motion without taking over the local lift',()=>{
  const local=athlete('male'),remote=athlete('male');
  for(const station of stations()){
    const {point,id,equipment}=station;
    const rest=equipment.position.clone(),upright=equipment.quaternion.clone();
    const state={camYaw:1,camPitch:-.2};
    const set=workout(station,local,new T.Vector3(),state);
    const motion=workoutMotion(station,remote,true);
    remote.rig.position.copy(point);
    remote.rig.rotation.y=state.yaw;
    let last;
    for(let n=0;n<95;n++){
      if(n%2===0)set.tap();
      set.update(.1);
      const frame=spectatorFrame(set);
      assert.equal(exercises[frame[1]],id);
      motion.draw(.1,frame[2]/1000,frame[3]/1000);
      for(let i=0;i<2;i++){
        const palm=a=>a.body.limbs[i].forearm.localToWorld(new T.Vector3(0,-.333,0));
        assert.ok(palm(remote).distanceTo(palm(local))<.01,id+' guest hand');
      }
      if(n===20)last=frame;
    }
    const pos=equipment.position.clone(),rotation=equipment.quaternion.clone();
    motion.draw(.1,1.4,.4);
    assert.ok(equipment.position.equals(pos)&&equipment.quaternion.equals(rotation));
    set.stop();
    motion.draw(.1,last[2]/1000,last[3]/1000);
    if(id==='bench')assert.ok(equipment.position.distanceTo(rest)>.2);
    motion.stop();
    assert.ok(equipment.position.equals(rest)&&equipment.quaternion.equals(upright));
    assert.equal(remote.rig.getObjectByName('Boxing glove'),undefined);
  }
  remote.dispose();
  local.dispose();
});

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
        if([78,90,102,114].includes(i))set.tap();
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

test('only a completed lift scores, missing a rep ends the set and retry resets fatigue',()=>{
  const chest=stations().find(s=>s.id==='chest'),avatar=athlete(sizes[0]);
  const set=workout(chest,avatar,new T.Vector3(),{}),{effort}=set;
  function run(seconds){
    for(let i=0;i<Math.round(seconds*60);i++)set.update(1/60);
  }
  const first=effort.goal;
  run(4);
  assert.equal(effort.reps,0);
  assert.equal(effort.remaining,1);
  assert.equal(chest.equipment.rotation.x,0);
  set.tap();
  run(.2);
  assert.ok(chest.equipment.rotation.x>0);
  for(let i=1;i<first;i++){
    set.tap();
    run(.16);
  }
  run(1.5);
  assert.equal(effort.reps,1);
  assert.equal(effort.taps,0);
  assert.ok(effort.goal>first);
  run(4);
  assert.equal(effort.remaining,1,'rest between reps');
  assert.ok(effort.fatigue>0);
  set.tap();
  run(3);
  assert.equal(effort.failed,'Out of time');
  assert.equal(effort.remaining,0);
  assert.equal(chest.equipment.rotation.x,0);
  for(let i=0;i<30;i++)set.tap();
  run(2);
  assert.equal(effort.reps,1);
  assert.equal(effort.taps,1);
  effort.retry();
  assert.equal(effort.best,1);
  assert.equal(effort.reps,0);
  assert.equal(effort.goal,first);
  assert.equal(effort.taps,0);
  assert.equal(effort.remaining,1);
  assert.equal(effort.fatigue,0);
  set.stop();
  avatar.dispose();
});

test('each exercise rewards pace but even instant input eventually fails mid-lift',()=>{
  const buildings={grid:{add(){}}};
  const model=exterior(T,buildings,{paint:new T.MeshBasicMaterial()});
  model.orient(gymAxis);
  bodyweightStations(T,model);
  const all=[...stations(),...buildings.interactions];
  // Run the real station timing independently of mesh rendering.
  const avatar={rig:new T.Group(),pose(){}};
  function score(station,tapsPerSecond,fps){
    const set=workout(station,avatar,new T.Vector3(),{}),{effort}=set;
    for(let frame=0;frame<90*fps&&!effort.failed;frame++){
      if(tapsPerSecond===Infinity){
        for(let i=0;i<20;i++)set.tap();
      }else if(frame%(fps/tapsPerSecond)===0)set.tap();
      set.update(1/fps);
    }
    assert.ok(effort.failed,station.id+' must end');
    if(tapsPerSecond===Infinity){
      assert.equal(effort.failed,'Muscle failure');
      assert.equal(effort.taps,effort.goal);
    }
    set.stop();
    return effort.reps;
  }
  for(const [id,target] of Object.entries({
    rings:6,dips:9,bench:10,shoulder:11,rows:13,chest:14,triceps:17,pushUps:23,sitUps:26
  })){
    const station=all.find(s=>s.id===id);
    const slow=score(station,3,60),fast=score(station,6,60),limit=score(station,Infinity,60);
    assert.ok(slow<fast&&fast<limit,id+' rewards faster taps');
    assert.ok(Math.abs(fast-target)<=1&&limit<=target+3,id+' fatigue range');
    assert.equal(score(station,Infinity,30),limit,id+' frame rate');
  }
});

test('rapid taps during bench setup commit one press and leave the next rep empty',()=>{
  const bench=stations().find(s=>s.id==='bench'),avatar=athlete(sizes[0]);
  const hits=[];
  const set=workout(bench,avatar,new T.Vector3(),{},{hit:(_,event)=>hits.push(event)});
  for(let i=0;i<20;i++)set.tap();
  assert.equal(set.effort.taps,set.effort.goal);
  assert.equal(set.effort.reps,0);
  for(let i=0;i<300;i++)set.update(1/30);
  assert.equal(set.effort.reps,1);
  assert.equal(set.effort.taps,0);
  assert.deepEqual(hits,['plates','strap','plates']);
  set.stop();
  avatar.dispose();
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
