import test from 'node:test';
import assert from 'node:assert/strict';
import {inside} from '../src/geom.js';
import {elevations,entrances,school,arts,shelter} from '../src/landmarks/terrace-plan.js';
import {more} from '../src/map.js';
import {crossing,oxfordLevel,flagsY,roadY,roadEdge,kerb,stopBars,posts,poles,
  directory,scooters,wood,lawn,north,south,flowerTubs} from '../src/landmarks/oxford-plan.js';

test('Oxford Street has uninterrupted footways, two clear lanes and a paved map arrival',()=>{
  for(let u=-57;u<=58;u+=.25){
    for(const v of [-6.07,6.08])assert.equal(oxfordLevel(...crossing.xy(u,v)),flagsY);
    for(const v of [-2.44,0,2.44])assert.equal(oxfordLevel(...crossing.xy(u,v)),roadY);
  }
  assert.equal(oxfordLevel(78,354),roadY);
  const [,x,z]=more.find(([name])=>name==='Oxford Street crossing');
  assert.equal(oxfordLevel(x,z),flagsY);
  assert.equal(roadEdge(0),4.86);
  for(const [i,[a,b]] of [[73.09,353.08],[80.88,353.79]].entries()){
    const [x,z]=crossing.xy(stopBars[i],0);
    assert.ok(Math.hypot(a-x,b-z)<.05);
  }
});

test('Oxford Street furniture and scooter wheels stay behind the kerbs and outside the two beds',()=>{
  function paved(x,z){
    assert.ok(inside([z<0?north:south],x,z),[x,z].join(','));
    assert.ok(Math.abs(z-kerb(x,Math.sign(z)))>.3);
    assert.ok(!inside([wood],x,z)&&!inside([lawn],x,z));
  }
  for(const p of [directory,...poles,...flowerTubs])paved(...p);
  for(const x of posts)paved(x,-10.22);
  assert.equal(scooters.filter(([x])=>x<0).length,3);
  assert.equal(scooters.filter(([x])=>x>0).length,5);
  for(const [x,z,a] of scooters){
    const c=Math.cos(a),s=Math.sin(a);
    for(const u of [-.538,.538])for(const v of [-.116,.116])paved(x+c*u+s*v,z-s*u+c*v);
    paved(x,z+1.01);
  }
});

test('The 25 listed bays align with the party wall, mapped entrances and No. 19',()=>{
  assert.deepEqual(elevations.map(e=>e.bays.length),[2,12,5,6,7,2]);
  assert.deepEqual(entrances.map(e=>e.number),[25,24,23,19]);
  assert.deepEqual(school.xy(school.len,0),arts.xy(0,0));
  for(const e of elevations){
    for(const x of e.bays)assert.ok(x>e.a+1&&x<e.b-1);
    for(let j=1;j<e.bays.length;j++)assert.ok(e.bays[j]-e.bays[j-1]>2.48);
  }
  assert.ok(shelter[1]+.55<kerb(shelter[0],-1));
});

test('Each north terrace stair has five risers, a level landing and clear paving beyond it',()=>{
  for(const {axis,x,run,depth,half} of entrances){
    for(const off of [-.46,0,.46]){
      const levels=[-.25,.1,.42,.74,1.06,1.38,run-.45].map(d=>oxfordLevel(...axis.xy(x+off,depth+run-d)));
      assert.deepEqual(levels.map(y=>Math.round(y*1000)),[42,216,390,564,738,912,912]);
    }
    for(const s of [-1,1])assert.equal(oxfordLevel(...axis.xy(x+s*(half+.2),depth+.9)),flagsY);
  }
});
