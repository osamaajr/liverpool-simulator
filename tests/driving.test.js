import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector3} from 'three';
import {Grid} from '../src/geom.js';
import {driving} from '../src/driving.js';

function fixture(kind='car',heightAt=()=>0){
  const grid=new Grid(16),pos=new Vector3(),st={};
  const ride={kind,yaw:0,length:kind==='car'?2.21:.855,width:kind==='car'?.91:.16,
    point:new Vector3(),pickup(){this.active=true},park(){this.active=false},
    place(p,yaw){this.point.copy(p);this.yaw=yaw}};
  const edge=[[[-50,-50],[50,-50],[50,50],[-50,50]]];
  const drive=driving({grid,rides:[ride]},edge,heightAt,pos,st);
  function step(n,...keys){
    for(let i=0;i<n;i++)drive.update(1/60,new Set(keys));
  }
  function wall(x,z,w,d){
    const body={rings:[[[x,z],[x+w,z],[x+w,z+d],[x,z+d]]],base:0,top:2};
    grid.add(body,x,z,x+w,z+d);
    return body;
  }
  return {ride,pos,st,step,wall,drive};
}
test('Car steering follows the wheels, brakes to rest and reverses',()=>{
  const {ride,pos,st,drive,step}=fixture();
  pos.set(.8,0,2.61);
  assert.equal(drive.nearest(null,2),ride);
  drive.enter(ride,drive.start(ride));
  step(60,'KeyW');
  assert.ok(st.speed>5&&pos.z< -2.5);
  step(20,'KeyA','KeyW');
  assert.ok(st.yaw>0&&pos.x<0);
  step(40,'Space');
  assert.equal(st.speed,0);
  const z=pos.z;
  step(45,'KeyS','KeyA');
  assert.ok(st.speed<0&&pos.z>z);
  drive.park();
  assert.equal(st.speed,0);
  assert.equal(ride.active,false);
  assert.deepEqual(ride.point,pos);
});

function rally(){
  const f=fixture();
  Object.assign(f.ride,{shiftAction:'drift',acceleration:7.9,speed:20.8,turnRadius:3.78,length:1.94});
  f.drive.enter(f.ride,f.drive.start(f.ride));
  return f;
}

test('Both Shift keys slide a moving rally hatch sideways and release restores grip',()=>{
  for(const [key,turn,sign] of [['ShiftLeft','KeyA',1],['ShiftRight','KeyD',-1]]){
    const {pos,st,step,drive}=rally();
    step(25,'KeyW',turn,key);
    assert.equal(st.slip,0);
    step(75,'KeyW',key);
    assert.equal(st.slip,0);
    step(23,'KeyW',turn,key);
    assert.ok(sign*st.slip>.36&&Math.abs(st.slip)<.6);
    const from=pos.clone();
    step(1,'KeyW',turn,key);
    const direction=Math.atan2(from.x-pos.x,from.z-pos.z);
    assert.ok(Math.abs(st.yaw-direction-st.slip)<.04);
    step(1,'KeyW');
    assert.ok(sign*st.slip>.3);
    step(64,'KeyW');
    assert.ok(Math.abs(st.slip)<.01);
    step(20,'KeyW',turn,key);
    assert.ok(sign*st.slip>.3);
    drive.park();
    assert.equal(st.slip,0);
  }
});

test('Rally slides respect collisions, and reversing or driving other cars never drifts',()=>{
  const {st,pos,step,wall}=rally();
  wall(-12,-12,24,.1);
  step(85,'KeyW');
  for(let i=0;i<30&&st.speed>0;i++)step(1,'KeyW','KeyD','ShiftLeft');
  assert.equal(st.speed,0);
  assert.equal(st.slip,0);
  assert.ok(pos.z> -11);
  step(60,'KeyS','KeyA','ShiftRight');
  assert.ok(st.speed<0);
  assert.equal(st.slip,0);
  const normal=fixture();
  normal.drive.enter(normal.ride,normal.drive.start(normal.ride));
  normal.step(132,'KeyW');
  normal.step(30,'KeyW','KeyA','ShiftLeft');
  assert.equal(normal.st.slip,0);
});

