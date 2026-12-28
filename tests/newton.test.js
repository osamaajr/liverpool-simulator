import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {ashtonGrade} from '../src/landmarks/ashton-grade.js';
import {newtonIds,point,spine,gnsCars,gnsTrees,vetEntry,vetLevel} from '../src/landmarks/newton-plan.js';
import {inside,toPts} from '../src/geom.js';
import {openPassages,streetName} from '../src/streets.js';
import {more,stops} from '../src/map.js';

const site=openPassages(JSON.parse(readFileSync(new URL('../data/liverpool.json',import.meta.url))));
const buildings=site.buildings.filter(b=>newtonIds.includes(b.id)).map(b=>b.rings.map(toPts));

test('Great Newton Street retains both footways between the two existing junctions',()=>{
  assert.equal(buildings.length,newtonIds.length);
  for(let z=spine[0][1];z<spine.at(-1)[1];z+=.25){
    for(const offset of [-4.66,0,4.66]){
      const [x]=point(z,offset);
      assert.ok(inside([site.edge],x,z)&&!buildings.some(r=>inside(r,x,z)),'obstructed at '+[x,z]);
      assert.ok(!gnsTrees.some(([a,b])=>Math.hypot(a-x,b-z)<.59));
    }
  }
  assert.equal(streetName(...point(-105)),'Great Newton Street');
});

test('Great Newton map stops are on open ground away from the parked cars',()=>{
  for(const key of ['Great Newton House','Dover Court','Newton Way','Dansie Street','Veterinary School','Engineering · access road']){
    const [,x,z]=[...more,...stops].find(([k])=>k===key);
    assert.ok(inside([site.edge],x,z)&&!buildings.some(r=>inside(r,x,z)),key);
    for(const [a,b,yaw] of gnsCars){
      const along=(x-a)*Math.cos(yaw)-(z-b)*Math.sin(yaw);
      const across=(x-a)*Math.sin(yaw)+(z-b)*Math.cos(yaw);
      assert.ok(Math.abs(along)>2.61||Math.abs(across)>1.27,key);
    }
  }
});

test('Veterinary ramp rises from Pembroke Street to the same level as the top tread',()=>{
  const {heightAt}=ashtonGrade();
  const level=(u,d)=>vetLevel(...vetEntry.xy(u,d),heightAt)??heightAt(...vetEntry.xy(u,d));
  let y=level(6.25,7);
  for(let i=1;i<=220;i++){
    const next=level(6.25,7-.05*i);
    assert.ok(next>=y-.01&&next-y<.02);
    y=next;
  }
  assert.ok(Math.abs(y-level(1,1.5))<.02);
  assert.ok(Math.abs(y-level(7,-4))<.02);
  for(let i=0;i<6;i++)assert.ok(Math.abs(level(1,1.53+.35*i)-level(1,1.88+.35*i)-.15)<.001);
  for(let i=0;i<4;i++)assert.ok(Math.abs(level(7.11+.355*i,-4)-level(7.465+.355*i,-4)-.16)<.001);
});
