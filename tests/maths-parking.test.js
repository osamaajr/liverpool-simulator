import test from 'node:test';
import assert from 'node:assert/strict';
import {inside,toPts} from '../src/geom.js';
import {more} from '../src/map.js';
import {streetName} from '../src/streets.js';
import {parkingAreas} from '../src/parking.js';
import {fromPeach,southPeach,vergeTrees} from '../src/landmarks/peach-plan.js';
import {mathsGround} from '../src/landmarks/maths.js';
import {bollard,carPark,island,mathsBays,mathsCars,mathsParkingRing,mathsPits,mouths} from '../src/landmarks/maths-parking-plan.js';

// Vehicle dimensions include the bumper and mirrors. Every space is
// perpendicular or parallel to the two aisles in the Peach Street frame.
function bounds([x,z,yaw,colour]){
  const l=colour%3===0?1.98:2.25;
  return [x,z,...(Math.abs(Math.sin(yaw))>.5?[1.04,l]:[l,1.04])];
}
const bodies=mathsCars.map(bounds);
function touches([x,z,w,d],[u,v,a,b]){
  return Math.abs(x-u)<w+a&&Math.abs(z-v)<d+b;
}
test('The three rows fit between the paths and the two Peach Street driveways',()=>{
  assert.equal(mathsBays.filter(b=>b.accessible).length,3);
  assert.equal(mathsBays.filter(b=>Math.abs(b.z-island.mid)<island.depth).length,2*island.count);
  for(const [i,body] of bodies.entries()){
    assert.ok(!bodies.slice(i+1).some(b=>touches(body,b)),'Overlapping vehicles');
    const [x,z,w,d]=body;
    if(x<island.left)continue;
    assert.ok(mathsBays.some(b=>Math.abs(b.x-x)+w<b.w/2&&Math.abs(b.z-z)+d<2.4));
    for(const u of [x-w,x+w])for(const v of [z-d,z+d])assert.ok(inside([carPark],u,v));
  }
  for(const v of mouths){
    const lane=[-18,v,17.5,2.16];
    for(const b of bodies)assert.ok(!touches(lane,b));
    for(const [x,z] of [...mathsPits,...vergeTrees])assert.ok(!touches(lane,[x,z,.26,.26]));
  }
});
test('Trunks stay out of Mathematics, the cars and the perimeter paths',()=>{
  for(const [x,z] of mathsPits){
    assert.ok(!mathsGround.some(p=>inside([toPts(p)],...southPeach.xy(x,z))));
    assert.ok(!bodies.some(b=>touches([x,z,.36,.36],b)));
    assert.ok(!touches([x,z,.3,.3],[-21.28,-48.43,15.76,.78]));
  }
});
test('Map arrival faces along the northern drive and leaves the bollard at University Place',()=>{
  const [,x,z,yaw]=more.find(([name])=>name==='Mathematics car park');
  assert.equal(streetName(x,z),'Mathematics car park');
  assert.ok(parkingAreas.some(a=>a.rings[0]===mathsParkingRing&&inside([toPts(a.rings[0])],x,z)));
  const [u,v]=fromPeach(x,z);
  assert.ok(Math.abs(v-mouths[0])<.2);
  assert.ok(!bodies.some(b=>touches([u,v,.45,.45],b)));
  assert.ok(Math.abs(fromPeach(x-25*Math.sin(yaw),z-25*Math.cos(yaw))[1]-v)<.2);
  const [X,Z]=southPeach.xy(...bollard);
  assert.ok(Math.hypot(X-120.10,Z-180.79)<.02);
});
