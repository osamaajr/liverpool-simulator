import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {nightCycle,markRooms} from '../src/night.js';
import {bakeLights,fixture} from '../src/fixtures.js';
import {glazingUniforms} from '../src/landmarks/glazing.js';
import {U} from '../src/look.js';
import {DEFAULT_TIME,SUNSET} from '../src/time-of-day.js';

test('A lamp follows the street frame, building transform and hill exactly once',()=>{
  const street=new T.Group();
  street.position.set(200,2,70);
  const frame=new T.Matrix4().makeRotationY(Math.PI/2).setPosition(10,0,6);
  fixture(street,frame,3,7,0,'street',3);
  frame.identity();
  const {geometry,count,map,rect}=bakeLights(street,()=>-3);
  assert.equal(count,1);
  const p=geometry.attributes.position;
  assert.deepEqual([p.getX(0),p.getZ(0)],[210,73]);
  assert.ok(Math.abs(p.getY(0)-5.95)<.001);
  const {data,width}=map.image;
  const sample=(x,z)=>data.slice(4*((z-rect.y)*width+x-rect.x),4*((z-rect.y)*width+x-rect.x+1));
  const [r,g,b,h]=sample(213,73);
  assert.ok(r>g&&g>b&&b>0);
  assert.equal(h/4-32,6);
  assert.ok(sample(210,73)[0]<r);
  assert.equal(sample(227,73)[0],0);
});

test('A window lights as a single pane on indexed and flattened façades',()=>{
  const pane=new T.PlaneGeometry(3.2,3).rotateY(.54).translate(12,5,2);
  for(const geometry of [pane.toNonIndexed(),pane]){
    markRooms(geometry);
    const rooms=geometry.attributes.paneRoom;
    for(let j=0;j<rooms.count;j++){
      assert.equal(rooms.getX(j),rooms.getX(0));
      assert.equal(rooms.getY(j),geometry.attributes.position.getY(j)>5?1:0);
    }
  }
  markRooms(new T.BufferGeometry());
});

test('Reversible twilight, vehicle beams, and restoration of daylight without rebuilding lamps',()=>{
  const scene=new T.Scene(),features=new T.Group();
  scene.fog=new T.FogExp2(0xd5e6ff,.0026);
  const material=new T.MeshLambertMaterial();
  features.add(new T.Mesh(new T.PlaneGeometry(),material));
  fixture(features,new T.Matrix4(),20,5,29);
  scene.add(features);
  const cycle=nightCycle({scene,features,sun:new T.DirectionalLight(),hemisphere:new T.HemisphereLight(),
    terrain:{shift:()=>0}});
  const shader={uniforms:{},vertexShader:'',fragmentShader:''};
  material.onBeforeCompile(shader);
  const {streetMap,lampLevel,driving,beamAxis}=shader.uniforms;
  const initial=scene.fog.color.clone(),map=streetMap.value;
  cycle.update(1,SUNSET,{});
  const partial=U.uNight.value;
  assert.ok(partial>0&&partial<1);
  assert.ok(glazingUniforms.uRooms.value>lampLevel.value);
  cycle.update(.13,SUNSET-4,{});
  assert.ok(U.uNight.value>0&&U.uNight.value<partial);
  cycle.update(2,1380,{drivenCar:{frame:new T.Matrix4().makeRotationY(Math.PI/2),
    point:new T.Vector3(10,0,0),length:2,width:.9}});
  assert.equal(lampLevel.value,1);
  assert.equal(U.uNight.value,1);
  assert.equal(beamAxis.value.z,-1);
  assert.equal(driving.value.z,-2);
  assert.ok(driving.value.w>0);
  assert.ok(scene.fog.color.b<initial.b);
  cycle.update(0,1380,{});
  assert.equal(driving.value.w,0);
  cycle.snap(DEFAULT_TIME);
  assert.equal(lampLevel.value,0);
  assert.equal(glazingUniforms.uRooms.value,0);
  assert.equal(U.uNight.value,0);
  assert.ok(scene.fog.color.equals(initial));
  assert.equal(streetMap.value,map);
});

test('N can reverse a time lapse and immediate settings changes cancel it',()=>{
  const scene=new T.Scene(),sun=new T.DirectionalLight(),features=new T.Group();
  scene.fog=new T.FogExp2(0xd5e6ff,.0026);
  const cycle=nightCycle({scene,features,sun,hemisphere:new T.HemisphereLight(),
    terrain:{shift:()=>0,heightAt:()=>3}});
  const map={needsUpdate:false};
  cycle.updateShadows(map,0,0);
  assert.ok(map.needsUpdate);
  map.needsUpdate=false;
  cycle.update(.02,DEFAULT_TIME+.02);
  cycle.updateShadows(map,0,0);
  assert.ok(!map.needsUpdate,'sub-degree steps reuse the last shadow');
  cycle.skipTo(1380);
  cycle.update(1.2,1380);
  const partial=U.uNight.value;
  assert.ok(partial>0&&partial<1);
  cycle.updateShadows(map,0,0);
  assert.ok(map.needsUpdate);
  cycle.skipTo(720);
  cycle.update(.25,720);
  assert.ok(U.uNight.value<partial);
  cycle.snap(1380);
  cycle.update(.4,1380);
  assert.equal(U.uNight.value,1);
  assert.ok(U.uSunDir.value.y<0&&U.uMoonDir.value.y>0);
  assert.ok(sun.position.y>sun.target.position.y);
  cycle.skipTo(720);
  cycle.update(.9,720);
  assert.ok(U.uSunDir.value.x>0,'the return to day passes through eastern dawn');
  map.needsUpdate=false;
  cycle.updateShadows(map,100,100);
  assert.deepEqual(sun.target.position.toArray(),[100,3,100]);
  assert.ok(map.needsUpdate);
});
