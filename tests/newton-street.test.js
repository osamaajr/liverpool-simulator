import test from 'node:test';
import assert from 'node:assert/strict';
import {campusBoundary} from '../src/boundary.js';
import {campusEdge} from '../src/campus-edge.js';
import {more,stops} from '../src/map.js';
import {pavements} from '../src/pavements.js';
import {newtonWalks,approach,approachLength,tables,schoolApproach} from '../src/landmarks/newton-street.js';
import {road} from '../src/landmarks/pembroke-plan.js';
import {closest} from '../src/geom.js';
import {point,northEnd,gnsCars} from '../src/landmarks/newton-plan.js';
import {bumpRise} from '../src/landmarks/speed-bumps.js';

test('Great Newton joins Pembroke with two raised footways and a lowered side entrance',()=>{
  const walks=pavements(()=>0);
  newtonWalks(walks,{fitTerrain:true});
  for(const side of [-1,1]){
    const e=side*4;
    assert.deepEqual(approach(approachLength,e),point(northEnd,e));
    for(const u of [4,15,25,37]){
      assert.ok(walks.level(...approach(u,e),0)>.14);
      assert.equal(walks.level(...approach(u,side*2.8),0),0);
    }
  }
  assert.ok(walks.level(...approach(31.7,-4),0)<.1);
});

test('Neither pavement drops to road level at the bend by the laboratory',()=>{
  const walks=pavements(()=>0);
  newtonWalks(walks,{width:2.38,rise:.098});
  for(const side of [-1,1])for(const d of [3.85,4.2,4.66,5.1]){
    let previous;
    for(let i=-35;i<=35;i++){
      const xy=i<0?approach(approachLength+i*.05,side*d):point(northEnd+i*.05,side*d);
      const y=walks.level(...xy,0);
      assert.ok(y>.063);
      if(previous!==undefined)assert.ok(Math.abs(y-previous)<.02);
      previous=y;
    }
  }
});

test('All six raised tables cover both lanes and leave the kerb channels and parked cars clear',()=>{
  assert.equal(tables.length,6);
  for(const section of tables)for(const side of [-1,1]){
    assert.ok(bumpRise(...section(side*1.4,0))>.079);
    assert.equal(bumpRise(...section(side*3.25,0)),0);
  }
  for(const [x,z,yaw] of gnsCars)for(const u of [-2.2,0,2.2]){
    assert.equal(bumpRise(x+u*Math.cos(yaw),z-u*Math.sin(yaw)),0);
  }
});

test('The perimeter warns at the western footway without obscuring the street',()=>{
  const {mesh,update}=campusBoundary(campusEdge,()=>0);
  for(const [x,z] of [approach(18),approach(24),point(-188),point(-135),point(-61),point(-10)]){
    update({x,z});assert.equal(mesh.visible,false);
  }
  for(const [x,z] of [approach(18,-4),point(-188,-4.66),point(-10,-4.7),road(-224,7.2),road(-224,0)]){
    update({x,z});assert.equal(mesh.visible,true);
  }
});

test('The Great Newton House map stop looks across the road from the east pavement',()=>{
  const [,x,z,yaw]=[...more,...stops].find(([key])=>key==='Great Newton House');
  const offset=x-point(z)[0];
  assert.ok(offset>3.8&&offset<5&&Math.sin(yaw)>.8);
});

test('School lamp columns and the parking sign leave the shop walking route clear',()=>{
  const noop=()=>{},p={fill:noop,edge:noop,mark:noop};
  const m={box:noop,rod:noop,post:noop,local:noop,finish:noop,matrix:{identity:noop}};
  const poles=[];
  schoolApproach({m,p,unit:xy=>poles.push(xy),solid:noop});
  assert.equal(poles.length,5);
  const start=road(-228.48,9.4),end=road(-221.61,38.9);
  for(const [x,z] of poles){
    assert.ok(closest(x,z,...start,...end)[2]>.4**2);
    assert.ok(closest(x,z,...approach(0,-4),...approach(approachLength,-4))[2]>.42**2);
  }
});
