import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {sampleRide,sameRide,validRide} from '../src/online-ride.js';
import {guestAvatars} from '../src/guest-avatars.js';
import {movingBicycle} from '../src/transport.js';
import {buildPerformanceCar,models} from '../src/performance-cars.js';
import {responseCars} from '../src/response-cars.js';
import {buildMotorcycle,motorcycles} from '../src/motorcycles.js';
import {doubleDecker,buildDoubleDecker} from '../src/double-decker.js';

test('the Worker accepts every vehicle on the map, plus scooters and race loans',()=>{
  const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
  const menu=html.match(/<select id="vehicle"[^>]*>([\s\S]*?)<\/select>/)[1];
  const fleet=[...menu.matchAll(/<option value="([^"]+)"/g)].map(m=>m[1]);
  assert.ok(fleet.length>0);
  for(const model of [...fleet,'car','bike','scooter','race'])assert.ok(validRide([model,0,0]),model);
  assert.ok(validRide(null));
  for(const packet of [false,'bike',[],{},['car'],[{},0,0],['constructor',0,0],
    ['car',-1,0],['bus',.5,0],['scooter',1,0],['race',0,1],['bike',0,0,1],
    ['police car',1,3],['van',0,1],['car',65536,0],['car',Infinity,0]]){
    assert.equal(validRide(packet),false);
  }
});

test('ride updates are independent of movement and preserve exact fleet slots and previous signals',()=>{
  const police={name:'police car',signals:0},bike={kind:'bike'},car={kind:'car'};
  const player={state:{},rideLibrary:{rides:[car,bike,police]},previewRide:()=>bike};
  assert.equal(sampleRide(player),null);
  player.state.activity='car';
  player.drivenCar=police;
  const first=sampleRide(player);
  assert.deepEqual(first,['police car',2,0]);
  player.state.speed=13;
  assert.equal(sampleRide(player),first);
  police.signals=2;
  const second=sampleRide(player);
  assert.deepEqual(second,['police car',2,2]);
  assert.ok(!sameRide(first,second)&&sameRide(second,[...second]));
  player.drivenCar=car;
  assert.deepEqual(sampleRide(player),['car',0,0]);
  player.drivenCar={temporary:true};
  assert.deepEqual(sampleRide(player),['race',0,0]);
  player.state.activity='bike';
  assert.deepEqual(sampleRide(player),['bike',1,0]);
  player.state.activity='scooter';
  assert.deepEqual(sampleRide(player),['scooter',0,0]);
  player.state.activity=null;
  assert.equal(sampleRide(player),null);
  assert.ok(sameRide(null,null)&&!sameRide(null,first)&&!sameRide(first,null));
});

const paint=new T.MeshLambertMaterial({vertexColors:true}),windows=new T.MeshBasicMaterial();
const rival=buildPerformanceCar(paint,models[0],0x057ad4);
const car=buildPerformanceCar(paint,responseCars[0],responseCars[0].colours[0]);
const motor={...motorcycles[0],motorcycle:true,driver:0};
const bus=buildDoubleDecker(T,paint);
const machine=buildMotorcycle(T,paint,motor);
const rides=[
  {kind:'bike',preview:new T.Group(),length:.855,width:.16},
  {kind:'car',preview:car.detail,cabin:car.detail.layout,width:.91,...responseCars[0]},
  {kind:'car',preview:machine,cabin:motor,...motor},
  {kind:'car',preview:bus,cabin:bus.userData.cabin,...doubleDecker}
];
const library={rides,paint,windows,bike:movingBicycle(T,paint).bike,
  scooter:{parked:new T.BoxGeometry()},raceCars:()=>({rival})};

function setup(t,camera=null){
  const previous=globalThis.document;
  globalThis.document={createElement:()=>({getContext:()=>({
    measureText(){return {width:216}},
    beginPath(){},roundRect(){},fill(){},stroke(){},fillText(){}
  })})};
  const scene=new T.Scene(),local=new T.Vector3();
  const peers=guestAvatars(scene,camera,local,{rideLibrary:library});
  t.after(()=>{
    peers.clear();
    if(previous)globalThis.document=previous;
    else delete globalThis.document;
  });
  return {scene,peers,local};
}

