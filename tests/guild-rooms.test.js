import test from 'node:test';
import assert from 'node:assert/strict';
import {inside,toPts} from '../src/geom.js';
import {guildFootprint} from '../src/landmarks/guild.js';
import {reception} from '../src/landmarks/mount-pleasant.js';
import {place} from '../src/landmarks/university-place.js';
import {more,stops} from '../src/map.js';

const footprint=guildFootprint().map(toPts);

test('The Guild closes both ends of The Street and all indoor venues',()=>{
  for(const point of [[8.7,-1],[11.65,-13],[20.85,-4],[21.5,-23.55],[22.4,-41.8],[52.35,-4]])
    assert.ok(inside(footprint,...reception.xy(...point)),String(point));
  assert.ok(inside(footprint,...place.xy(-3.84,-3)));
  for(const point of [[8.7,1],[20.85,.6],[52.35,1.4]])
    assert.ok(!inside(footprint,...reception.xy(...point)),String(point));
  assert.ok(!inside(footprint,...place.xy(-3.84,-1)));
});

test('Guild map destinations land outside and indoor searches find reception',()=>{
  const entries=[...stops,...more];
  const receptionStop=entries.find(([name])=>name==='Guild Reception');
  for(const venue of ['The Street','Mountford Hall','The Courtyard']){
    assert.ok(!entries.some(([name])=>name===venue));
    assert.ok(receptionStop[5].includes(venue));
  }
  for(const [name,x,z] of entries)
    if(/Guild|Sphinx|Union Brew/.test(name))assert.ok(!inside(footprint,x,z),name);
});
