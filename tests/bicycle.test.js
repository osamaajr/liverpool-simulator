import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {cycleGreen} from '../src/landmarks/bicycle.js';
import {movingBicycle} from '../src/transport.js';

test('the frame and forks stay rigid throughout a pedal stroke and a turn',()=>{
  const {bike,animate}=movingBicycle(T,new T.MeshBasicMaterial({vertexColors:true}));
  const frame=bike.getObjectByName('Bicycle frame');
  const green=new T.Color(cycleGreen),sample=new T.Color();
  const bounds=new T.Box3();
  // A tube accidentally batched with the crank can look fine at rest.
  bike.traverse(mesh=>{
    if(!mesh.isMesh)return;
    const {position,color}=mesh.geometry.attributes;
    for(let i=0;i<position.count;i++){
      sample.fromBufferAttribute(color,i);
      if(Math.abs(sample.g-green.g)+Math.abs(sample.r-green.r)+Math.abs(sample.b-green.b)>1e-5)continue;
      assert.equal(mesh.name,frame.name);
      bounds.expandByPoint(new T.Vector3().fromBufferAttribute(position,i));
    }
  });
  assert.ok(bounds.min.x<-.53&&bounds.max.x>.53);
  const origin=new T.Vector3(),up=new T.Vector3(0,1,0);
  for(let i=0;i<=16;i++){
    const phase=i/16,roll=phase*16,steer=Math.sin(phase*2*Math.PI);
    animate({phase,roll,steer});
    bike.updateMatrixWorld(true);
    assert.ok(frame.matrixWorld.equals(new T.Matrix4()));
    for(const side of [-1,1]){
      const wheel=bike.getObjectByName(side===1?'frontWheel':'rearWheel');
      assert.ok(wheel.getWorldPosition(origin).distanceTo(new T.Vector3(side*.533,.365,0))<1e-6);
      assert.equal(wheel.rotation.z,-roll);
      const pedal=bike.getObjectByName(side===1?'rightPedal':'leftPedal');
      const a=phase*2*Math.PI;
      const target=new T.Vector3(side*.138*Math.sin(a),.321+side*.138*Math.cos(a),0);
      assert.ok(pedal.getWorldPosition(origin).distanceTo(target)<1e-6);
      assert.ok(up.clone().transformDirection(pedal.matrixWorld).distanceTo(up)<1e-6);
    }
  }
});