test('a full remote grid shares race buffers, mounts progressively and parks without touching local assets',t=>{
  const {scene,peers}=setup(t);
  let released=0;
  rival.detail.shell.addEventListener('dispose',()=>released++);
  for(let i=0;i<19;i++){
    const id=('10000000'+i).slice(-8);
    peers.update(id);
    peers.setRide(id,['race',0,0]);
    peers.update(id,[i*3,0,-7,0]);
  }
  const cars=()=>scene.getObjectsByProperty('name','Guest ride · race');
  peers.tick(.016);
  assert.equal(cars().length,1);
  for(let i=1;i<19;i++)peers.tick(.016);
  assert.equal(cars().length,19);
  for(const car of cars()){
    assert.equal(car.children[0].children[0].geometry,rival.detail.shell);
    assert.equal(car.parent.getObjectByName('male').position.x,rival.detail.layout.driver);
  }
  const [a,b]=cars();
  const driver=a.parent.getObjectByName('male');
  peers.update('00000000',[0,0,-9,.12]);
  peers.tick(.05);
  assert.ok(a.parent.position.z< -7&&a.parent.position.z> -9);
  assert.notEqual(a.getObjectByName('Spokes').rotation.z,b.getObjectByName('Spokes').rotation.z);
  peers.tick(.1);
  assert.equal(a.parent.position.z,-9);
  peers.setRide('00000000',null);
  peers.tick(.016);
  assert.equal(cars().length,18);
  assert.deepEqual(driver.position.toArray(),[0,0,0]);
  assert.ok(driver.visible&&driver.quaternion.equals(new T.Quaternion()));
  peers.clear();
  assert.equal(released,0);
  assert.equal(scene.children.length,0);
});

test('visible riders use independent forks, pedals and steering, with correct grip placement on a turn',t=>{
  const {scene,peers}=setup(t);
  const id='00110011';
  peers.update(id,[0,0,-7,0]);
  peers.setRide(id,['bike',0,0]);
  peers.tick(.016);
  peers.update(id,[0,0,-8,.12]);
  peers.tick(.05);
  assert.notEqual(scene.getObjectByName('crank').rotation.z,0);
  assert.equal(library.bike.getObjectByName('crank').rotation.z,0);
  peers.setRide(id,['scooter',0,0]);
  peers.tick(.016);
  assert.equal(scene.getObjectByName('Guest ride · scooter').position.z,-.12);
  assert.equal(scene.getObjectByName('crank'),undefined);
  peers.setRide(id,['motorbike',2,0]);
  peers.tick(.016);
  peers.update(id,[0,.1,-9,.22]);
  peers.tick(.1);
  const fork=scene.getObjectByName('Steering');
  assert.ok(fork.rotation.y>0);
  assert.equal(machine.getObjectByName('Steering').rotation.y,0);
  for(const side of [-1,1]){
    const [x,y,z]=motor.grip;
    const grip=fork.localToWorld(new T.Vector3(x-motor.forkX,y,side*z));
    const hand=scene.getObjectByName((side>0?'right':'left')+'Forearm').localToWorld(new T.Vector3(0,-.333,0));
    assert.ok(grip.distanceTo(hand)<.001);
  }
  // An older slot index must still resolve the right model on a newer map.
  peers.setRide(id,['double-decker',10,0]);
  peers.tick(.016);
  assert.equal(scene.getObjectByName('male').position.x,bus.userData.cabin.driver);
  assert.ok(scene.getObjectByProperty('isSprite',true).position.y>doubleDecker.height);
  assert.equal(bus.parent,null);
});

test('signal changes keep the same model and dismount releases only the per-guest lamps',t=>{
  const {scene,peers}=setup(t);
  peers.update('12341234',[0,0,-8,0]);
  peers.setRide('12341234',['police car',1,1]);
  peers.tick(.016);
  const group=scene.getObjectByName('Guest ride · police car');
  const lights=group.children.at(-1);
  assert.equal(lights.children.length,2);
  let disposed=0;
  for(const resource of [lights.children[0].geometry,...lights.children.map(m=>m.material)])
    resource.addEventListener('dispose',()=>disposed++);
  assert.ok(lights.children.every(m=>m.visible));
  peers.setRide('12341234',['police car',1,0]);
  peers.tick(.016);
  assert.equal(scene.getObjectByName(group.name),group);
  assert.ok(lights.children.every(m=>!m.visible));
  peers.remove('12341234');
  assert.equal(disposed,3);
});

test('distant cars use single shells, overlapping vehicles clear the view and hidden opponents stay hidden',t=>{
  const camera=new T.PerspectiveCamera(60,1,.1,200);
  const {scene,peers,local}=setup(t,camera);
  const id='aabbccdd';
  peers.update(id,[0,0,-70,0]);
  peers.setRide(id,['race',0,0]);
  peers.tick(.016);
  const root=scene.children[0],group=root.getObjectByName('Guest ride · race');
  assert.equal(group.children[0].visible,false);
  assert.ok(group.children[1].visible&&group.children[1].geometry===rival.geometry);
  assert.equal(root.getObjectByName('male').visible,false);
  peers.update(id,[0,0,-5,0]);
  local.z=-5;
  peers.tick(.016);
  assert.equal(group.visible,false);
  local.z=0;
  peers.tick(.016);
  assert.ok(group.visible&&group.children[0].visible&&root.getObjectByName('male').visible);
  peers.hideGuest(id,true);
  peers.tick(.016);
  assert.equal(root.visible,false);
  peers.hideGuest(id,false);
  peers.tick(.016);
  assert.equal(root.visible,true);
});
