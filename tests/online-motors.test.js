import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {motorInput,steadyMotor} from '../src/motor-events.js';
import {campusSession} from '../src/online-session.js';
import {guestAvatars} from '../src/guest-avatars.js';
import {buildPerformanceCar,models} from '../src/performance-cars.js';
import {sportFleet} from '../src/sport-fleet.js';
import {responseCars} from '../src/response-cars.js';
import {campusSound} from '../src/sound.js';
import {skidMarks} from '../src/skid-marks.js';
import {Grid,inside} from '../src/geom.js';
import {exterior} from '../src/landmarks/exterior.js';

const driver='12345678',other='abcdef12';
const paint=new T.MeshLambertMaterial({vertexColors:true});
const rides=[models[0],sportFleet[0],responseCars[1]].map(model=>{
  const {detail}=buildPerformanceCar(paint,model,model.colours[0]);
  return {kind:'car',...model,preview:detail,cabin:detail.layout,width:.91,
    shiftAction:model.sport?model.drift?'drift':'pops':null};
});
const rideLibrary={rides,paint,windows:new T.MeshBasicMaterial()};

function setup(t,camera){
  const previous=globalThis.document;
  globalThis.document={createElement:()=>({getContext:()=>({
    measureText(){return {width:216}},
    beginPath(){},roundRect(){},fill(){},stroke(){},fillText(){}
  })})};
  const scene=new T.Scene();
  const player={pos:new T.Vector3(),state:{camYaw:0,yaw:0},rideLibrary,traffic:new Map()};
  const peers=guestAvatars(scene,camera,player.pos,player);
  const hits=[],loops=new Map();
  const mixer={running:true,enabled:bus=>bus==='vehicles',
    hit(bus,name,gain,pitch,pan){hits.push({name,gain,pitch,pan})},
    loop(slot,bus,name,gain,pitch,options){loops.set(slot,{name,gain,pitch,...options})},
    stop(slot){loops.delete(slot)}
  };
  const sound=campusSound({time:720},{},mixer);
  const keys=new Set();
  function frame(dt,driver,skids){
    peers.tick(dt);
    skids?.(dt,null,player.state,player.traffic);
    const passenger=driver?{journey:{driver}}:null;
    player.state.activity=driver?'passenger':null;
    sound.update(dt,player.pos,player.state,passenger,0,keys,null,player.traffic);
  }
  function mount(id,slot,x,z,signals=0){
    peers.add(id);
    peers.setRide(id,[rides[slot].name,slot,signals]);
    peers.update(id,[x,0,z,0]);
  }
  t.after(()=>{
    sound.reset();
    peers.clear();
    if(previous)globalThis.document=previous;
    else delete globalThis.document;
  });
  return {scene,player,mount,peers,frame,hits,loops,mixer};
}

test('only capable rooms receive changed controls, brief taps survive backpressure and menus stop held controls',t=>{
  const {player,peers}=setup(t);
  const keys=new Set(['KeyW']),motor=motorInput(keys);
  player.motor=motor;
  player.state.activity='car';
  player.currentRide=player.drivenCar=rides[0];
  const menus={screen:'title',play(){this.screen='game'}};
  let now=0;
  t.mock.method(performance,'now',()=>now);
  for(const motors of [undefined,1]){
    menus.screen='title';
    const sent=[];
    const socket={readyState:1,bufferedAmount:0,send(raw){sent.push(JSON.parse(raw))},close(){}};
    const session=campusSession({menus,player,peers,connect:()=>socket,ui:new Proxy({},{get:()=>()=>{}})});
    t.after(session.leave);
    session.join();
    const receive=packet=>socket.onmessage({data:JSON.stringify(packet)});
    receive({type:'welcome',id:other,version:2,fleet:1,motors,
      peers:[{id:driver,ride:[rides[0].name,0,0],pose:[0,0,-8,0],motor:1}]});
    const step=()=>{now+=105;session.update(.05)};
    const changes=()=>sent.filter(m=>m.type==='motor').map(m=>m.bits);
    step();
    if(!motors){
      assert.deepEqual(changes(),[]);
      assert.equal(player.traffic.get(driver).state.powered,undefined);
      session.leave();
      continue;
    }
    assert.equal(player.traffic.get(driver).state.powered,true);
    step();
    assert.deepEqual(changes(),[1]);
    motor.tap();
    motor.burst();
    const pulse=motor.sample(player.state);
    socket.bufferedAmount=4096;
    step();
    assert.deepEqual(changes(),[1]);
    socket.bufferedAmount=0;
    step();step();
    assert.deepEqual(changes(),[1,pulse]);
    assert.equal(steadyMotor(pulse),1);
    receive({type:'motor',id:driver,bits:0});
    assert.equal(player.traffic.get(driver).state.powered,false);
    menus.screen='pause';
    session.sync();session.sync();
    assert.deepEqual(changes(),[1,pulse,0]);
    menus.screen='game';
    step();
    assert.equal(changes().at(-1),1);
    session.silenceMotor();
    assert.equal(changes().at(-1),0);
    session.leave();
    assert.equal(player.traffic.size,0);
  }
});

