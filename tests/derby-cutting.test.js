import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {inside,toPts} from '../src/geom.js';
import {openPassages} from '../src/streets.js';
import {annexExtent} from '../src/landmarks/dover-link-plan.js';
import {derby,hartley,railCuts,railLevel,trackBed} from '../src/landmarks/derby-plan.js';
import {gnsMap,gnsCars,gnsTrees,point} from '../src/landmarks/newton-plan.js';
import {brownlowCars,brownlowTrees} from '../src/landmarks/brownlow-street-plan.js';

const site=openPassages(JSON.parse(readFileSync(new URL('../data/liverpool.json',import.meta.url))));
const cut=(x,z)=>railCuts.some(r=>inside([r],x,z));

test('The works fence joins the retained walls, leaving the former wings clear',()=>{
  assert.ok(!site.buildings.some(b=>b.id==='w264210373'));
  for(const [id,outline] of [['w264210370',derby],['w264210371',hartley]]){
    assert.deepEqual(site.buildings.find(b=>b.id===id).rings,[outline.flat()]);
  }
  for(const [x,z] of [[-158,-33],[-148,-25],[-159,-64],[-145,-18]]){
    assert.ok(!site.buildings.some(b=>inside(b.rings.map(toPts),x,z)));
    assert.equal(inside([annexExtent],x,z),z<-20);
  }
});

test('The railway openings clear Great Newton Street, both footways, trees and parking',()=>{
  for(const r of railCuts)assert.ok(gnsMap.some(([ring])=>ring===r));
  for(let z=-31;z<=5;z+=.25){
    for(const d of [-5,0,5])assert.equal(railLevel(...point(z,d)),undefined);
  }
  for(const [x,z] of [...gnsTrees,...brownlowTrees])assert.ok(!cut(x,z));
  for(const [x,z,a] of [...gnsCars,...brownlowCars]){
    for(const u of [-2.25,2.25])for(const v of [-.93,.93]){
      assert.ok(!cut(x+u*Math.cos(a)+v*Math.sin(a),z-u*Math.sin(a)+v*Math.cos(a)));
    }
  }
  const streets=site.paths.filter(p=>p.name==='Pembroke Street');
  assert.ok(streets.some(p=>p.p.at(-1)===-18.8));
  assert.ok(streets.some(p=>p.p.at(-1)===-234.6));
  for(const p of streets)for(const [x,z] of toPts(p.p))assert.ok(!cut(x,z));
});

test('Flight drops distinguish ballast, maintenance spans and the sandstone shelf',()=>{
  for(const pt of [[-223,-20],[-151,1],[-181,-7]])assert.equal(railLevel(...pt),trackBed+.18);
  assert.equal(railLevel(-167,-4,5),.66);
  assert.equal(railLevel(-167,-4,-4),trackBed+.18);
  assert.equal(railLevel(-213,-17,2),0);
  assert.equal(railLevel(-149,-11,4),-6.92);
  assert.equal(railLevel(-149,-11,-10),trackBed+.18);
});
