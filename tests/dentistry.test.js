import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {inside,toPts} from '../src/geom.js';
import {openPassages,streetName} from '../src/streets.js';
import {dental,ambulance,dentalStops,courtCars,serviceCars,rearRow,hospitalMap,worksite,linkCentre,linkReserve} from '../src/landmarks/dental-plan.js';

const campus=openPassages(JSON.parse(readFileSync('data/liverpool.json')));
const outlines=campus.buildings.map(b=>b.rings.map(toPts));

test('Dental school, Edwards and back road arrivals stay on usable ground',()=>{
  for(const [title,x,z] of dentalStops){
    assert.ok(inside([campus.edge],x,z),title);
    assert.ok(!outlines.some(r=>inside(r,x,z)),title);
  }
  assert.equal(streetName(...dental.xy(68.77,-21)),'Edwards Building');
  assert.equal(streetName(...dental.xy(43,-58)),'Royal Liverpool · Link road');
  assert.equal(streetName(...dental.xy(39.4,1.19)),'School of Dentistry');
  for(const [r] of hospitalMap)assert.ok(r.length>=3&&r.flat().every(Number.isFinite));
});

test('No overlap with the Edwards Building, the cycle stands or the ambulance lane',()=>{
  const vehicles=[];
  for(const [frame,row] of [[ambulance,courtCars],[dental,serviceCars]]){
    for(const [u,v,yaw,i] of row){
      const length=i%3===0?3.91:4.42;
      const corners=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>{
        const x=a*length/2,z=b*.93;
        return frame.xy(u+x*Math.cos(yaw)+z*Math.sin(yaw),v-x*Math.sin(yaw)+z*Math.cos(yaw));
      });
      for(const p of corners){
        assert.ok(!outlines.some(r=>inside(r,...p)),p.join(','));
        assert.ok(!vehicles.some(r=>inside([r],...p)),p.join(','));
      }
      vehicles.push(corners);
      if(frame===ambulance)assert.ok(v< -10.78);
    }
  }
  for(let v=-32;v<0;v+=.25)for(const u of [-4,0,4])
    assert.ok(!vehicles.some(r=>inside([r],...ambulance.xy(u,v))));
  for(const x of rearRow)assert.ok(x+1.326<39.42);
});

test('The link road stays visible across the cleared site on the ground and map',()=>{
  const road=hospitalMap.find(([,colour])=>colour==='#fdfbf3')[0];
  assert.ok(inside(worksite,40,-96));
  for(let u=-48;u<=139;u+=.5){
    const v=linkCentre(u);
    assert.ok(inside([road],...dental.xy(u,v)),String(u));
    // Random lamps and benches must stay off both the lane and its pavements.
    for(const offset of [-6,0,6])assert.ok(inside([linkReserve],...dental.xy(u,v+offset)),String(u));
    for(const offset of [-7,7])assert.ok(!inside([linkReserve],...dental.xy(u,v+offset)),String(u));
    for(const d of [-3.5,0,3.5])assert.ok(!inside(worksite,u,v+d),String(u));
  }
});