test('a passenger hears the driver, sees all three backfires, and releases effects on exit',t=>{
  const {mount,peers,scene,frame,hits,loops,player}=setup(t);
  mount(driver,0,5,-7);
  frame(.016);
  assert.equal(scene.getObjectByName('Exhaust flames'),undefined);
  const bystander=loops.get(driver+':motor');
  assert.ok(bystander.gain>0&&bystander.pan>0);
  const keys=new Set(['KeyW','KeyH']),input=motorInput(keys);
  input.tap();input.burst();input.bump(8);input.impact(12);
  peers.setMotor(driver,input.sample({}));
  frame(.016,driver);
  const motor=loops.get(driver+':motor');
  assert.equal(motor.name,'sport');
  assert.ok(motor.gain>bystander.gain&&motor.pan===0);
  assert.equal(loops.get(driver+':horn').name,'horn');
  const fire=scene.getObjectByName('Exhaust flames');
  assert.ok(fire.visible);
  assert.ok(Math.abs(fire.position.x+rides[0].length+.051)<1e-5);
  let disposed=0;
  fire.children[0].children[0].geometry.addEventListener('dispose',()=>disposed++);
  input.reset();keys.clear();
  peers.setMotor(driver,input.sample({}));
  for(let i=0;i<30;i++)frame(.016,driver);
  assert.ok(!fire.visible&&!loops.has(driver+':horn'));
  for(const name of ['backfire','door','bump','impact']){
    const played=hits.filter(h=>h.name===name);
    assert.equal(played.length,name==='backfire'?3:1);
    assert.ok(played.every(h=>h.gain>0&&Number.isFinite(h.pitch)));
  }
  peers.setRide(driver,null);
  frame(.016);
  assert.equal(disposed,1);
  assert.equal(scene.getObjectByName('Exhaust flames'),undefined);
  assert.equal(loops.size,0);
  assert.equal(player.traffic.size,0);
});

test('passenger sirens keep priority in a crowd, switch with live signals and mute on demand',t=>{
  const {mount,peers,frame,loops,player,mixer}=setup(t);
  mount(driver,2,18,-7,2);
  for(let n=0;n<7;n++)mount('0000000'+n,0,n,-2);
  player.state.cabView=1;
  frame(.016,driver);
  assert.equal([...loops.keys()].filter(slot=>slot.endsWith(':motor')).length,3);
  assert.equal(loops.get(driver+':siren').name,'ambulance');
  assert.equal(loops.get(driver+':siren').gain,.046);
  player.state.cabView=0;
  frame(.016,driver);
  assert.equal(loops.get(driver+':siren').gain,.073);
  peers.setRide(driver,[rides[2].name,2,1]);
  frame(.016,driver);
  assert.ok(!loops.has(driver+':siren'));
  frame(.016);
  assert.ok(!loops.has(driver+':motor'));
  mixer.enabled=()=>false;
  frame(.016);
  assert.equal(loops.size,0);
});

test('two rally cars share the skid mesh without joining trails, smoke clears and distant effects stay unloaded',t=>{
  const {peers,frame,scene,loops,mount}=setup(t);
  const skids=skidMarks(T,scene,()=>0,()=> 'asphalt');
  const input=motorInput(new Set(['KeyW']));
  const cars=[[driver,0],[other,5]];
  for(const [id,x] of cars){
    mount(id,1,x,-7);
    peers.setMotor(id,input.sample({slip:-.46}));
  }
  mount('00000004',0,200,-14);
  input.burst();
  peers.setMotor('00000004',input.sample({}));
  frame(.04,driver,skids);
  for(let i=0;i<4;i++){
    for(const [id,x] of cars)peers.update(id,[x,0,-9-2*i,0]);
    for(let j=0;j<3;j++)frame(.04,driver,skids);
  }
  assert.equal(scene.getObjectByName('Exhaust flames'),undefined);
  assert.equal(loops.has('00000004:motor'),false);
  assert.equal(loops.get(driver+':skid').name,'screech');
  const smoke=scene.getObjectsByProperty('name','Rally tyre smoke');
  assert.equal(smoke.length,2);
  assert.ok(smoke.every(m=>m.visible));
  const marks=scene.getObjectByName('Rally skid marks');
  const {drawRange,attributes:{position}}=marks.geometry;
  assert.ok(marks.visible&&drawRange.count>24);
  const lanes=new Set();
  for(let i=0;i<drawRange.count/6;i++){
    const x=position.getX(i*4);
    lanes.add(x<2?0:5);
    assert.ok(Math.abs(x-position.getX(i*4+2))<.01);
  }
  assert.deepEqual(lanes,new Set([0,5]));
  for(const [id] of cars)peers.setMotor(id,0);
  frame(.04,driver,skids);
  assert.ok(!loops.has(driver+':skid'));
  peers.clear();
  frame(.04,null,skids);
  assert.equal(scene.getObjectByName('Rally tyre smoke'),undefined);
  assert.ok(marks.visible);
  skids(11,null,{});
  assert.ok(!marks.visible);
});

test('a driver behind the camera opens a barrier for passengers and spectators and the collider closes again',t=>{
  const {mount,peers,player,frame}=setup(t,new T.PerspectiveCamera());
  const buildings={grid:new Grid()};
  const m=exterior(T,buildings,{paint});
  m.barrierArm(1,4,0,box=>box(2,0,0,4,.1,.1,0xffffff));
  const arm=m.root.children[0],tick=buildings.parkingArms[0];
  const blocked=()=>buildings.grid.at(2,0).some(b=>inside(b.rings,2,0));
  const wait=n=>{
    for(let i=0;i<n;i++)tick(1/60,player.pos,player.state,null,player.traffic);
  };
  player.pos.set(2,0,6);
  mount(driver,0,2,6);
  frame(.016,driver);
  assert.ok(blocked());
  wait(70);
  assert.equal(arm.rotation.z,Math.PI/2);
  assert.ok(!blocked());
  player.pos.set(9,0,15);
  frame(.016);
  wait(140);
  assert.equal(arm.rotation.z,Math.PI/2);
  peers.remove(driver);
  wait(140);
  assert.ok(blocked());
  assert.equal(arm.rotation.z,0);
});
