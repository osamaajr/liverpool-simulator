import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {buildPerformanceCar} from '../src/performance-cars.js';
import {adventureFleet} from '../src/adventure-fleet.js';

const paint=new T.MeshLambertMaterial({vertexColors:true});
const fleet=adventureFleet.map(spec=>buildPerformanceCar(paint,spec,spec.colours[0]));

test('Pickup bed is recessed between the wheel tubs and clear of the cabin at both distances',()=>{
  const {geometry,detail}=fleet.find(v=>v.detail.layout.bed);
  const {belt}=detail.layout;
  assert.equal(detail.layout.rearSeat,null);
  const ray=new T.Raycaster();
  ray.ray.direction.set(0,-1,0);
  for(const shell of [geometry,detail.parked,detail.shell]){
    const mesh=new T.Mesh(shell,paint);
    function surface(x,z){
      ray.ray.origin.set(x,2,z);
      return ray.intersectObject(mesh,false)[0].point.y;
    }
    for(const x of [-1.966,-1.523,-.822])for(const z of [-.51,0,.51]){
      const floor=surface(x,z);
      assert.ok(floor>.5&&floor<belt-.36);
    }
    for(const side of [-1,1]){
      assert.ok(surface(-1.543,side*.721)>2*detail.layout.radius);
      assert.ok(surface(-1.543,side*.823)>=belt);
    }
  }
});

test('Roof equipment stays above the driver and reaches the collider height at both distances',()=>{
  for(const {detail,geometry} of fleet){
    const {height,top,name}=detail.layout;
    assert.ok(height>top);
    for(const g of [detail.parked,geometry]){
      g.computeBoundingBox();
      assert.ok(Math.abs(g.boundingBox.max.y-height)<.002,name);
    }
  }
});
