import assert from 'node:assert/strict';
import test from 'node:test';
import {sharedFleet,parkedPose} from '../src/shared-fleet.js';
import {bayKey,sampleRide,validRide} from '../src/online-ride.js';
import {sampleActivity,guestActivity} from '../src/online-activity.js';

const self='aaaaaaaa',driver='bbbbbbbb',friend='cccccccc';
const point={x:1,y:0,z:3};
const key=bayKey('car',point);

function fixture(){
  const sent=[],changes=[],notices=[];
  const source={kind:'car',length:2,width:.91,bay:key,point:{...point},yaw:0,
    reserve(id){this.sharedDriver=id;changes.push('reserved')},
    parkShared(pose){this.sharedDriver=null;changes.push(pose)},
    resetBay(){changes.push('reset')}};
  const anchor={point:{...point},yaw:0,speed:0};
  const player={
    state:{activity:null},rideLibrary:{rides:[source]},
    setPassengers(api){this.api=api},
    boardPassenger(journey){this.passenger=journey;return true},
    exitPassenger(){this.passenger=null},
    cancelRide(){this.currentRide=null}
  };
  const peers={
    driver:()=>anchor,lastPose:()=>[4,5,6,1],
    setRide(id,ride,match){changes.push(match?.bay??null)},
    setSeat(id,seat){changes.push(seat?.index??null)}
  };
  const fleet=sharedFleet(player,peers,msg=>{sent.push(msg);return true},text=>notices.push(text));
  fleet.connect(self);
  return {fleet,source,player,changes,sent,anchor,notices};
}

test('a bay remains stable when its ride moves, and distinct scooters have separate claims',()=>{
  const {player,source}=fixture();
  player.state.activity='car';
  player.currentRide=source;
  const claim=sampleRide(player);
  source.point.x=21.123;
  assert.equal(sampleRide(player),claim);
  assert.deepEqual(claim,['car',0,0,key]);
  assert.deepEqual(parkedPose(source),[21.12,0,3,0]);
  const scooter=x=>({kind:'scooter',bay:bayKey('scooter',{...point,x})});
  player.state.activity='scooter';
  player.currentRide=scooter(-2);
  const first=sampleRide(player);
  player.currentRide=scooter(-1);
  assert.ok(validRide(first));
  assert.notDeepEqual(first,sampleRide(player));
  for(const bad of ['',null,[],4,'x'.repeat(49),'a b'])assert.ok(!validRide(['car',0,0,bad]));
  assert.ok(!validRide(['race',0,0,key]));
});

test('the right bay follows its driver across index changes and updates on a late parking snapshot',()=>{
  const {player,source,fleet,changes}=fixture();
  player.currentRide=source;
  fleet.ride(driver,['car',91,0],key);
  assert.equal(player.currentRide,null);
  assert.equal(source.sharedDriver,driver);
  fleet.ride(driver,['car',91,0],key);
  assert.equal(changes.filter(c=>c==='reserved').length,1);
  fleet.remove(driver);
  assert.deepEqual(changes.at(-1),[4,5,6,1]);
  const pose=[15,0,10,1.2];
  fleet.park({ride:['car',91,0,key],pose});
  assert.equal(changes.at(-1),pose);
  fleet.park({ride:['car',91,0,'other'],pose:[0,0,0,0]});
  fleet.park({ride:['van',91,0,key],pose:[0,0,0,0]});
  assert.equal(changes.at(-1),pose);
  assert.equal(source.sharedDriver,null);
  fleet.disconnect();
  assert.equal(player.api,null);
});

test('a stop reuses the released footprint unless the final pose changed',()=>{
  const {fleet,changes,source}=fixture();
  const claim=['car',91,0];
  source.parkShared=pose=>{
    source.sharedDriver=null;
    [source.point.x,source.point.y,source.point.z,source.yaw]=pose;
    changes.push(pose);
  };
  fleet.ride(driver,claim,key);
  fleet.ride(driver,null);
  const packet={id:driver,ride:[...claim,key],pose:[4,5,6,1]};
  const count=changes.length;
  fleet.park(packet);
  assert.equal(changes.length,count);
  fleet.park({...packet,pose:[4.01,5,6,1]});
  assert.deepEqual(changes.at(-1),[4.01,5,6,1]);
});

test('approach, moving, full, accepted and released seats use the live driver frame',()=>{
  const {source,player,fleet,anchor,sent}=fixture();
  source.name='roadster';
  fleet.ride(driver,['roadster',1,0],key);
  const door={x:2.5,y:0,z:3};
  const {nearest,request,leave}=player.api;
  assert.equal(nearest({...door,y:3}),undefined);
  assert.equal(nearest({...door,x:7}),undefined);
  assert.equal(nearest(door).driver,driver);
  anchor.speed=4;
  assert.ok(nearest(door).moving);
  anchor.speed=0;
  fleet.seat(friend,[driver,1]);
  assert.ok(nearest(door).full);
  fleet.seat(friend,null);
  assert.ok(!nearest(door).full);
  request(driver);request(driver);
  assert.deepEqual(sent,[{type:'seat',driver}]);
  fleet.seat(self,[driver,1]);
  anchor.yaw=-1.2;anchor.point.z=9;
  assert.equal(player.passenger.yaw,-1.2);
  assert.equal(player.passenger.point.z,9);
  assert.equal(fleet.flush(),false);
  fleet.seat(self,null);
  assert.equal(player.passenger,null);
  assert.equal(fleet.flush(),true);
  request(driver);leave();
  fleet.seat(self,[driver,1]);
  assert.equal(player.passenger,null);
  assert.deepEqual(sent.at(-1),{type:'seat',driver:null});
});

test('guest activities distinguish seats, jumping, sports, vehicles and passengers',()=>{
  assert.equal(sampleActivity({activity:'bench'}),'seat');
  assert.equal(sampleActivity({ground:false}),'jump');
  assert.equal(sampleActivity({activity:'car'}),null);
  assert.equal(guestActivity({action:'tableTennis'}),'Table tennis');
  assert.equal(guestActivity({ride:['bus',2,0]}),'Driving · bus');
  assert.equal(guestActivity({seat:{}}),'Passenger');
  assert.equal(guestActivity({action:'constructor'}),'');
});
