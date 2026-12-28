import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {inside,toPts} from '../src/geom.js';
import {openPassages,streetName} from '../src/streets.js';
import {more} from '../src/map.js';
import {drive,gateCars,kerbCars,houses,eastTerrace,lot,planting,paths,carRows,aisles,refuges,footWidth,crossing,terrace,service,tennis,banks} from '../src/landmarks/myrtle-gate-plan.js';
import {myrtleCars,myrtleTrees} from '../src/landmarks/myrtle-plan.js';
import {southTrees} from '../src/landmarks/south-plan.js';
import {ids,bedfordTrees} from '../src/landmarks/bedford-south.js';

const campus=openPassages(JSON.parse(readFileSync('data/liverpool.json','utf8')));
const wings=[...houses,eastTerrace,...ids,'r1282618','w47122781','w86127525','w596647448','w596647454','w596647461','w596647460']
  .map(id=>{
    const matches=campus.buildings.filter(b=>b.id===id);
    assert.equal(matches.length,1,id);
    return [id,matches[0].rings.map(toPts)];
  });
test('Chatham Street cars fit the angled lot and keep the path to the Teaching Hub clear',()=>{
  const walk=paths.map(([p])=>p);
  const trees=[...planting,...myrtleTrees,...southTrees];
  for(const [x,z,yaw] of gateCars){
    for(let u=-2.21;u<=2.22;u+=.442)for(const d of [-.91,0,.91]){
      const X=x+u*Math.cos(yaw)+d*Math.sin(yaw),Z=z-u*Math.sin(yaw)+d*Math.cos(yaw);
      assert.ok(inside([drive],X,Z),'outside parking '+[X,Z]);
      assert.ok(!walk.some(p=>inside([p],X,Z)),'on a path '+[X,Z]);
      assert.ok(!trees.some(([a,b])=>Math.hypot(a-X,b-Z)<.37),'on tree '+[X,Z]);
    }
  }
  for(let z=-11;z<32;z+=.25)for(const u of [crossing-1.63,crossing,crossing+1.63]){
    const point=lot.xy(u,z);
    assert.ok(walk.some(p=>inside([p],...point)),'gap in crossing at '+point);
    assert.ok(!banks.some(p=>inside([p],...point)),'bed on crossing at '+point);
  }
  assert.equal(streetName(...lot.xy(19.6,17)),'Chatham Street Car Park');
  assert.equal(streetName(181.2,615.7),'Chatham Street');
});
test('South campus map arrivals, planting and cars clear the replacement buildings',()=>{
  const locations=more.filter(([name])=>/Rathbone|Chatham Street ·|Chatham Street Car Park|Maths School|Music · Bedford/.test(name));
  assert.ok(locations.length>=7);
  for(const [name,x,z] of locations)assert.ok(inside([campus.edge],x,z),name);
  for(const [x,z] of kerbCars)assert.ok(inside([campus.edge],x,z),'Chatham Street car outside at '+[x,z]);
  const points=[...locations.map(([,x,z])=>[x,z]),...planting,...bedfordTrees,...gateCars,...kerbCars,...myrtleCars];
  for(const [x,z] of points)for(const [id,rings] of wings)
    assert.ok(!inside(rings,x,z),id+' at '+[x,z]);
});

test('Both aisle crossings line up with the refuge and the two accessible spaces stay at the east end',()=>{
  const badge=carRows.filter(row=>row[5]);
  assert.equal(badge.length,1);
  assert.equal(badge[0][2],2);
  assert.ok(Math.abs(badge[0][0]+badge[0][2]*badge[0][3]-lot.len)<.2);
  assert.equal(aisles.length,2);
  assert.equal(refuges[0][1],crossing-footWidth/2);
  assert.equal(refuges[1][0],crossing+footWidth/2);
  for(const [a,z,n,pitch] of carRows){
    assert.ok(a+n*pitch<=crossing-footWidth/2+.001||a>=crossing+footWidth/2);
    for(const [lo,hi] of aisles)assert.ok(z+2.37<lo||z-2.37>hi);
    // 4.13 + 4 * 2.6 and 14.53 share a kerb, despite floating-point roundoff.
    if(z>10&&z<16)assert.ok(a+n*pitch<=refuges[0][0]+1e-9||a>=refuges[1][1]-1e-9);
  }
});
test('The table, player space and map arrival sit on the terrace, clear of beds and the tower return',()=>{
  const [,x,z]=more.find(([name])=>name==='Roxby · Table Tennis');
  assert.equal(streetName(x,z),'Roxby · Table Tennis');
  for(const pt of [tennis,[x,z],lot.xy(4.87,-5.78),lot.xy(11.75,-5.78)]){
    assert.ok(inside([terrace],...pt),'outside the paved area '+pt);
    assert.ok(![...banks,service].some(p=>inside([p],...pt)));
    assert.ok(!planting.some(([u,v])=>Math.hypot(u-pt[0],v-pt[1])<.64));
  }
});
