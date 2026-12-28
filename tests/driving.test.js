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
test('Pedalling stops when coasting, braking never reverses a bike',()=>{
  const {ride,pos,st,drive,step}=fixture('bike',(x,z)=>-.07*z);
  drive.enter(ride,drive.start(ride));
  step(160,'KeyW','ShiftLeft');
  assert.ok(st.phase>0&&st.speed>9&&st.pitch>0&&st.sprint);
  const {phase,roll}=st;
  step(5);
  assert.equal(st.phase,phase);
  assert.notEqual(st.roll,roll);
  step(120,'KeyS');
  const stopped=pos.clone();
  step(20,'KeyS');
  assert.equal(st.speed,0);
  assert.deepEqual(stopped,pos);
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
