import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {buildPerformanceCar} from '../src/performance-cars.js';
import {sportFleet} from '../src/sport-fleet.js';

const paint=new T.MeshLambertMaterial({vertexColors:true});
const cars=sportFleet.map(model=>buildPerformanceCar(paint,model,model.colours[0]));

test('Trim sits behind the live headlights, brake lights and number plate',()=>{
  const ray=new T.Raycaster();
  for(const {geometry,detail} of cars){
    const {name,length,belt}=detail.layout;
    // The player uses the detailed shell and a race opponent uses the far one.
    for(const g of [detail.shell,geometry]){
      const body=new T.Mesh(g,paint);
      function clearance(end,y,z,limit){
        ray.ray.origin.set(end*(length+1),y,z);
        ray.ray.direction.set(-end,0,0);
        const hit=ray.intersectObject(body,false)[0];
        assert.ok(hit&&hit.distance<=1&&hit.distance>1-limit,`${name} at ${end}, ${y}, ${z}`);
      }
      for(const s of [-1,1]){
        for(const z of [.47,.637,.8]){
          clearance(1,.576,s*z,.042);
          clearance(-1,belt-.139,s*z,.051);
        }
        clearance(-1,.473,s*.215,.052);
      }
    }
  }
});

test('Distant cars retain the spoiler, bonnet bulge, wing and speedster fairings',()=>{
  const ray=new T.Raycaster();
  ray.ray.direction.set(0,-1,0);
  for(const [name,x,z,min] of [
    ['rally hatch',-1.742,.556,1.46],['classic GT',1.457,0,.84],
    ['track car',-2.054,.495,1.1],['speedster',-.644,.385,1.06]
  ]){
    const {geometry,detail}=cars.find(car=>car.detail.layout.name===name);
    assert.ok(geometry.index.count<detail.parked.index.count/3,name);
    for(const s of [-1,1]){
      ray.ray.origin.set(x,2,z*s);
      const [near,far]=[detail.shell,geometry].map(g=>
        ray.intersectObject(new T.Mesh(g,paint),false)[0].point.y);
      assert.ok(near>=min&&Math.abs(near-far)<.01,name);
    }
  }
});
