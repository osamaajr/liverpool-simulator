import test from 'node:test';
import assert from 'node:assert/strict';
import {stops,more} from '../src/map.js';
import {directory,resultLimit,searchCampus} from '../src/map-directory.js';

const names=q=>searchCampus(q).map(row=>row.name);

test('every public result resolves to one existing arrival and is searchable by its displayed name',()=>{
  const arrivals=new Set([...stops,...more].map(row=>row[0]));
  const used=new Set();
  for(const entry of directory){
    assert.ok(arrivals.has(entry.stop),entry.stop);
    assert.ok(!used.has(entry.stop),entry.stop);
    used.add(entry.stop);
    assert.deepEqual(names(entry.name),[entry.name]);
  }
  assert.equal(names('  ').length,16);
});

test('building and department names omit nearby features and individual entrances',()=>{
  for(const [q,place] of [
    ['502','502 Teaching Hub'],['Teaching hub 502','502 Teaching Hub'],
    ['Architecture','School of Architecture'],['LSA','School of Architecture'],
    ['Crown Place','Crown Place'],['guild','Guild of Students'],['waterhouse','Waterhouse Buildings'],
    ['  S.J.L.  ','Sydney Jones Library'],['Sidney Jones','Sydney Jones Library'],
    ['HCL','Harold Cohen Library'],['Dept of Physics','Oliver Lodge Building'],
    ['Department of Chemistry','Robert Robinson & Donnan Laboratories'],
    ['computer science','Ashton Building'],['Maths','Mathematics & Oceanography'],
    ['ULMS','Management School'],['table tennis','Table tennis'],['ping-pong','Table tennis'],
    ['basketball','Basketball'],['calisthenics','Outdoor gym'],['padel','Padel courts']
  ])assert.deepEqual(names(q),[place],q);
  for(const q of ['car park','steps','service yard','crossing','entrance','ramp','garden','rear','Library Plaza','...'])
    assert.deepEqual(names(q),[],q);
});

test('broad searches show only a few main destinations, with both matching libraries',()=>{
  assert.deepEqual(names('library'),['Harold Cohen Library','Sydney Jones Library']);
  assert.deepEqual(names('teaching hub'),['502 Teaching Hub','Central Teaching Hub','South Campus Teaching Hub']);
  assert.ok(names('school').length===resultLimit&&resultLimit<=5);
  assert.deepEqual(names('architecture'),names('architec'));
  assert.ok(names('halls').includes('Vine Court'));
});
