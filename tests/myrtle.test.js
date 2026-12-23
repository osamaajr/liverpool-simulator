import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {inside,toPts} from '../src/geom.js';
import {openPassages,streetName} from '../src/streets.js';
import {eastIds,myrtleTrees,section,roads,bayRows} from '../src/landmarks/myrtle-plan.js';
import {ids as parade} from '../src/landmarks/myrtle-parade.js';
import {ids as west} from '../src/landmarks/myrtle-west.js';

const data=openPassages(JSON.parse(readFileSync('data/liverpool.json','utf8')));
test('Myrtle Street and the Crown Street path stay within the walkable boundary',()=>{
  for(const r of roads)for(let x=Math.max(-223.6,r[0][0]);x<r.at(-1)[0];x+=.5){
    const [,z,n,s]=section(x,r);
    for(const d of [-n-.83,0,s+.83])assert.ok(inside([data.edge],x,z+d),x+' / '+(z+d));
  }
  assert.equal(streetName(-192,556),'Myrtle Street');
  assert.equal(streetName(115.8,641.25),'Myrtle Parade');
  assert.equal(streetName(280.88,628.7),'Myrtle Street');
  assert.equal(streetName(551,650),'Myrtle Street');
  assert.equal(streetName(607.8,658),'Crown Street');
  assert.equal(bayRows.reduce((n,[,bays])=>n+bays,0),16);
});

test('Myrtle frontages retain one collision footprint each and clear tree trunks',()=>{
  const ids=[...parade,...west,...eastIds,'w193370512','w193370513'];
  assert.equal(new Set(ids).size,ids.length);
  for(const id of ids){
    const matches=data.buildings.filter(b=>b.id===id);
    assert.equal(matches.length,1,id);
    const rings=matches[0].rings.map(toPts);
    for(const [x,z] of myrtleTrees)assert.ok(!inside(rings,x,z),id+' '+x+' / '+z);
  }
});
