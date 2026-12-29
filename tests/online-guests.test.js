import assert from 'node:assert/strict';
import test from 'node:test';
import {PerspectiveCamera,Scene,Vector3} from 'three';
import {guestAvatars} from '../src/guest-avatars.js';

function setup(t,localPosition){
  const previous=globalThis.document;
  const names=[];
  globalThis.document={createElement:()=>({getContext:()=>({
    beginPath(){},roundRect(){},fill(){},stroke(){},fillText(text){names.push(text)}
  })})};
  const scene=new Scene(),camera=new PerspectiveCamera(60,1,.1,100);
  const guests=guestAvatars(scene,camera,localPosition);
  t.after(()=>{
    guests.clear();
    if(previous===undefined)delete globalThis.document;
    else globalThis.document=previous;
  });
  return {scene,camera,guests,names};
}

test('19 guests share avatar buffers, animate independently and release every label',t=>{
  const {scene,guests,names}=setup(t);
  const ids=Array.from({length:19},(_,i)=>(0xabcd+i).toString(16)+'0000');
  guests.update(ids[0]);
  assert.equal(guests.size,1);
  assert.equal(scene.children.length,0);
  ids.forEach((id,i)=>guests.update(id,[i,0,-5,0]));
  assert.equal(guests.size,19);
  assert.equal(scene.children.length,19);
  assert.equal(names[0],'Guest ABCD');
  const buffers=new Set(),labels=new Set();
  let meshes=0,disposed=0,freed=0;
  scene.traverse(node=>{
    if(node.isSprite){
      labels.add(node.material);
      labels.add(node.material.map);
    }
    if(!node.isMesh)return;
    meshes++;
    buffers.add(node.geometry);
  });
  assert.equal(labels.size,38);
  assert.ok(buffers.size);
  assert.equal(meshes,19*buffers.size);
  for(const buffer of buffers)buffer.addEventListener('dispose',()=>disposed++);
  for(const resource of labels)resource.addEventListener('dispose',()=>freed++);
  const [first,second]=scene.children;
  guests.update(ids[0],[ids[0],1,0,-5,1],1);
  guests.tick(.1);
  assert.equal(names.length,19);
  assert.notEqual(first.getObjectByName('rightShoe').rotation.x,second.getObjectByName('rightShoe').rotation.x);
  assert.equal(second.rotation.y,0);
  assert.ok(first.rotation.y>0&&first.rotation.y<1);
  guests.remove(ids[0]);
  assert.equal(disposed,0);
  assert.equal(freed,2);
  guests.clear();
  guests.clear();
  assert.equal(disposed,buffers.size);
  assert.equal(freed,labels.size);
  assert.equal(scene.children.length,0);
  assert.equal(guests.size,0);
});

test('offscreen guests keep moving, turn by the short arc and snap across map jumps',t=>{
  const {scene,camera,guests}=setup(t);
  const id='faecb872';
  guests.update(id,[0,0,10,3.1]);
  const rig=scene.children[0],shoe=rig.getObjectByName('rightShoe');
  const initial=shoe.rotation.x;
  guests.update(id,[1,0,10,-3.1]);
  guests.tick(.05);
  assert.ok(rig.position.x>0&&rig.position.x<1);
  assert.ok(rig.rotation.y>3.1&&rig.rotation.y<3.2);
  assert.equal(rig.visible,false);
  assert.equal(shoe.rotation.x,initial);
  camera.rotation.y=Math.PI;
  guests.tick(.05);
  assert.equal(rig.visible,true);
  assert.notEqual(shoe.rotation.x,initial);
  guests.update(id,[1,0,60,0]);
  guests.tick(.05);
  assert.deepEqual(rig.position.toArray(),[1,0,60]);
  assert.equal(rig.rotation.y,0);
  assert.equal(rig.getObjectByProperty('isSprite',true).visible,false);
});

test('the common spawn stays clear and labels separate as guests walk away',t=>{
  const local=new Vector3(0,0,-5);
  const {scene,guests}=setup(t,local);
  guests.update('00000000',[0,0,-5,0]);
  guests.update('00010000',[0,0,-5,0]);
  guests.tick(.05);
  const [first,second]=scene.children;
  const label=rig=>rig.getObjectByProperty('isSprite',true);
  assert.equal(first.getObjectByName('male').visible,false);
  assert.equal(label(first).visible,true);
  assert.equal(label(second).visible,false);
  guests.update('00010000',[2,0,-5,0]);
  guests.tick(.1);
  assert.equal(label(second).visible,true);
  assert.equal(second.getObjectByName('male').visible,true);
  local.x=-1;
  guests.tick(.05);
  assert.equal(first.getObjectByName('male').visible,true);
});
