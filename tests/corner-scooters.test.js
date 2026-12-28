import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {Grid,closest} from '../src/geom.js';
import {exterior} from '../src/landmarks/exterior.js';
import {kerb,hillEnd} from '../src/landmarks/crown-plan.js';
import {hill} from '../src/landmarks/brownlow-east.js';
import {scooters} from '../src/landmarks/scooters.js';

test('Crown Street scooters clear the lawn rail, directory and pavement',()=>{
  const buildings={grid:new Grid(8),heightAt:()=>0};
  const materials={paint:new T.MeshBasicMaterial(),decals:new T.MeshBasicMaterial(),
    art:{},texture:()=>null,canvas:()=>({scale(){},fillRect(){},createRadialGradient:()=>({addColorStop(){}})})};
  const model=exterior(T,buildings,materials);
  scooters(T,model,materials,buildings);
  const fleet=model.root.getObjectByName('Campus · green scooters');
  assert.equal(fleet.count,buildings.interactions.length);
  const row=buildings.interactions.filter(({point:p})=>p.x>242&&p.x<258&&p.z>8&&p.z<23);
  assert.equal(row.length,43);
  const crown=Array.from({length:22},(_,i)=>kerb(hillEnd+3-i,-1));
  const grips=[];
  for(const scooter of row){
    assert.equal(scooter.kind,'scooter');
    const matrix=new T.Matrix4();
    fleet.getMatrixAt(buildings.interactions.indexOf(scooter),matrix);
    assert.ok(scooter.point.distanceTo(new T.Vector3().setFromMatrixPosition(matrix))<.001);
    // Check the outer edges of both tyres and the grips, including angled
    // scooters at the bend. Keep the full footway on each street clear.
    for(const [u,v,r] of [[-.456,0,.136],[.456,0,.136],[.228,-.293,.025],[.228,.293,.025]]){
      const {x,z}=new T.Vector3(u,0,v).applyMatrix4(matrix);
      const at=[x,z].map(n=>n.toFixed(2)).join(', ');
      const distance=(a,b)=>Math.sqrt(closest(x,z,...a,...b)[2])-r;
      assert.ok(distance(hill.xy(120,-4.18),hill.xy(152,-4.18))>2.69,'Brownlow Hill '+at);
      for(let i=1;i<crown.length;i++)
        assert.ok(distance(crown[i-1],crown[i])>2.82,'Crown Street '+at);
      assert.ok(distance([241.01,19.12],[253.81,17.93])>.18,'lawn rail '+at);
      assert.ok(distance([253.81,17.93],[248.1,7.27])>.18,'side rail '+at);
      assert.ok(distance([251.37,19.77],[252.65,23.5])>1.22,'directory '+at);
    }
    const bar=new T.Vector3(.228,0,0).applyMatrix4(matrix);
    for(const other of grips)assert.ok(bar.distanceTo(other)>.61,'handlebars '+bar.toArray());
    grips.push(bar);
  }
});
