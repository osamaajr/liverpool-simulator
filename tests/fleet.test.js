import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {fleetFinish,hillBus} from '../src/fleet.js';
import {Grid} from '../src/geom.js';
import {exterior} from '../src/landmarks/exterior.js';
import {driving} from '../src/driving.js';
import {tracks} from '../src/race-tracks.js';
import {sportFleet} from '../src/sport-fleet.js';
import {adventureFleet} from '../src/adventure-fleet.js';
import {motorcycles} from '../src/motorcycles.js';
import {campusCart} from '../src/campus-cart.js';
import {doubleDecker} from '../src/double-decker.js';
import {responseCars,beacons} from '../src/response-cars.js';
import {campusSound} from '../src/sound.js';
import {volumes} from '../src/audio-mixer.js';

test('Surveyed bay size determines the body, and paint stays stable on reload',()=>{
  const finishes=new Set();
  for(const small of [true,false])for(let i=0;i<900;i++){
    const x=i*2.58,z=100;
    const trim=fleetFinish(x,z,small);
    if(!trim)continue;
    const {model,colour}=trim;
    assert.equal(model.length,small?1.94:2.21);
    assert.ok(model.colours.includes(colour));
    assert.deepEqual(fleetFinish(x,z,small),trim);
    finishes.add(model.name+' '+colour);
  }
  for(const model of [...sportFleet,...adventureFleet]){
    for(const colour of model.colours)assert.ok(finishes.has(model.name+' '+colour),model.name);
  }
});

test('Both racing lanes clear the parked double-decker on Brownlow Hill',()=>{
  const buildings={grid:new Grid()},flat=()=>0;
  const paint=new T.MeshLambertMaterial({vertexColors:true});
  const draw=exterior(T,buildings,{paint});
  let stop;
  hillBus(T,paint,draw,{special(frame){stop=new T.Vector3().setFromMatrixPosition(frame)}},flat);
  const drive=driving(buildings,null,flat,new T.Vector3(),{});
  const car={kind:'car',length:2.21,width:.91};
  for(const track of tracks.filter(t=>t.id==='pembroke'||t.id==='tour')){
    let checked=0;
    for(const [s,[x,z]] of track.samples.entries()){
      if(Math.hypot(x-stop.x,z-stop.z)>12)continue;
      for(const lane of [-1.38,1.38]){
        assert.ok(drive.canPlace(car,track.pose(s,lane)),track.name+' at '+s+'m, lane '+lane);
        checked++;
      }
    }
    assert.ok(checked>30);
  }
});

test('Blue lamps alternate on the correct roof, then switch off when parked',()=>{
  const car=new T.Group(),flash=beacons(T,car);
  assert.equal(car.children.length,2);
  const [a,b]=car.children;
  for(const model of responseCars){
    flash(model.top,0);
    assert.ok(a.visible&&b.visible&&a.position.z*b.position.z<0);
    assert.equal(a.position.y,model.top+.143);
    assert.ok(a.material.opacity<b.material.opacity);
    flash(model.top,.36);
    assert.ok(a.material.opacity>b.material.opacity);
    flash(0);
    assert.ok(!a.visible&&!b.visible);
  }
});

test('New rides retain engine sound at the limiter and the siren never follows the player',()=>{
  const loops=new Map(),pos={x:0,y:0,z:0},gas=new Set(['KeyW']);
  const sound=campusSound(volumes,{},{
    running:true,enabled:bus=>bus==='vehicles',hit(){},stop:slot=>loops.delete(slot),
    loop:(slot,bus,name,gain,pitch)=>loops.set(slot,{name,gain,pitch})
  });
  for(const model of [...sportFleet,...adventureFleet,...motorcycles,campusCart,doubleDecker,...responseCars]){
    const ride={kind:'car',...model,motorcycle:motorcycles.includes(model)};
    const state={activity:'car',speed:model.speed,braking:false};
    const run=()=>sound.update(1/60,pos,state,ride,state.speed,gas);
    for(let i=0;i<180;i++)run();
    const motor=loops.get('motor');
    assert.ok(motor?.gain>.04&&motor.pitch>0,model.name);
    if(model.electric)assert.equal(motor.name,'electric');
    if(model.response){
      for(const mode of [1,2,0,2]){
        ride.signals=mode;
        run();
        assert.equal(loops.has('siren'),mode===2);
      }
    }
    sound.update(1/60,pos,{activity:null},null,0,new Set());
    assert.equal(loops.size,0);
  }
});
