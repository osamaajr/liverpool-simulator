import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from 'three';
import {Grid} from '../src/geom.js';
import {createPlayer} from '../src/player.js';
import {createAvatar} from '../src/avatar.js';
import {touchControls} from '../src/touch.js';
import {passengerSeat,passengerSeats} from '../src/vehicle-seats.js';
import {buildDoubleDecker,doubleDecker} from '../src/double-decker.js';
import {singleDecker} from '../src/landmarks/london-bus.js';

const car={kind:'car',width:.91,length:2.21,cabin:{driver:.385,hip:.537,rearSeat:-.878,top:1.44}};
const driver='acdc2310';
function fixture(ride=car){
  const camera=new T.PerspectiveCamera(62,1,.09,9000),grid=new Grid();
  const buildings={grid,rides:[],interactions:[],cathedralFloor:()=>0};
  const avatar={rig:new T.Group(),pose(...args){avatar.last=args}};
  const listener=Object.getOwnPropertyDescriptor(globalThis,'addEventListener');
  let player;
  try{
    globalThis.addEventListener=()=>{};
    player=createPlayer({camera,dom:new EventTarget(),avatar,heightAt:()=>0,buildings});
  }finally{
    if(listener)Object.defineProperty(globalThis,'addEventListener',listener);
    else delete globalThis.addEventListener;
  }
  const journey={driver,ride,point:new T.Vector3(),yaw:0,seat:1};
  const offer={driver,model:ride.name??ride.kind};
  const requests=[];
  player.setActive(true);
  player.go(-ride.width-.56,0);
  player.setPassengers({
    nearest:()=>offer,
    request:id=>requests.push(id),
    leave:()=>requests.push('left')
  });
  return {player,camera,avatar,buildings,journey,offer,requests};
}

test('capacity follows the seats of each vehicle, excluding the driver',()=>{
  for(const vehicle of ['scooter','bike','motorbike','scrambler','moped',
    'loader','excavator','roller','dumper','race','toString',undefined]){
    assert.equal(passengerSeats(vehicle),0);
  }
  for(const model of ['sports coupé','classic GT','roadster','track car','rally hatch',
    'speedster','pickup','campus cart','van','panel van','lorry']){
    assert.equal(passengerSeats(model),1);
  }
  for(const model of ['car','taxi','estate','luxury saloon','luxury SUV',
    'off-roader','camper van','police car','paramedic SUV'])assert.equal(passengerSeats(model),4);
  for(const n of [0,-1,1.5,5,'1'])assert.equal(passengerSeat(car,n),null);
  assert.equal(passengerSeat({...car,name:'loader'},1),null);
  assert.equal(passengerSeat(car,1).x,-car.cabin.driver);
  for(let n=2;n<=4;n++)assert.equal(passengerSeat(car,n).z,-car.cabin.rearSeat);
});

test('both bus layouts provide distinct places inside the body and clear of the stairs',()=>{
  for(const [spec,count] of [[singleDecker,28],[doubleDecker,64]]){
    const ride={...spec,cabin:{}},seen=new Set();
    assert.equal(passengerSeats(spec.name),count);
    for(let i=1;i<=count;i++){
      const {x,z,cabin}=passengerSeat(ride,i);
      assert.ok(Math.abs(x)<ride.width&&Math.abs(z)<ride.length);
      assert.ok(cabin.hip>0&&cabin.top<ride.height);
      if(spec===doubleDecker&&x>0)assert.ok(-z<1.55||-z>3.88);
      seen.add([x,z,cabin.hip].join(','));
    }
    assert.equal(seen.size,count);
    assert.equal(passengerSeat(ride,count+1),null);
  }
});

test('passengers fit above the floor and below the roof on both decks',()=>{
  const model=buildDoubleDecker(T,new T.MeshLambertMaterial());
  const ride={...doubleDecker,cabin:model.userData.cabin};
  for(const spec of [{height:110,build:140,hair:'Bun'},{height:90,build:80}]){
    const {rig,pose}=createAvatar(spec);
    for(const seat of [1,12]){
      const {x,z,cabin}=passengerSeat(ride,seat);
      rig.position.set(x,0,z);
      pose(1/60,0,0,false,0,'car',cabin);
      const bounds=new T.Box3().setFromObject(rig,true);
      assert.ok(bounds.min.y>(seat===1?.318:2.265)&&bounds.max.y<cabin.top);
    }
  }
});

test('E requests a stopped vehicle and only a valid seat grant boards the player',()=>{
  const {player,offer,requests,journey}=fixture();
  offer.full=true;
  assert.match(player.prompt,/No seats/);
  player.press('KeyE');
  offer.full=false;
  offer.moving=true;
  assert.match(player.prompt,/stop/);
  player.press('KeyE');
  assert.deepEqual(requests,[]);
  offer.moving=false;
  assert.equal(player.prompt,'Board car');
  player.press('KeyE');
  assert.deepEqual(requests,[driver]);
  assert.equal(player.passenger,null);
  assert.equal(player.boardPassenger({...journey,seat:5}),false);
  assert.equal(player.boardPassenger(journey),true);
  assert.equal(player.boardPassenger(journey),false);
  assert.equal(player.passenger,journey);
  assert.equal(player.currentRide,null);
  assert.equal(player.drivenCar,null);
  assert.equal(player.prompt,'Leave car');
});

