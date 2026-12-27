import test from 'node:test';
import assert from 'node:assert/strict';
import {Box3} from 'three';
import {appearance,looks,options,randomLook,tryOutfit} from '../src/appearance.js';
import {createAvatar} from '../src/avatar.js';

test('saved looks are validated without changing the starter or accepting extra fields',()=>{
  const starter=appearance('male');
  assert.deepEqual(starter,looks[1].style);
  assert.deepEqual(appearance('female'),looks[0].style);
  const saved=appearance({hair:'unknown',eyes:'#aB3dEf',skin:'red',glasses:1,height:75,build:162,
    shoulders:NaN,freckles:'false',unrecognised:42});
  assert.deepEqual(saved,{...starter,eyes:'#ab3def',height:90,build:140});
  assert.deepEqual(appearance(null),starter);
  for(const style of [...looks.map(l=>l.style),...Array.from({length:16},randomLook)]){
    const restored=appearance(JSON.parse(JSON.stringify(style)));
    assert.deepEqual(restored,style);
    assert.notEqual(restored,style);
  }
});

test('trying on an outfit keeps the current face, hair, headwear, proportions and jewellery',()=>{
  const original=appearance({hair:'Waves',headwear:'Turban',height:93,eyes:'#738842',wrist:'Watch',highlights:true});
  const changed=tryOutfit(original,looks.find(l=>l.name==='Ellis').style);
  assert.deepEqual(changed,{...original,jacket:'Rugby',top:'#1a5649',pants:'Shorts',bag:'None',
    shoes:'Runners',shoeTrim:'#d06f54'});
  assert.equal(original.jacket,'Varsity');
  assert.deepEqual(appearance(JSON.parse(JSON.stringify(changed))),changed);
});

test('saved headwear stays available without being applied by a starter or shuffle',()=>{
  assert.equal(appearance({headwear:'Turban',hair:'Locs'}).headwear,'Turban');
  for(const style of [...looks.map(l=>l.style),...Array.from({length:50},randomLook)])
    assert.notEqual(style.headwear,'Turban');
});

test('starter and custom rigs stay grounded, animate and release their geometry',()=>{
  const samples=looks.map(l=>l.style);
  for(const [key,values] of Object.entries(options)){
    for(const [i,value] of values.entries()){
      const shape=i%2?{height:110,build:140,shoulders:112}:{height:90,build:80,shoulders:88};
      samples.push({...appearance(),...shape,[key]:value,freckles:true});
    }
  }
  for(const style of samples){
    const {pose,rig,eyeHeight,dispose}=createAvatar(style);
    const bounds=new Box3().setFromObject(rig,true);
    assert.ok(Math.abs(bounds.min.y)<.01,`Ground contact at ${bounds.min.y}`);
    assert.ok(eyeHeight>1.45&&eyeHeight<bounds.max.y);
    const live=new Set();
    rig.traverse(node=>{
      if(!node.isMesh)return;
      const geometry=node.geometry;
      live.add(geometry);
      geometry.addEventListener('dispose',()=>live.delete(geometry));
      for(const name of ['position','color','normal']){
        const attr=geometry.getAttribute(name);
        assert.equal(attr.count,geometry.getAttribute('position').count);
        assert.ok(attr.array.every(Number.isFinite));
      }
    });
    assert.ok(live.size>0);
    for(const args of [[1,false],[1,true],[1,true,1],...[ 'bench','table','stool','scooter' ].map(k=>[0,false,0,k]),[0,false]]){
      pose(.1,.38,...args);
      rig.updateMatrixWorld(true);
      rig.traverse(node=>assert.ok(node.matrixWorld.elements.every(Number.isFinite)));
    }
    dispose();
    assert.equal(live.size,0);
  }
});
