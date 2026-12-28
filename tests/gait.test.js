import assert from 'node:assert/strict';
import test from 'node:test';
import {Vector3,Box3} from 'three';
import {createAvatar} from '../src/avatar.js';
import {options} from '../src/appearance.js';
import {walkStride,runStride} from '../src/gait.js';

const close=(a,b,tolerance=1e-6)=>assert.ok(Math.abs(a-b)<tolerance,`${a} != ${b}`);
const heel=shoe=>shoe.localToWorld(new Vector3(0,-.092,.093));
const toe=shoe=>shoe.localToWorld(new Vector3(0,-.092,-.205));
const feet=rig=>['rightShoe','leftShoe'].map(name=>rig.getObjectByName(name));

for(const running of [false,true]){
  test(`${running?'Run':'Walk'} holds the planted edge in world space and clears the ground in recovery`,()=>{
    const {pose,rig,dispose}=createAvatar();
    const stride=running?runStride:walkStride;
    const shoes=feet(rig);
    let double=0,flight=0;
    pose(1,0,1,running);
    const anchors=shoes.map(()=>({}));
    // Move the root exactly as the player does. Check both edges while
    // the sole is flat and only the pivot during heel strike and push-off.
    for(let i=0;i<400;i++){
      const phase=i/400;
      rig.position.z=-phase*stride;
      pose(.001,phase,1,running);
      let grounded=0;
      for(const [j,shoe] of shoes.entries()){
        const p=(phase+j*.5)%1,cycle=Math.floor(phase+j*.5);
        const a=heel(shoe),b=toe(shoe);
        assert.ok(Math.min(a.y,b.y)>=-1e-6);
        if(Math.min(a.y,b.y)<1e-6)grounded++;
        if(p<(running?.225:.545)){
          close(Math.min(a.y,b.y),0);
          for(const [edge,v] of [a,b].entries()){
            if(v.y>1e-7)continue;
            v.z+=cycle*stride;
            const anchor=anchors[j][edge]??=v.clone();
            close(v.distanceTo(anchor),0);
          }
        }
        if(p>.60&&p<.81)assert.ok(Math.min(a.y,b.y)>(running?.17:.023));
      }
      if(grounded===0)flight++;
      if(grounded===2)double++;
    }
    if(running)assert.ok(!double&&flight>150&&flight<260);
    else assert.ok(!flight&&double>20&&double<70);
    dispose();
  });
}

test('Different body proportions and actual shoe meshes keep contact through a stride',()=>{
  for(const [i,shoes] of options.shoes.entries()){
    const shape=i%2?{height:110,build:140,shoulders:112}:{height:90,build:80,shoulders:88};
    const {pose,rig,dispose}=createAvatar({...shape,shoes});
    const [right,left]=feet(rig);
    const bounds=new Box3();
    for(const running of [false,true]){
      for(let frame=0;frame<80;frame++){
        const phase=frame/80;
        pose(frame?.005:1,phase,1,running);
        for(const [j,shoe] of [right,left].entries()){
          const p=(phase+j*.5)%1;
          shoe.updateWorldMatrix(true,true);
          const floor=bounds.setFromObject(shoe,true).min.y;
          assert.ok(floor>-.001,`${shoes} sunk at ${p}`);
          if(p<(running?.225:.545))close(floor,0,.002);
          const knee=-shoe.parent.rotation.x;
          assert.ok(knee>.08&&knee<2.55);
        }
      }
    }
    dispose();
  }
});

test('The opposite arm drives forward, the walk rises over the stance leg and the run loads it',()=>{
  const {pose,rig,dispose}=createAvatar('female');
  const [right]=feet(rig),hips=right.parent.parent.parent;
  const hand=side=>rig.getObjectByName(side+'Forearm').localToWorld(new Vector3(0,-.333,0));
  for(const running of [false,true]){
    pose(1,running?.82:0,1,running);
    assert.ok(toe(right).z<0&&hand('right').z>hand('left').z+.25);
    pose(1,running?.11:0,1,running);
    const low=hips.position.y;
    pose(1,running?.36:.25,1,running);
    assert.ok(hips.position.y-low>(running?.075:.035));
  }
  dispose();
});

test('Starts, shifts, turns and stops stay smooth, then release all foot offsets for other activities',()=>{
  const {pose,rig,dispose}=createAvatar();
  const [right,left]=feet(rig),hips=right.parent.parent.parent;
  const flat={turn:1,rise:()=>0};
  const torso=rig.getObjectByName('rightForearm').parent.parent;
  let phase=0;
  for(const [speed,run] of [[1,true],[1,false],[1,true],[0,false]]){
    for(let i=0;i<32;i++){
      const knee=right.parent.rotation.x;
      phase=(phase+speed*(run?8.1/runStride:3.45/walkStride)/60)%1;
      pose(1/60,phase,speed,run,0,null,flat);
      assert.ok(Math.abs(right.parent.rotation.x-knee)<.48);
    }
    if(speed&&run)assert.ok(torso.rotation.z>.08);
  }
  for(const shoe of [right,left]){
    close(heel(shoe).y,0);
    close(toe(shoe).y,0);
    close(shoe.getWorldPosition(new Vector3()).z,0);
  }
  close(hips.position.x,0);
  close(torso.rotation.z,0);
  pose(1,0,0,false,0,null,{turn:0,rise:x=>x>0?.135:0});
  close(heel(right).y,.135);
  close(heel(left).y,0);
  pose(1,.45,1,true,0,null,flat);
  pose(1/60,0,0,false,0,'bench');
  close(hips.position.x,0);
  for(const shoe of [right,left]){
    close(shoe.parent.parent.position.z,0);
    close(shoe.rotation.y,0);
    close(shoe.rotation.z,0);
  }
  dispose();
});
