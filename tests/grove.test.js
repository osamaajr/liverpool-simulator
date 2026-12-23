import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {inside,toPts} from '../src/geom.js';
import {badge,groveCars,groveTrees,libraryPath,parkOutline,delivery,rows} from '../src/landmarks/grove-plan.js';
import {parkingAreas} from '../src/parking.js';

const campus=JSON.parse(readFileSync('data/liverpool.json','utf8'));

test('Grove Street car bodies fit behind the kerb and leave the diagonal path clear',()=>{
  for(const [x,z,a,type] of groveCars){
    const length=type%3===0?3.88:4.42;
    for(const u of [-length/2,length/2])for(const d of [-.89,.89]){
      const point=[x+u*Math.cos(a)+d*Math.sin(a),z-u*Math.sin(a)+d*Math.cos(a)];
      assert.ok(inside([parkOutline],...point),point.join());
      assert.ok(!inside([libraryPath],...point),point.join());
    }
  }
  for(const {span} of rows)assert.ok(span>=2.4);
  assert.ok(badge.len>=3*2.4+4*1.3);
});

test('The walk beside the Grove Wing follows all three legs and joins the southern path',()=>{
  const walk=[[303.16,471.12],[301.32,493.6],[285.13,505.98],[283.5,523.76]];
  for(let i=1;i<walk.length;i++){
    const [x,z]=walk[i-1],[X,Z]=walk[i];
    for(let j=0;j<40;j++){
      const p=[x+(X-x)*j/40,z+(Z-z)*j/40];
      assert.ok(inside([libraryPath],...p),p.join());
      assert.ok(!inside([parkOutline],...p),p.join());
    }
  }
});

test('No parking in the umbrella garden or street trees in buildings or the two aisles',()=>{
  assert.ok(!parkingAreas.some(a=>inside(a.rings.map(toPts),253.3,434.32)));
  const sites=campus.buildings.map(b=>b.rings.map(toPts));
  for(const [x,z] of groveTrees) {
    assert.ok(!inside([delivery],x,z)&&!inside([parkOutline],x,z),[x,z].join());
    assert.ok(!sites.some(rings=>inside(rings,x,z)),[x,z].join());
  }
});
