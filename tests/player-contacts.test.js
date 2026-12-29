import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector3} from 'three';
import {Grid} from '../src/geom.js';
import {playerContacts} from '../src/player-contacts.js';
import {driving} from '../src/driving.js';

const still={y:0},bus={kind:'car',width:1.3,length:6,height:3.4};
const point=(x=0,z=0,y=0)=>new Vector3(x,y,z);
const open=()=>{};

test('coincident spawns separate in opposite directions and disconnect removes the body',()=>{
  function spawn(mine,other){
    const contacts=playerContacts(),pos=point();
    contacts.self(mine);
    contacts.set(other,point(),still);
    contacts.walk(pos,0,0,open);
    assert.ok(pos.length()>=.7&&pos.length()<.72);
    assert.ok(contacts.free(pos.x,0,pos.z));
    assert.ok(!contacts.free(0,0,0));
    contacts.remove(other);
    assert.ok(contacts.free(0,0,0));
    return pos;
  }
  assert.ok(spawn('12345678','bbbbbbbb').add(spawn('bbbbbbbb','12345678')).length()<1e-8);
});

test('sprinting and scooters stop at a guest, slide past, and do not cross a late packet',()=>{
  const contacts=playerContacts();
  contacts.set('friend',point(),still);
  for(const riding of [false,true]){
    const pos=point(0,2);
    for(let i=0;i<10;i++){
      const before=pos.z;
      pos.z-=riding?.26:.648;
      contacts.walk(pos,0,before,open,null,riding);
      assert.ok(pos.z>=(riding?.92:.7));
    }
    const before=pos.z;
    pos.x+=.18;pos.z-=.08;
    contacts.walk(pos,0,before,open,null,riding);
    assert.ok(pos.x>=.18);
    assert.ok(pos.length()>=(riding?.92:.7));
  }
  const late=point(-.08);
  contacts.walk(late,.22,0,open);
  assert.ok(late.x>=.7);
  contacts.clear();
  contacts.walk(late.copy(point()),1,0,()=>assert.fail('offline collision work'));
  assert.equal(late.length(),0);
});

test('a turning bus blocks its sides and doors, but other floors and empty bays stay usable',()=>{
  const contacts=playerContacts(),pose=point();
  contacts.set('driver',pose,{y:Math.PI/2},bus);
  assert.equal(contacts.free(5,0,1.6),false);
  assert.equal(contacts.free(5,0,1.7),true);
  assert.equal(contacts.free(5,3.4,0),true);
  assert.equal(contacts.free(5,-2,0),true);
  assert.equal(contacts.free(0,0,0,'driver'),true);
  const walker=point(5,1.22);
  contacts.walk(walker,5,1.78,open);
  assert.ok(walker.z>=1.65&&walker.z<1.67);
  contacts.set('driver',point(18),still,bus);
  assert.equal(contacts.free(5,0,0),true);
  assert.equal(contacts.free(18,0,5),false);
  contacts.set('driver',point(18),still);
  assert.equal(contacts.free(18,0,5),true);
});

test('a moving ride never pushes a walker outside the campus or through a wall',()=>{
  const contacts=playerContacts();
  contacts.set('driver',point(),still,bus);
  const pos=point(1.25);
  const fence=()=>{pos.x=Math.min(pos.x,1.49)};
  contacts.walk(pos,1.25,0,fence);
  assert.equal(pos.x,1.49);
  const boundary=[[[-2,-2],[1.55,-2],[1.55,2],[-2,2]]];
  contacts.walk(pos,1.49,0,open,boundary);
  assert.ok(pos.x<=1.55);
});

function carFixture(){
  const contacts=playerContacts(),pos=point(),state={};
  const car={kind:'car',point:point(),width:.9,length:2.1,yaw:0,pickup(){},place(){},park(){}};
  const grid=new Grid();
  const drive=driving({grid,rides:[car]},null,()=>0,pos,state,null,contacts);
  function roll(direction,n){
    const keys=new Set([direction]);
    for(let i=0;i<n;i++)drive.update(.02,keys);
  }
  return {contacts,pos,car,drive,state,roll,grid};
}

test('drivers brake before a person or crossing vehicle and can reverse out of latency overlap',()=>{
  for(const ride of [null,bus]){
    const {contacts,pos,car,drive,state,roll}=carFixture();
    drive.enter(car,drive.start(car));
    contacts.set('guest',point(ride?4:0,-9),{y:Math.PI/2},ride);
    roll('KeyW',160);
    const front=-pos.z+car.length;
    const stop=9-(ride?bus.width:.35);
    assert.ok(front<=stop&&front>stop-.25);
    // A new packet has moved the contact forward into the front bumper.
    contacts.set('guest',point(ride?4:0,-8.5),{y:Math.PI/2},ride);
    const held=pos.z;
    roll('KeyW',10);
    assert.ok(ride?pos.z>held:pos.z===held);
    assert.equal(state.speed,0);
    roll('KeyS',40);
    assert.ok(pos.z>held+1);
    contacts.clear();
    roll('KeyW',200);
    assert.ok(pos.z< -9);
  }
});

test('claimed vehicles cannot be mounted from a door, cached interaction or map',()=>{
  const {car,drive}=carFixture();
  car.sharedDriver='driver';
  assert.equal(drive.nearest(null,2),null);
  assert.equal(drive.start(car),null);
  assert.equal(drive.quickStart('car'),null);
  car.name='taxi';
  assert.equal(drive.quickStart('taxi'),null);
  car.sharedDriver=null;
  assert.equal(drive.quickStart('taxi').target,car);
});

test('vehicle placement checks both rectangle axes, not just the road centreline',()=>{
  const {drive,contacts,car}=carFixture();
  contacts.set('bus',point(5,5),{y:Math.PI/4},bus);
  assert.equal(drive.canPlace(car,{x:0,z:0,yaw:0}),false);
  assert.equal(drive.canPlace(car,{x:0,z:5,yaw:Math.PI/4}),true);
  contacts.set('bus',point(0,0,4),still,bus);
  assert.equal(drive.canPlace(car,{x:0,z:0,yaw:0}),true);
  contacts.set('bus',point(),still,bus);
  assert.equal(drive.start(car),null);
  assert.equal(drive.canPlace({...car,temporary:true},{x:0,z:0,yaw:0}),true);
});

test('late head-on updates separate stopped cars without pushing through a wall',()=>{
  for(const fence of [false,true]){
    const {contacts,drive,car,pos,roll,grid}=carFixture();
    drive.enter(car,drive.start(car));
    if(fence){
      const body={rings:[[[-1,2.4],[1,2.4],[1,2.5],[-1,2.5]]],base:0,top:3};
      grid.add(body,-1,2.4,1,2.5);
    }
    contacts.set('driver',point(0,-3.45),{y:Math.PI},car);
    roll('Space',60);
    assert.ok(Math.abs(pos.x)<1e-8);
    if(fence)assert.ok(pos.z>.24&&pos.z<.31);
    else assert.ok(pos.z>=.75&&pos.z<.76);
  }
});
