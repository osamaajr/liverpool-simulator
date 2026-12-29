import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {districtTextures} from '../src/district-textures.js';
import {withinDistrict} from '../src/district-range.js';

function fixture(){
  const scene=new T.Scene(),distant=[],released=[],uploads=[];
  const renderer={initTexture:map=>uploads.push(map)};
  function texture(size=2048){
    const map=new T.CanvasTexture({width:size,height:size});
    map.addEventListener('dispose',()=>released.push(map));
    return map;
  }
  function add(x=0,map=texture()){
    const m=new T.Mesh(new T.PlaneGeometry(),new T.MeshLambertMaterial({map}));
    m.matrixAutoUpdate=false;
    scene.add(m);
    distant.push({m,b:new T.Sphere(new T.Vector3(x,0,0),5)});
    return m;
  }
  function start(){
    const stream=districtTextures(scene,distant,renderer);
    return (now,x=800,range=0)=>{
      const camera=new T.Vector3(x,range?300:0,0);
      for(const entry of distant)entry.m.visible=withinDistrict(camera,entry,range);
      stream(camera,range,now);
    };
  }
  return {scene,texture,add,released,uploads,start};
}

test('all users must be distant for the full grace period before a shared atlas leaves GPU memory',()=>{
  const {add,released,uploads,start}=fixture();
  const a=add(),map=a.material.map,b=add(800,map);
  const canvas=map.image,source=map.source,version=map.version;
  const frame=start();
  frame(0);
  frame(35000);
  assert.equal(b.visible,true);
  frame(36000,1400);
  frame(55000,1400);
  assert.equal(released.length,0);
  frame(57000,1400);
  frame(90000,1400);
  assert.deepEqual(released,[map]);
  assert.equal(map.source,source);
  assert.equal(map.image,canvas);
  assert.equal(map.version,version);
  frame(91000,402);
  assert.equal(uploads.length,0);
  frame(92000,390);
  assert.equal(a.visible,false);
  assert.deepEqual(uploads,[map]);
  frame(93000,400);
  frame(120000,400);
  assert.equal(released.length,1);
  frame(121000,0);
  assert.equal(a.visible,true);
  assert.equal(a.material.map,map);
  assert.equal(uploads.length,1);
});

test('keep dynamic, small, cloned, non-district and shader sources resident',()=>{
  const {scene,texture,add,start,released}=fixture();
  add().userData.mobile=true;
  add().material.userData.night='clock';
  add(0,texture(256));
  const moving=add(),replaced=add(),edited=add();
  const map=add().material.map;
  add(700,map.clone());
  const outside=add().material.map;
  scene.add(new T.Mesh(undefined,new T.MeshBasicMaterial({map:outside})));
  const shader=add().material.map;
  scene.add(new T.Mesh(undefined,new T.ShaderMaterial({uniforms:{ink:{value:shader}}})));
  const other=add().material.map;
  scene.add(new T.Mesh(undefined,new T.MeshBasicMaterial({alphaMap:other})));
  const frame=start();
  frame(0);
  moving.matrixAutoUpdate=true;
  replaced.material.map=texture();
  edited.material.map.needsUpdate=true;
  frame(21000);
  assert.deepEqual(released,[]);
});

test('teleports, flight and narrow fittings retain the original draw distances and bound background uploads',()=>{
  const {add,start,released,uploads}=fixture();
  const a=add(),b=add(),c=add();
  c.userData.limit=80;
  const frame=start();
  frame(0);
  frame(22000);
  assert.equal(released.length,1);
  frame(22001);
  frame(22002);
  assert.equal(released.length,3);
  frame(22003,800,810);
  assert.ok(a.visible&&b.visible&&!c.visible);
  assert.equal(uploads.length,0);
  frame(22005,97,810);
  assert.equal(c.visible,false);
  assert.deepEqual(uploads,[c.material.map]);
  frame(22006,84);
  assert.equal(c.visible,true);
  frame(23000);
  for(let i=0;i<3;i++)frame(44000+i);
  assert.equal(released.length,6);
  frame(45000,390);
  assert.equal(uploads.length,2);
  frame(45001,390);
  assert.equal(uploads.length,3);
});
