import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {skidMarks} from '../src/skid-marks.js';
import {campusSound} from '../src/sound.js';
import {volumes} from '../src/audio-mixer.js';

function drift(surface=()=> 'asphalt'){
  const root=new T.Group(),contact=(x,z)=>.03*x+.01*z;
  const ride={kind:'car',name:'rally hatch',shiftAction:'drift',frame:new T.Matrix4(),cabin:{axle:1.32}};
  const state={activity:'car',speed:14,slip:.42,ground:true,camYaw:0};
  const update=skidMarks(T,root,contact,surface);
  const marks=root.getObjectByName('Rally skid marks');
  function move(x,yaw=0){
    ride.frame.makeRotationY(yaw).setPosition(x,contact(x,0),0);
    state.skid=update(1/60,ride,state);
    return state.skid;
  }
  return {marks,update,contact,ride,state,move};
}

test('Both rear tyres draw continuous curved tracks on grade that fade after leaving the car',()=>{
  const {marks,update,move,contact}=drift();
  move(0);move(.4);move(.82,-.08);
  const {position:p,color}=marks.geometry.attributes;
  const at=i=>new T.Vector3().fromBufferAttribute(p,i);
  const centre=i=>at(i).lerp(at(i+1),.5);
  assert.equal(marks.geometry.drawRange.count,24);
  assert.ok(Math.abs(centre(0).x+1.32)<.001);
  assert.ok(Math.abs(centre(0).z+.805)<.001&&Math.abs(centre(4).z-.805)<.001);
  assert.ok(Math.abs(centre(4).y-contact(-1.32,.805)-.019)<.001);
  for(const i of [2,3,6,7])assert.deepEqual(at(i),at(i+6));
  const alpha=color.getW(0);
  assert.ok(alpha>.5);
  update(4,null,{});
  assert.equal(color.getW(0),alpha);
  update(3,null,{});
  assert.ok(marks.visible&&color.getW(0)<alpha&&color.getW(0)>0);
  update(3.1,null,{});
  assert.equal(marks.visible,false);
  assert.equal(marks.geometry.drawRange.count,0);
});

test('Soft surfaces, braking, low speed, other cars and teleports break the trail',()=>{
  let finish='grass';
  const {marks,ride,state,move}=drift((x,z)=>z>0?finish:'sand');
  for(finish of ['sand','gravel','mulch','grass'])assert.equal(move(0),0);
  finish='stone';
  const full=drift().move(1);
  assert.ok(full>0);
  assert.equal(move(1),full/2);
  assert.equal(move(1.5),full/2);
  assert.equal(marks.geometry.drawRange.count,6);
  move(100);
  state.braking=true;
  assert.equal(move(100.5),0);
  state.braking=false;
  move(101);
  state.speed=2;
  assert.equal(move(102),0);
  state.speed=14;
  state.slip=0;
  assert.equal(move(103),0);
  state.slip=-.56;
  ride.shiftAction='pops';
  assert.equal(move(104),0);
  assert.equal(marks.geometry.drawRange.count,6);
});

test('Continuous drifting recycles the same geometry and removes stale joins',()=>{
  const {marks,move,update}=drift();
  const {position}=marks.geometry.attributes;
  const capacity=position.count/4;
  for(let i=0;i<=capacity;i++)move(i*.3);
  assert.equal(marks.geometry.attributes.position,position);
  assert.equal(marks.geometry.drawRange.count,capacity*6);
  assert.ok(position.getX(0)>0);
  update(11,null,{});
  move(1);
  assert.equal(marks.visible,false);
  move(1.3);
  assert.equal(marks.geometry.drawRange.count,12);
});

test('The tyre loop follows a hard slide and releases when grip returns, on exit or on reset',()=>{
  const {ride,move,state}=drift();
  const loops=new Map();
  const sound=campusSound(volumes,{},{
    running:true,enabled:bus=>bus==='vehicles',hit(){},stop:key=>loops.delete(key),
    loop:(key,bus,name,gain,pitch)=>loops.set(key,{bus,name,gain,pitch})
  });
  const play=()=>sound.update(1/60,{x:0,y:0,z:0},state,ride,0,new Set(['ShiftRight']));
  state.slip=0;move(0);play();
  assert.equal(loops.has('skid'),false);
  state.slip=.2;move(.4);play();
  const light=loops.get('skid');
  assert.equal(light.name,'screech');
  assert.equal(light.bus,'vehicles');
  state.slip=-.55;move(.8);play();
  assert.ok(loops.get('skid').gain>light.gain&&loops.get('skid').pitch>light.pitch);
  state.slip=0;move(1.2);play();
  assert.equal(loops.has('skid'),false);
  state.slip=.5;move(1.6);play();
  assert.ok(loops.has('skid'));
  sound.update(.02,{x:0,y:0,z:0},{},null,0,new Set());
  assert.equal(loops.size,0);
  play();
  sound.reset();
  assert.equal(loops.size,0);
});
