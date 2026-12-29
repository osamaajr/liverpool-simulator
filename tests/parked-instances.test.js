import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {CycleFleet} from '../src/parked-instances.js';

test('cycle racks cull independently and retain stable ride indices when moved',()=>{
  const fleet=new CycleFleet('cycles',3);
  const frames=[-220,220,-218].map(z=>new T.Matrix4().makeTranslation(0,0,z));
  const geometry=new T.BoxGeometry(1,1,1),material=new T.MeshBasicMaterial();
  frames.forEach((frame,i)=>fleet.setMatrixAt(i,frame));
  fleet.finish(geometry,material);
  assert.equal(fleet.children.length,2);
  assert.ok(fleet.children.every(mesh=>mesh.geometry===geometry&&mesh.material===material&&mesh.userData.mobile));
  const frame=new T.Matrix4();
  frames.forEach((expected,i)=>{
    fleet.getMatrixAt(i,frame);
    assert.deepEqual(frame.elements,expected.elements);
  });
  const camera=new T.PerspectiveCamera(62,1,.09,9000);
  const view=new T.Frustum().setFromProjectionMatrix(camera.projectionMatrix);
  const visible=()=>fleet.children.filter(mesh=>view.intersectsObject(mesh)).reduce((n,m)=>n+m.count,0);
  assert.equal(visible(),2);
  const version=fleet.children[0].instanceMatrix.version;
  fleet.setMatrixAt(1,new T.Matrix4().makeTranslation(0,0,-17));
  assert.equal(visible(),3);
  assert.equal(fleet.children[0].instanceMatrix.version,version);
  fleet.setMatrixAt(1,frames[1]);
  assert.equal(visible(),2);
});
