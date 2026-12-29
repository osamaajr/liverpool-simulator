import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector3} from 'three';
import {buildGulls} from '../src/gulls.js';
import {solarState} from '../src/time-of-day.js';

test('gulls flap and glide in daylight, hold position on redraw and disappear at night',()=>{
  const {mesh,update}=buildGulls([],()=>0);
  const camera=new Vector3(4,3,-24),day=solarState(840).y;
  const wings=mesh.geometry.getAttribute('flight');
  update(0,camera,day);
  assert.ok(mesh.isInstancedMesh&&mesh.visible&&mesh.count>0&&mesh.count<wings.count);
  const start=mesh.instanceMatrix.array.slice(),stroke=wings.array.slice();
  const pos=new Vector3().fromArray(start,12);
  const forward=new Vector3().fromArray(start,8).normalize();
  assert.equal(wings.getZ(0),1);
  update(0,camera,.05);
  assert.deepEqual(mesh.instanceMatrix.array,start);
  assert.ok(wings.getZ(0)>0&&wings.getZ(0)<1);
  update(1/30,camera,day);
  const step=new Vector3().fromArray(mesh.instanceMatrix.array,12).sub(pos);
  assert.ok(step.length()>.15&&step.length()<.55);
  assert.ok(step.normalize().dot(forward)>.99);
  assert.notDeepEqual(wings.array,stroke);
  const frame=mesh.instanceMatrix.array.slice();
  update(0,camera,solarState(1380).y);
  assert.equal(mesh.visible,false);
  assert.equal(mesh.count,0);
  update(0,camera,day);
  assert.deepEqual(mesh.instanceMatrix.array,frame);
  update(0,new Vector3(8000,0,0),day);
  assert.equal(mesh.count,0);
});

test('flocks clear the full footprint of a tall roof including its ground adjustment',()=>{
  const roof={box:[-50,-30,50,90],top:95,roofLift:8};
  const {mesh,update}=buildGulls([roof],()=>0);
  const camera=new Vector3(0,2,30),pos=new Vector3();
  let crossings=0;
  for(let t=0;t<100;t+=.25){
    update(.25,camera,1);
    for(let i=0;i<mesh.count;i++){
      pos.fromArray(mesh.instanceMatrix.array,16*i+12);
      if(Math.abs(pos.x)>50||pos.z< -30||pos.z>90)continue;
      assert.ok(pos.y>roof.top+roof.roofLift+4);
      crossings++;
    }
  }
  assert.ok(crossings>0);
});
