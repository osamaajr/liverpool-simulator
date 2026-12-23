import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {closest} from '../src/geom.js';
import {line} from '../src/landmarks/exterior.js';
import {street,studio} from '../src/landmarks/mount-pleasant.js';
import {roadPoint,busExtra,pleasantPath,visitorAisle,start,end} from '../src/landmarks/pleasant-road.js';

test('Mount Pleasant keeps its road width, bus bay and junctions',()=>{
  assert.deepEqual(roadPoint(start),street[0]);
  assert.deepEqual(roadPoint(end),street.at(-1));
  for(let d=start;d<=end;d+=.25){
    const [x,z]=roadPoint(d,4.125),[u,v]=roadPoint(d,-4.125-busExtra(d));
    assert.ok(Math.abs(Math.hypot(x-u,z-v)-8.25-busExtra(d))<1e-6);
    if(d>=1.85)assert.equal(busExtra(d),.61);
  }
});

test('Two metres of pavement remain by the Guild and Career Studio steps',()=>{
  const wall=line([60.5,82.7],[57.1,96.9]);
  const steps=[wall.xy(1.55,3.665),wall.xy(3.68,3.665)];
  const bow=Array.from({length:41},(_,i)=>{
    const a=(i-20)*.05;
    return wall.xy(9.66+5.66*Math.sin(a),-1.887+5.66*Math.cos(a));
  });
  for(let d=-16;d<=8;d+=.1){
    const east=roadPoint(d,-4.28-busExtra(d)),west=roadPoint(d,4.28);
    for(const [edge,points] of [[east,steps],[east,bow],[west,studio.ring]]){
      for(let i=1;i<points.length;i++)
        assert.ok(closest(...edge,...points[i-1],...points[i])[2]>=4,`Narrow pavement at ${edge}`);
    }
  }
});

test('Only the campus end of Mount Pleasant follows the new curve on the map',()=>{
  const {paths}=JSON.parse(readFileSync(new URL('../data/liverpool.json',import.meta.url)));
  const changed=paths.filter(p=>pleasantPath(p)!==p);
  assert.equal(changed.length,1);
  const {p}=pleasantPath(changed[0]);
  assert.deepEqual(p.slice(0,14),changed[0].p.slice(0,14));
  assert.deepEqual(p.slice(-2),street[0]);
  assert.ok(p.includes(roadPoint(-10)[0]));
});

test('Mount Pleasant visitor parking keeps the full OSM aisle clear for vehicles',()=>{
  const {paths}=JSON.parse(readFileSync(new URL('../data/liverpool.json',import.meta.url)));
  const [aisle]=paths.filter(p=>visitorAisle(p)!==p);
  const {p}=visitorAisle(aisle);
  assert.deepEqual(p.slice(0,2),p.slice(-2));
  assert.equal(p.length,12);
  for(let i=2;i<p.length;i+=2)assert.ok(Math.hypot(p[i]-p[i-2],p[i+1]-p[i-1])>4);
});
