import assert from 'node:assert/strict';
import test from 'node:test';
import {PerspectiveCamera,Scene,Vector3} from 'three';
import {guestAvatars} from '../src/guest-avatars.js';
import {appearance} from '../src/appearance.js';

function setup(t,localPosition,camera=new PerspectiveCamera(60,1,.1,100)){
  const previous=globalThis.document;
  const names=[];
  globalThis.document={createElement:()=>({getContext:()=>({
    measureText(text){return {width:text.length*21.6}},
    beginPath(){},roundRect(){},fill(){},stroke(){},fillText(text){names.push(text)}
  })})};
  const scene=new Scene();
  const guests=guestAvatars(scene,camera,localPosition);
  t.after(()=>{
    guests.clear();
    if(previous===undefined)delete globalThis.document;
    else globalThis.document=previous;
  });
  return {scene,camera,guests,names};
}

test('nameplates fit chosen names and survive an outfit change',t=>{
  const {scene,guests,names}=setup(t);
  guests.add('abcdef01','A');
  guests.add('ffff0002','Alex O’Connor');
  guests.update('abcdef01',[0,0,-7,0]);
  guests.update('ffff0002',[3,0,-7,0]);
  guests.setLook('ffff0002',appearance({height:108}));
  guests.tick(.05);
  assert.deepEqual(names,['A','Alex O’Connor']);
  const [short,long]=scene.children.map(root=>root.children.find(n=>n.isSprite));
  assert.ok(long.scale.x>short.scale.x);
  assert.equal(long.scale.y,short.scale.y);
  guests.setAction('ffff0002','jump');
  assert.deepEqual(names.slice(-2),['Alex O’Connor','Jumping']);
  const version=long.material.map.version;
  guests.setAction('ffff0002','jump');
  guests.tick(.05);
  assert.equal(long.material.map.version,version);
  guests.setAction('ffff0002',null);
  assert.equal(names.at(-1),'Alex O’Connor');
});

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

test('players stay visible at a common spawn and labels separate as guests walk away',t=>{
  const local=new Vector3(0,0,-5);
  const {scene,guests}=setup(t,local);
  guests.update('00000000',[0,0,-5,0]);
  guests.update('00010000',[0,0,-5,0]);
  guests.tick(.05);
  const [first,second]=scene.children;
  const label=rig=>rig.getObjectByProperty('isSprite',true);
  assert.equal(first.getObjectByName('male').visible,true);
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

test('matching custom looks share geometry, live edits retain labels and free only unused styles',t=>{
  const {scene,guests,names}=setup(t);
  const [a,b,c]=['00000000','00010000','00020000'];
  const tall=appearance({...appearance('female'),height:110,top:'#aabbcc'});
  guests.update(a);
  guests.setLook(a,tall);
  guests.update(b);
  guests.setLook(b,{...Object.fromEntries(Object.entries(tall).reverse()),top:'#AABBCC'});
  assert.equal(scene.children.length,0);
  guests.update(a,[0,0,-6,0]);
  guests.update(b,[2,0,-6,0]);
  guests.update(c,[0,0,-8,0]);
  guests.tick(.05);
  const [first,second,third]=scene.children;
  const mesh=root=>root.getObjectByProperty('isMesh',true);
  const label=root=>root.getObjectByProperty('isSprite',true);
  const buffer=mesh(first).geometry;
  const firstModel=first.getObjectByName('custom');
  const firstLabel=label(first);
  assert.equal(firstModel.scale.y,1.1);
  assert.ok(firstLabel.position.y>label(third).position.y+.14);
  assert.equal(buffer,mesh(second).geometry);
  assert.notEqual(buffer,mesh(third).geometry);
  let disposed=0;
  buffer.addEventListener('dispose',()=>disposed++);
  guests.setLook(a,{...tall,unrelated:123});
  guests.tick(.05);
  assert.equal(first.getObjectByName('custom'),firstModel);
  guests.setLook(a,appearance('male'));
  guests.tick(.05);
  assert.equal(disposed,0);
  assert.equal(mesh(first).geometry,mesh(third).geometry);
  assert.equal(label(first),firstLabel);
  assert.equal(firstLabel.position.y,label(third).position.y);
  assert.equal(names.length,3);
  guests.remove(b);
  assert.equal(disposed,1);
  guests.setLook(b,tall);
  assert.equal(guests.size,2);
  guests.clear();
  assert.equal(disposed,1);
});

test('build one unique visible style per frame, following the latest pose and outfit without a camera',t=>{
  const {scene,guests}=setup(t,undefined,null);
  const ids=['baba1234','dada1234','cafe1234'];
  for(const [i,id] of ids.entries()){
    guests.update(id);
    guests.setLook(id,appearance({height:101+i}));
    guests.update(id,[i,0,0,0]);
  }
  assert.equal(scene.children.length,3);
  const visible=()=>scene.children.filter(root=>root.visible).length;
  guests.tick(.05);
  assert.equal(visible(),1);
  guests.update(ids[1],[30,0,0,0]);
  guests.setLook(ids[1],appearance({height:108}));
  guests.tick(.05);
  assert.equal(visible(),2);
  assert.equal(scene.children[1].position.x,30);
  assert.equal(scene.children[1].getObjectByName('custom').scale.y,1.08);
  guests.remove(ids[2]);
  guests.tick(.05);
  assert.equal(scene.children.length,2);
  assert.equal(visible(),2);
});

test('studio hides both existing and arriving guests until the next gameplay tick',t=>{
  const {scene,guests}=setup(t);
  guests.update('00000000',[0,0,-4,0]);
  assert.equal(scene.children[0].visible,false);
  guests.tick(.05);
  assert.equal(scene.children[0].visible,true);
  guests.update('00010000');
  guests.hide();
  guests.update('00000000',[0,0,-5,0]);
  guests.update('00010000',[2,0,-6,0]);
  assert.equal(scene.children.length,2);
  assert.ok(scene.children.every(root=>!root.visible));
  guests.tick(.05);
  assert.ok(scene.children.every(root=>root.visible));
});
