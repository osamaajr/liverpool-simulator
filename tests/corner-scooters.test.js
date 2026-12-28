import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {Grid,closest} from '../src/geom.js';
import {exterior} from '../src/landmarks/exterior.js';
import {scooters} from '../src/landmarks/scooters.js';

test('Crown Street scooters clear the lawn rail, directory and pavement',()=>{
  const buildings={grid:new Grid(8),heightAt:()=>0};
  const materials={paint:new T.MeshBasicMaterial(),decals:new T.MeshBasicMaterial(),
    art:{},texture:()=>null,canvas:()=>({scale(){},fillRect(){},createRadialGradient:()=>({addColorStop(){}})})};
  const model=exterior(T,buildings,materials);
  scooters(T,model,materials,buildings);
  const fleet=model.root.getObjectByName('Campus · green scooters');
  assert.equal(fleet.count,buildings.interactions.length);
  const row=buildings.interactions.filter(({point:p})=>p.x>242&&p.x<250&&p.z>18&&p.z<22);
  assert.equal(row.length,8);
  const grips=[];
  for(const scooter of row){
    assert.equal(scooter.kind,'scooter');
    const matrix=new T.Matrix4();
    fleet.getMatrixAt(buildings.interactions.indexOf(scooter),matrix);
    assert.ok(scooter.point.distanceTo(new T.Vector3().setFromMatrixPosition(matrix))<.001);
    for(const end of [-1,1]){
      const {x,z}=new T.Vector3(.592*end,0,0).applyMatrix4(matrix);
      assert.ok(closest(x,z,241.01,19.12,253.81,17.93)[2]>.5**2);
      assert.ok(Math.hypot(x-251.37,z-19.77)>1.25);
      assert.ok(z<21.25);
    }
    const bar=new T.Vector3(.228,0,0).applyMatrix4(matrix);
    for(const other of grips)assert.ok(bar.distanceTo(other)>.64);
    grips.push(bar);
  }
});