test('the passenger follows smoothed turns and the seated camera without steering',()=>{
  const {player,camera,avatar,journey}=fixture();
  player.boardPassenger(journey);
  player.press('KeyW');
  player.press('KeyA');
  player.press('Space');
  player.update(1/60);
  assert.equal(avatar.last[5],'car');
  assert.equal(player.nextView,'Passenger');
  player.press('KeyC');
  player.update(1/60);
  assert.equal(player.nextView,'Outside');
  assert.equal(avatar.last[7],true);
  const cameraHeight=camera.position.y;
  journey.point.set(5,1,-31);
  journey.yaw=Math.PI/2;
  player.syncPassenger();
  assert.ok(player.pos.equals(journey.point));
  assert.ok(player.rig.position.distanceTo(new T.Vector3(5,1.046,-31+car.cabin.driver))<1e-6);
  assert.ok(Math.abs(camera.position.y-cameraHeight-1)<1e-6);
  player.turn(70,0);
  const offset=player.state.camYaw-journey.yaw;
  journey.yaw+=.4;
  player.update(.05);
  assert.ok(Math.abs(player.state.camYaw-journey.yaw-offset)<1e-6);
  assert.ok(player.pos.equals(journey.point));
  assert.equal(player.state.speed,0);
});

test('leaving clears the footprint, avoids occupied doors and hands back movement',()=>{
  const {player,requests,journey}=fixture();
  player.boardPassenger(journey);
  player.press('KeyC');
  player.contacts.set(driver,journey.point,{y:0},car);
  player.contacts.set('11223344',{x:-car.width-.56,y:0,z:0},{y:0});
  player.press('KeyE');
  assert.equal(player.passenger,null);
  assert.equal(player.state.cabView,0);
  assert.ok(player.pos.x>car.width+.35);
  assert.deepEqual(requests,['left']);
  player.press('KeyW');
  player.update(.05);
  assert.ok(player.pos.z<0);
});

test('blocked doors keep a passenger seated until a safe exit or forced disconnect',()=>{
  const {player,journey,buildings,requests}=fixture();
  const approach=player.pos.clone();
  player.boardPassenger(journey);
  journey.point.set(9,0,-20);
  player.update(.016);
  const wall={rings:[[[5,-24],[13,-24],[13,-16],[5,-16]]],base:0,top:3};
  buildings.grid.add(wall,5,-24,13,-16);
  player.press('KeyE');
  assert.ok(player.passenger);
  assert.match(player.prompt,/clear exit/);
  player.exitPassenger();
  assert.equal(player.passenger,null);
  assert.ok(player.pos.equals(approach));
  assert.deepEqual(requests,[]);
});

test('map travel releases the seat once and a delayed grant cannot teleport the player back',()=>{
  const {player,journey,requests}=fixture();
  player.boardPassenger(journey);
  player.go(421,236);
  assert.equal(player.passenger,null);
  assert.deepEqual(requests,['left']);
  assert.equal(player.boardPassenger(journey),false);
  player.setPassengers(null);
  assert.equal(player.prompt,'');
});

test('a rejected driver claim returns the vehicle and prevents mounting the occupied copy',()=>{
  const {player,buildings}=fixture();
  player.setPassengers(null);
  const ride={...car,point:new T.Vector3(),yaw:0,active:false,
    pickup(){this.active=true},park(){this.active=false},
    place(position){this.point.copy(position)}};
  buildings.rides.push(ride);
  player.press('KeyE');
  assert.equal(player.currentRide,ride);
  player.cancelRide();
  assert.equal(player.currentRide,null);
  assert.equal(ride.active,false);
  ride.sharedDriver=driver;
  player.press('KeyE');
  assert.equal(player.currentRide,null);
});

test('touch passengers can board, change view and leave without driver controls',()=>{
  const {player,journey,requests}=fixture();
  const keys=['KeyC','KeyE','KeyH','Space'];
  const buttons=Object.fromEntries(keys.map(key=>[key,Object.assign(new EventTarget(),{dataset:{key}})]));
  const stick=new EventTarget();
  const elements={
    'touch-stick':stick,'touch-map':{},'touch-pause':{},
    'touch-controls':{querySelectorAll:()=>Object.values(buttons),parentElement:{classList:{add(){}}}}
  };
  const globals=['matchMedia','document'].map(name=>[name,Object.getOwnPropertyDescriptor(globalThis,name)]);
  let touch;
  try{
    globalThis.matchMedia=()=>({matches:true});
    globalThis.document={getElementById:id=>elements[id]};
    touch=touchControls(new EventTarget(),player);
  }finally{
    for(const [name,descriptor] of globals){
      if(descriptor)Object.defineProperty(globalThis,name,descriptor);
      else delete globalThis[name];
    }
  }
  touch.update(player.prompt);
  assert.equal(buttons.KeyE.textContent,'Use');
  buttons.KeyE.onclick({detail:0});
  assert.deepEqual(requests,[driver]);
  player.boardPassenger(journey);
  touch.update(player.prompt);
  assert.ok(stick.hidden&&buttons.KeyH.hidden&&buttons.Space.hidden);
  assert.equal(buttons.KeyC.textContent,'View');
  buttons.KeyC.onclick({detail:0});
  assert.equal(player.state.cabView,1);
  assert.equal(buttons.KeyE.textContent,'Leave');
  buttons.KeyE.onclick({detail:0});
  touch.update(player.prompt);
  assert.equal(stick.hidden,false);
  assert.deepEqual(requests,[driver,'left']);
});
