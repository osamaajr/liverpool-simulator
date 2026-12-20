import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {Grid,inside} from '../src/geom.js';
import {exterior} from '../src/landmarks/exterior.js';
import {terrace} from '../src/landmarks/alsop-court.js';
import {west} from '../src/landmarks/alsop-passage.js';
import {more} from '../src/map.js';

test('Alsop seats face their tables and clear the walk from the map stop',()=>{
  const buildings={grid:new Grid()};
  const paint=new T.MeshBasicMaterial();
  const model=exterior(T,buildings,{paint});
  model.orient(west);
  terrace(model,{timber:paint},-.56);
  const at=(x,z)=>buildings.grid.at(x,z).filter(b=>inside(b.rings,x,z));
  const seats=buildings.interactions;
  assert.equal(seats.filter(s=>s.point.y>0).length,3);
  assert.equal(seats.filter(s=>s.point.y<0).length,16*6);
  for(const {point:{x,y,z},yaw} of seats){
    assert.ok(at(x-.72*Math.sin(yaw),z-.72*Math.cos(yaw)).some(b=>b.top>y));
  }
  const [,x,z,a]=more.find(([name])=>name==='Alsop Bridge');
  for(let d=0;d<55;d+=.1){
    for(const r of [-.4,0,.4]){
      assert.equal(at(x-d*Math.sin(a)+r*Math.cos(a),z-d*Math.cos(a)-r*Math.sin(a)).length,0);
    }
  }
});
