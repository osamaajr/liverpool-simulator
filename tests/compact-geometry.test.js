import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from 'three';
import {compactDistricts} from '../src/compact-geometry.js';
import {districtGeometry} from '../src/district-geometry.js';
import {markRooms} from '../src/night.js';

function facade(){
  const g=new T.PlaneGeometry(12,9,24,24).toNonIndexed(),n=g.attributes.position.count;
  const colour=new T.Uint8BufferAttribute(new Uint8Array(4*n).fill(128),4,true);
  const roof=new T.Int16BufferAttribute(new Int16Array(n),1);
  g.setAttribute('color',colour);
  g.setAttribute('roofCode',roof);
  markRooms(g);
  // A corner at offset 3 repeats the position at offset 1. Give each
  // attribute a seam of its own, including a change of sign on a zero.
  g.attributes.normal.setX(3,-0);
  g.attributes.uv.setY(9,.25);
  colour.setW(15,.125);
  roof.setX(21,9012);
  g.attributes.paneRoom.setX(27,.25);
  g.addGroup(0,60,0);
  g.setDrawRange(3,n-3);
  g.computeBoundingSphere();
  return g;
}

function add(scene,geometry=facade(),material=new T.MeshLambertMaterial()){
  const mesh=new T.Mesh(geometry,material);
  mesh.matrixAutoUpdate=false;
  scene.add(mesh);
  return mesh;
}

function expanded(g){
  const result={};
  for(const [name,a] of Object.entries(g.attributes)){
    const bytes=a.itemSize*a.array.BYTES_PER_ELEMENT;
    const source=new Uint8Array(a.array.buffer,a.array.byteOffset,a.array.byteLength);
    const data=new Uint8Array((g.index?.count??a.count)*bytes);
    for(let i=0;i<data.length;i+=bytes){
      const start=g.index?g.index.getX(i/bytes)*bytes:i;
      data.set(source.subarray(start,start+bytes),i);
    }
    result[name]=[a.array.constructor,a.itemSize,a.normalized,data];
  }
  return result;
}

test('indexed and flat batches preserve every triangle corner bit, seam and draw range',async()=>{
  for(const indexed of [false,true]){
    const scene=new T.Scene(),g=facade(),n=g.attributes.position.count;
    if(indexed)g.setIndex(new T.Uint32BufferAttribute(Uint32Array.from({length:n},(_,i)=>n-i-1),1));
    const mesh=add(scene,g),before=expanded(g),bounds=g.boundingSphere.clone();
    if(indexed)mesh.material.customProgramCacheKey=()=> 'campus-glass-1-false-true-campus-tint-evening-';
    await compactDistricts(scene,scene);
    assert.equal(mesh.geometry,g);
    assert.ok(g.index.array instanceof Uint16Array);
    assert.ok(g.attributes.position.count<n);
    assert.deepEqual(expanded(g),before);
    assert.deepEqual(g.groups,[{start:0,count:60,materialIndex:0}]);
    assert.deepEqual(g.drawRange,{start:3,count:n-3});
    assert.deepEqual(g.boundingSphere,bounds);
  }
});

test('a unique leading section does not mask later identical vertices',async()=>{
  const scene=new T.Scene(),g=new T.BufferGeometry();
  const p=new T.Float32BufferAttribute(new Float32Array(3000*3),3);
  for(let i=0;i<p.count;i++)p.setXYZ(i,i<600?i:i%3,0,0);
  g.setAttribute('position',p);
  const before=expanded(g);
  add(scene,g);
  await compactDistricts(scene,scene);
  assert.equal(g.attributes.position.count,600);
  assert.deepEqual(expanded(g),before);
});

test('large batches retain 32-bit indices and survive district GPU release',async()=>{
  const scene=new T.Scene(),g=new T.BufferGeometry(),n=132000;
  const p=new T.Float32BufferAttribute(new Float32Array(n*3),3);
  for(let i=0;i<n;i++)p.setXYZ(i,Math.floor(i/6),i%3,0);
  g.setAttribute('position',p);
  const m=add(scene,g);
  await compactDistricts(scene,scene);
  assert.ok(g.index.array instanceof Uint32Array);
  assert.equal(g.index.array.at(-1),65999);
  const position=g.attributes.position.array,index=g.index.array;
  let released=0;
  g.addEventListener('dispose',()=>released++);
  g.computeBoundingSphere();
  const trim=districtGeometry(scene,[{m,b:g.boundingSphere}]);
  m.visible=false;
  const camera=new T.Vector3(-1000,0,0);
  trim(camera,0,0);
  trim(camera,0,21000);
  assert.equal(released,1);
  assert.equal(g.attributes.position.array,position);
  assert.equal(g.index.array,index);
});

test('shared, animated, mutable and vertex-ID-dependent geometry stays untouched',async()=>{
  const scene=new T.Scene(),features=new T.Group();
  features.matrixAutoUpdate=false;
  scene.add(features);
  scene.add(new T.Mesh(add(features).geometry));
  const outside=new T.BufferGeometry();
  outside.setAttribute('uv',add(features).geometry.attributes.uv);
  scene.add(new T.Mesh(outside));
  add(features).userData.mobile=true;
  add(features).matrixAutoUpdate=true;
  add(features).geometry.attributes.color.setUsage(T.DynamicDrawUsage);
  add(features).geometry.attributes.position.onUpload(()=>{});
  add(features).material.onBeforeCompile=s=>{s.vertexShader='int i=gl_VertexID;'+s.vertexShader};
  add(features,facade(),new T.ShaderMaterial({vertexShader:'void main(){int id=gl_VertexID;}'}));
  await compactDistricts(scene,features);
  for(const mesh of features.children)assert.equal(mesh.geometry.index,null);
});
