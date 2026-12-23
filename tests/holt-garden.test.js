import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {Grid,inside} from '../src/geom.js';
import {exterior,line} from '../src/landmarks/exterior.js';
import {holtGarden} from '../src/landmarks/holt-garden.js';
import {stops,more} from '../src/map.js';

test('the Quadrangle beds leave clear approaches to the sculpture and benches',()=>{
  const buildings={grid:new Grid()};
  const paint=new T.MeshLambertMaterial(),materials={paint,timber:paint,soft:paint,shrub:paint};
  const model=exterior(T,buildings,materials);
  const wall=line([-1.3,-31.8],[18.3,-33.8]);
  model.orient(wall);
  holtGarden(T,model,materials,paint);
  model.finish('George Holt');
  for(const mesh of model.root.children){
    assert.ok(mesh.geometry.attributes.position.array.every(Number.isFinite));
    assert.ok(mesh.geometry.attributes.normal.array.every(Number.isFinite));
  }
  const at=(x,z)=>buildings.grid.at(x,z).filter(b=>inside(b.rings,x,z));
  assert.ok(at(...wall.xy(16.66,2.61)).length,'sculpture by the centre of the gate');
  for(let x=4;x<=29;x+=.25){
    for(const z of [5.28,10.8])assert.deepEqual(at(...wall.xy(x,z)),[]);
  }
  for(let z=5.28;z<=10.8;z+=.25){
    for(const x of [15,16.66,18.3])assert.deepEqual(at(...wall.xy(x,z)),[]);
  }
  for(const [name,x,z] of [...stops,...more]){
    if(['The Quadrangle','Red Between','George Holt Building'].includes(name))
      assert.deepEqual(at(x,z),[],name);
  }
  assert.equal(buildings.interactions.length,6);
  for(const {point:{x,y,z},yaw,kind} of buildings.interactions){
    assert.equal(kind,'bench');
    assert.ok(at(x,z).some(b=>b.top===y));
    assert.deepEqual(at(x-.85*Math.sin(yaw),z-.85*Math.cos(yaw)),[]);
  }
});
