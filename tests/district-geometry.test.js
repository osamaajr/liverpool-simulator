import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {districtGeometry} from '../src/district-geometry.js';
import {inRange} from '../src/flight-view.js';

const far=new T.Vector3(600,0,0),near=new T.Vector3();
const facade=()=>new T.PlaneGeometry(10,10,48,48);
function world(){
  const scene=new T.Scene(),distant=[],released=[];
  function add(m=new T.Mesh(facade())){
    m.matrixAutoUpdate=false;
    scene.add(m);
    m.geometry.computeBoundingSphere();
    distant.push({m,b:m.geometry.boundingSphere.clone()});
    m.geometry.addEventListener('dispose',()=>released.push(m));
    return m;
  }
  function start(){
    const trim=districtGeometry(scene,distant);
    return (now,camera=far,range=0)=>{
      for(const {m,b} of distant)m.visible=inRange(camera,b,m.userData.limit??365,range);
      trim(camera,range,now);
    };
  }
  return {scene,add,start,released};
}

test('long-hidden geometry releases once, retains all CPU data and can return immediately',()=>{
  const {add,start,released}=world();
  const m=add(),g=m.geometry,position=g.attributes.position,array=position.array,index=g.index;
  m.castShadow=true;
  const render=start();
  render(0);
  render(19000);
  assert.equal(released.length,0);
  render(21000);
  render(45000);
  assert.deepEqual(released,[m]);
  render(45001,near);
  assert.ok(m.visible&&m.castShadow);
  assert.equal(m.geometry,g);
  assert.equal(g.attributes.position,position);
  assert.equal(position.array,array);
  assert.equal(g.index,index);
  render(45002);
  render(66000);
  assert.equal(released.length,2);
});

test('border approaches and overhead views reset the cold timer without changing visibility',()=>{
  const {add,start,released}=world();
  const m=add();
  m.userData.limit=100;
  const render=start();
  render(0);
  render(21000,new T.Vector3(125,0,0));
  assert.equal(m.visible,false);
  render(22000);
  render(43000,new T.Vector3(600,500,0),575);
  assert.equal(m.visible,false);
  render(44000,new T.Vector3(600,500,0),650);
  assert.equal(m.visible,true);
  render(45000);
  render(63000);
  assert.equal(released.length,0);
  render(66000);
  assert.deepEqual(released,[m]);
});

test('shared geometry, attributes, indices and typed-array views stay resident',()=>{
  const {scene,add,start,released}=world();
  scene.add(new T.Mesh(add().geometry));
  const g=add().geometry,other=new T.BufferGeometry();
  other.setAttribute('position',g.attributes.position);
  other.setAttribute('normal',new T.BufferAttribute(add().geometry.attributes.normal.array.subarray(0,3),3));
  other.setIndex(add().geometry.index);
  scene.add(new T.Mesh(other));
  const eligible=add();
  const render=start();
  render(0);
  render(21000);
  assert.deepEqual(released,[eligible]);
});

test('mobile, mutable, instanced, replaced and small geometries never enter the release queue',()=>{
  const {scene,add,start,released}=world();
  const vehicle=new T.Group();
  scene.add(vehicle);
  vehicle.add(add());
  add().userData.mobile=true;
  add().matrixAutoUpdate=true;
  add().geometry.attributes.position.setUsage(T.DynamicDrawUsage);
  add().geometry.attributes.position.onUpload(()=>{});
  add().geometry.morphAttributes.position=[new T.Float32BufferAttribute([0,1,0],3)];
  add(new T.InstancedMesh(facade(),new T.MeshBasicMaterial(),1));
  add(new T.Mesh(new T.BoxGeometry()));
  const replaced=add(),moving=add();
  const render=start();
  render(0);
  replaced.geometry=facade();
  moving.userData.mobile=true;
  render(21000);
  assert.equal(released.length,0);
});

test('disposal bursts are bounded and each eligible mesh gets a turn',()=>{
  const {add,start,released}=world();
  const count=70;
  for(let i=0;i<count;i++)add();
  const render=start();
  render(0);
  render(100);
  for(let i=0;i<count;i++){
    const before=released.length;
    render(21000+i*16);
    assert.ok(released.length-before<=2);
  }
  assert.equal(released.length,count);
  assert.equal(new Set(released).size,count);
});