test('Bumpers and corners stop before thin posts and the campus edge',()=>{
  const {ride,pos,drive,step,wall}=fixture();
  wall(.82,-9,.05,.05);
  assert.equal(drive.quickStart('car').target,ride);
  drive.enter(ride,drive.start(ride));
  step(220,'KeyW');
  assert.ok(pos.z> -6.75&&pos.z< -6.48);
  step(900,'KeyS');
  assert.ok(pos.z<47.8&&pos.z>47.6);
});
test('Pedalling stops when coasting and Space holds a bike still',()=>{
  const {ride,pos,st,drive,step}=fixture('bike',(x,z)=>-.07*z);
  drive.enter(ride,drive.start(ride));
  step(160,'KeyW','ShiftLeft');
  assert.ok(st.phase>0&&st.speed>9&&st.pitch>0&&st.sprint);
  const {phase,roll}=st;
  step(5);
  assert.equal(st.phase,phase);
  assert.notEqual(st.roll,roll);
  step(120,'Space');
  const stopped=pos.clone();
  step(20,'Space','KeyS');
  assert.equal(st.speed,0);
  assert.deepEqual(stopped,pos);
});
test('S brakes before the foot goes down, then backs up without turning the pedals',()=>{
  const {ride,pos,st,drive,step}=fixture('bike');
  drive.enter(ride,drive.start(ride));
  step(60,'KeyW');
  const phase=st.phase;
  step(22,'KeyS');
  assert.ok(st.braking&&st.speed>0);
  assert.equal(st.backstep.amount,0);
  step(15,'KeyS');
  assert.equal(st.speed,0);
  assert.ok(st.backstep.amount>0&&st.backstep.amount<1);
  const stop=pos.z,roll=st.roll;
  step(26,'KeyS','ShiftLeft');
  assert.ok(pos.z>stop&&st.speed<0&&st.speed>=-1.2&&!st.sprint);
  assert.ok(st.roll<roll);
  assert.equal(st.backstep.amount,1);
  const planted=pos.z-st.backstep.reach;
  step(4,'ArrowDown');
  assert.ok(Math.abs(pos.z-st.backstep.reach-planted)<1e-6);
  step(15,'ArrowDown','KeyA');
  assert.ok(st.yaw<0);
  assert.equal(st.phase,phase);
  step(35,'KeyW','KeyS');
  assert.equal(st.speed,0);
  assert.equal(st.backstep.amount,0);
  step(45,'KeyW');
  assert.ok(st.speed>0&&st.phase!==phase);
});
test('a blocked back wheel stops the push, and remounting resets the step',()=>{
  const {ride,pos,st,wall,drive,step}=fixture('bike');
  wall(-1,1.52,2,.15);
  drive.enter(ride,drive.start(ride));
  step(130,'KeyS');
  const {z}=pos;
  assert.ok(z>.62&&z<=1.52-ride.length);
  step(30,'KeyS');
  assert.equal(st.speed,0);
  assert.equal(pos.z,z);
  drive.park();
  drive.enter(ride,drive.start(ride));
  assert.equal(st.backstep.amount,0);
  assert.equal(st.backstep.travel,0);
});
test('the pushing foot follows the road camber beside the wheels',()=>{
  const {ride,st,drive,step}=fixture('bike',(x,z)=>.06*x-.07*z);
  drive.enter(ride,drive.start(ride));
  step(32,'ArrowDown');
  assert.ok(st.speed<0&&st.pitch>0);
  assert.ok(Math.abs(st.backstep.ground-.314*.06)<.0001);
});
test('Rack pickup clears the hoop and ignores only the selected bike body',()=>{
  const {ride,pos,drive,wall}=fixture('bike');
  pos.set(1,0,0);
  ride.body=wall(-.16,-.85,.32,1.7);
  wall(-.2,-.41,.05,.82);
  const pickup=drive.start(ride);
  assert.equal(pickup.x,1);
  assert.ok(Number.isFinite(pickup.yaw));
});

test('bus doors accept a pickup near the front, but the roof cannot pass a low beam',()=>{
  const {ride,pos,drive,wall}=fixture();
  Object.assign(ride,{name:'bus',length:6.04,width:1.31,height:3.34});
  pos.set(-1.88,0,-5.22);
  assert.equal(drive.nearest(null,2),ride);
  assert.equal(drive.quickStart('bus').target,ride);
  const beam=wall(-2,-5,4,.18);
  beam.base=2.75;beam.top=3.8;
  assert.equal(drive.start(ride),null);
  beam.base=3.6;
  assert.ok(drive.start(ride));
});

test('a tracked machine pivots in place and respects its travel speed',()=>{
  const {ride,pos,drive,step,st}=fixture();
  Object.assign(ride,{name:'excavator',tracked:true,speed:2.8,axle:1});
  drive.enter(ride,drive.start(ride));
  step(60,'KeyA');
  assert.ok(st.yaw>.65);
  assert.ok(pos.length()<1e-6);
  step(180,'KeyW');
  assert.equal(st.speed,2.8);
  step(60,'Space');
  assert.equal(st.speed,0);
  step(120,'KeyS');
  assert.ok(st.speed<0&&st.speed>=-2.8);
});

test('machines use their own map category and cannot pivot through parked vehicles',()=>{
  const {ride,drive,step,st,wall}=fixture();
  Object.assign(ride,{name:'excavator',tracked:true});
  assert.equal(drive.quickStart('car'),null);
  assert.equal(drive.quickStart('loader'),null);
  const {target,spawn}=drive.quickStart('excavator');
  drive.enter(target,spawn);
  wall(-1.5,-2.15,.22,.2);
  step(80,'KeyA');
  assert.ok(st.yaw>0&&st.yaw<.35);
});

test('the rotating vehicle envelope rejects distant posts before sampling terrain',()=>{
  const grid=new Grid(16),ride={kind:'car',length:2.21,width:.91};
  let samples=0;
  const drive=driving({grid,shift(){samples++;return 0}},null,()=>0,new Vector3(),{});
  // The obstacle shares one cell with the car and just crosses into the next.
  const rings=[[[15.95,7.9],[16.05,7.9],[16.05,8.1],[15.95,8.1]]];
  const post={rings,base:0,top:2};
  grid.add(post,15.95,7.9,16.05,8.1);
  assert.ok(drive.canPlace(ride,{x:14.5,z:8,yaw:0}));
  assert.equal(samples,0);
  assert.equal(drive.canPlace(ride,{x:14.5,z:8,yaw:Math.PI/2}),false);
  assert.equal(samples,1);
  post.base=2.5;
  post.top=3;
  samples=0;
  assert.ok(drive.canPlace(ride,{x:14.5,z:8,yaw:Math.PI/2}));
  assert.equal(samples,1,'a shared obstacle is tested once across both cells');
});
