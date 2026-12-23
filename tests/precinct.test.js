import test from 'node:test';
import assert from 'node:assert/strict';
import {closest,inside} from '../src/geom.js';
import {bank,bankHeight,drive,gardenPath,ic2Lower,ic2Roof,lower,precinctLevel,precinctTrees,
  risers,spur,stairAxis,westFace} from '../src/landmarks/precinct-plan.js';

test('The crypt steps join the pavement to the same lower level as both west doors',()=>{
  for(const side of [-.72,0,.72]){
    const y=u=>precinctLevel(...westFace.xy(u,stairAxis+side),0);
    let steps=0,last=y(-9);
    assert.equal(last,0);
    for(let i=-899;i<=510;i++){
      const h=y(i/100);
      if(Math.abs(h-last)>.001){
        assert.ok(Math.abs(h-last-lower/risers)<.001);
        steps++;
      }
      last=h;
    }
    assert.equal(steps,risers);
    for(const u of [15.66,28.24])assert.ok(Math.abs(y(u)-lower)<.01);
  }
});

test('The bank returns to campus level around its entire perimeter',()=>{
  const {x,z,w,d}=bank;
  for(let u=0;u<=w;u++)for(const v of [.001,d-.001])assert.ok(Math.abs(bankHeight(x+u,z+v))<.002);
  for(let v=0;v<=d;v++)for(const u of [.001,w-.001])assert.ok(Math.abs(bankHeight(x+u,z+v))<.002);
  assert.ok(bankHeight(...gardenPath[5])>2.5);
  assert.ok(bankHeight(...spur.at(-1))<-2.5);
});

test('Garden trees leave the drive and paths open, and the IC2 colonnade is recessed',()=>{
  for(const [path,radius] of [[drive,2.4],[spur,2.07],[gardenPath,1.24]]){
    for(let i=1;i<path.length;i++)for(const [x,z] of precinctTrees){
      assert.ok(closest(x,z,...path[i-1],...path[i])[2]>(radius+.2)**2);
    }
  }
  assert.ok(inside([ic2Roof],-8,-33));
  assert.ok(!inside([ic2Lower],-8,-33));
  assert.ok(inside([ic2Lower],-7,-33));
});
