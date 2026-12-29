import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {trimDistrictDraws} from '../src/district-draws.js';

function strip(scene,indexed=false){
  const count=5000,xyz=new Float32Array(count*9);
  for(let i=0;i<count;i++){
    const x=i*.02-50;
    xyz.set([x,0,0,x+.02,0,0,x,.5,.2],9*i);
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.BufferAttribute(xyz,3));
  if(indexed)geometry.setIndex(new T.Uint16BufferAttribute(Uint16Array.from({length:count*3},(_,i)=>count*3-i-1),1));
  const mesh=new T.Mesh(geometry,new T.MeshLambertMaterial());
  mesh.matrixAutoUpdate=false;
  scene.add(mesh);
  return mesh;
}

function range(mesh,camera,material=mesh.material){
  const g=mesh.geometry,before={...g.drawRange};
  camera.updateMatrixWorld();
  mesh.onBeforeRender(null,mesh.parent,camera,g,material,null);
  const trimmed={...g.drawRange};
  mesh.onAfterRender(null,mesh.parent,camera,g,material,null);
  assert.deepEqual(g.drawRange,before);
  return trimmed;
}

test('perspective trimming skips only triangles outside a camera plane and leaves the shadow range intact',()=>{
  for(const indexed of [false,true]){
    const scene=new T.Scene(),mesh=strip(scene,indexed),g=mesh.geometry;
    mesh.matrix.makeRotationY(.39).scale(new T.Vector3(1.2,.7,1)).setPosition(2,0,-1);
    scene.updateMatrixWorld(true);
    if(indexed)g.setDrawRange(93,14820);
    const original={...g.drawRange};
    trimDistrictDraws(scene,scene);
    const camera=new T.PerspectiveCamera(63,1.4,.09,9000);
    camera.setViewOffset(1024,768,136,146,736,521);
    for(const [x,y,z] of [[0,2,10],[-15,-1,5],[20,4,20],[0,0,-20],[0,125,.1]]){
      camera.position.set(x,y,z);
      camera.lookAt(x*.5,0,0);
      const {start,count}=range(mesh,camera);
      if(x===0&&y===2)assert.ok(start>original.start&&count>0&&count<original.count);
      const view=new T.Frustum().setFromProjectionMatrix(
        new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
      const vertices=[new T.Vector3(),new T.Vector3(),new T.Vector3()];
      const end=Math.min(g.attributes.position.count,original.start+original.count);
      for(let i=original.start;i<end;i+=3){
        if(i>=start&&i<start+count)continue;
        vertices.forEach((v,j)=>v.fromBufferAttribute(g.attributes.position,g.index?g.index.getX(i+j):i+j)
          .applyMatrix4(mesh.matrixWorld));
        assert.ok(view.planes.some(p=>vertices.every(v=>p.distanceToPoint(v)<0)));
      }
      mesh.onBeforeShadow();
      assert.deepEqual(g.drawRange,original);
    }
  }
});

test('the padded edge and final short block stay conservative across opposite views',()=>{
  const scene=new T.Scene(),mesh=strip(scene),camera=new T.PerspectiveCamera(90,1,.1,100);
  trimDistrictDraws(scene,scene);
  camera.position.set(60.02,0,10);
  const {start,count}=range(mesh,camera);
  assert.ok(start>0&&count>0);
  assert.equal(start+count,mesh.geometry.attributes.position.count);
  camera.position.x=60.3;
  assert.equal(range(mesh,camera).count,0);
  camera.position.set(-60.02,0,10);
  assert.equal(range(mesh,camera).start,0);
  assert.ok(range(mesh,camera).count>0);
});

test('bypass unsupported views, override passes and changed positions',()=>{
  const scene=new T.Scene(),mesh=strip(scene);
  trimDistrictDraws(scene,scene);
  const camera=new T.PerspectiveCamera();
  camera.position.set(100,0,1);
  assert.equal(range(mesh,camera).count,0);
  assert.equal(range(mesh,new T.OrthographicCamera()).count,Infinity);
  assert.equal(range(mesh,camera,new T.MeshDepthMaterial()).count,Infinity);
  mesh.geometry.attributes.position.needsUpdate=true;
  assert.equal(range(mesh,camera).count,Infinity);
});

test('custom render callbacks, shared geometry and moving or displaced vertices keep their own draws',()=>{
  const scene=new T.Scene();
  const custom=strip(scene),callback=()=>{};
  custom.onBeforeRender=callback;
  const shared=strip(scene);
  scene.add(new T.Mesh(shared.geometry));
  strip(scene).userData.mobile=true;
  strip(scene).material.displacementMap=new T.Texture();
  strip(scene).material=new T.ShaderMaterial();
  strip(scene).geometry.attributes.position.setUsage(T.DynamicDrawUsage);
  trimDistrictDraws(scene,scene);
  assert.equal(custom.onBeforeRender,callback);
  for(const mesh of scene.children)assert.equal(mesh.onAfterRender,T.Mesh.prototype.onAfterRender);
});
