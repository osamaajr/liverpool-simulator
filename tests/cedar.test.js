import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {closest,toPts} from '../src/geom.js';
import {line} from '../src/landmarks/exterior.js';
import {ashtonPaths,cedarBoundary,westKerb} from '../src/landmarks/ashton-plan.js';

const data=JSON.parse(readFileSync('data/liverpool.json','utf8'));
const cedar=data.buildings.find(b=>b.id==='w42737371');
const doors=line(toPts(cedar.rings[0])[7],[35.92,-196.92]);
const edge=cedarBoundary(doors).map(([x,z])=>doors.xy(x,z));
const roads=data.paths.flatMap(ashtonPaths).filter(p=>p.k==='road');

test('Cedar House paving meets the back of the Ashton Street kerb',()=>{
  const street=roads.find(p=>p.name==='Ashton Street'&&p.p.includes(-209.2));
  const [a,b]=toPts(street.p).slice(-2);
  const distances=edge.map(point=>Math.sqrt(closest(...point,...a,...b)[2]));
  assert.ok(distances.every(d=>d>=westKerb-1e-6));
  assert.ok(distances.at(0)>westKerb+2);
  assert.ok(distances.slice(-8).every(d=>Math.abs(d-westKerb)<1e-6));
});

test('the rounded forecourt stays clear of both carriageways',()=>{
  const segments=roads.flatMap(({p,w})=>{
    const points=toPts(p);
    return points.slice(1).map((b,i)=>[points[i],b,w/2]);
  });
  for(let i=1;i<edge.length;i++){
    const side=line(edge[i-1],edge[i]);
    for(let j=0;j<=20;j++){
      const point=side.xy(side.len*j/20,0);
      for(const [a,b,half] of segments)
        assert.ok(closest(...point,...a,...b)[2]>=half*half,'Road overlap at '+point);
    }
  }
});
