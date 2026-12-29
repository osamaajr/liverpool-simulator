import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {Grid} from '../src/geom.js';
import {createAvatar} from '../src/avatar.js';
import {grip} from '../src/driver.js';
import {exterior} from '../src/landmarks/exterior.js';
import {siteVehicle} from '../src/landmarks/site-vehicles.js';
import {excavator} from '../src/landmarks/laboratory-yard.js';
import {londonBus,singleDecker} from '../src/landmarks/london-bus.js';
import {buildDoubleDecker,doubleDecker} from '../src/double-decker.js';
import {buildCar,rollingCabin} from '../src/car-cabin.js';
import {models,buildPerformanceCar} from '../src/performance-cars.js';
import {sportFleet} from '../src/sport-fleet.js';
import {adventureFleet} from '../src/adventure-fleet.js';
import {responseCars} from '../src/response-cars.js';
import {seatView} from '../src/vehicle-views.js';

const paint=new T.MeshLambertMaterial({vertexColors:true});
const buildings={grid:new Grid(8)};
const yard=exterior(T,buildings,{paint,decals:new T.MeshBasicMaterial()});
for(const name of ['loader','dumper','roller'])siteVehicle(T,yard,name);
excavator(T,yard);
yard.parkVehicle(singleDecker,m=>londonBus(T,m,{text:()=>[0,0,1,1]}));
const vehicles=[...buildings.vehicles,{spec:doubleDecker,model:buildDoubleDecker(T,paint)}];

test('driver views clear the wheel, roof and body for every passenger car shape',()=>{
  const group=new T.Group(),car=rollingCabin(group,paint);
  const details=[0,1,2].map(i=>buildCar(paint,0x365379,i,i));
  for(const model of [...models,...sportFleet,...adventureFleet,...responseCars])
    details.push(buildPerformanceCar(paint,model,model.colours[0]).detail);
  for(const detail of details){
    car.load(detail);
    group.updateMatrixWorld(true);
    const {x,y,z}=seatView(detail.layout);
    assert.ok(z>0&&y<detail.layout.top-.1);
    for(const offset of [-.062,.063]){
      const ray=new T.Raycaster(new T.Vector3(x,y,z+offset),new T.Vector3(1,0,0));
      const hits=ray.intersectObject(group,true);
      assert.ok(hits.length&&hits.every(h=>h.object.material.transparent),detail.layout.name+' windscreen');
    }
  }
});

test('all six driving positions face clear windscreens and both bus aisles are open',()=>{
  for(const {spec,model} of vehicles){
    const {views,top}=model.userData.cabin;
    assert.equal(views.length,spec===doubleDecker?3:spec===singleDecker?2:1,spec.name);
    model.updateMatrixWorld(true);
    for(const {name,x,y,z} of views){
      const label=spec.name+' '+name;
      if(name==='Driver')assert.ok(y<top-.09,label);
      for(const offset of [-.062,.063]){
        const ray=new T.Raycaster(new T.Vector3(x,y,z+offset),new T.Vector3(1,0,0));
        const hits=ray.intersectObject(model,true);
        const glass=hits.filter(h=>h.object.material.transparent);
        assert.equal(glass.length,1,label);
        assert.ok(glass[0].distance>.45,label);
        assert.equal(hits.length,1,label+' has an obstructed view');
      }
    }
  }
});

test('operators clear the floor and ceiling and hold the moving rim or excavator controls',()=>{
  const floor={loader:1.271,dumper:1.041,roller:1.041,excavator:1.217,bus:.416};
  for(const {spec:{name,speed},model} of buildings.vehicles){
    const cab=model.userData.cabin,needle=model.getObjectByName('Speed needle');
    const wheel=model.getObjectByName(name==='bus'?'Bus steering wheel':'Steering wheel');
    const sticks=model.children.filter(c=>c.name==='Travel lever');
    assert.equal(sticks.length,name==='excavator'?2:0);
    const atRest=needle.rotation.x;
    for(const spec of [{height:110,build:140,hair:'Bun'},{height:90,build:80}]){
      const {rig,pose}=createAvatar(spec);
      rig.position.set(cab.x,0,cab.driver);
      rig.rotation.y=-Math.PI/2;
      for(const steer of [-1,0,1]){
        pose(1/60,speed,steer,false,0,'car',cab);
        model.userData.animate({steer,speed,roll:1});
        assert.ok(needle.rotation.x>atRest);
        rig.updateMatrixWorld(true);
        model.updateMatrixWorld(true);
        const bounds=new T.Box3().setFromObject(rig,true);
        assert.ok(bounds.min.y>floor[name]&&bounds.max.y<cab.top,name+' seat clearance');
        for(const s of [-1,1]){
          const arm=rig.getObjectByName(s>0?'rightForearm':'leftForearm');
          const hand=new T.Vector3(0,-.333,0).applyMatrix4(arm.matrixWorld);
          const target=wheel?new T.Vector3(0,0,s*grip).applyMatrix4(wheel.matrixWorld):sticks[s>0?1:0].position;
          assert.ok(hand.distanceTo(target)<.001,name+' grip');
        }
      }
    }
  }
});
