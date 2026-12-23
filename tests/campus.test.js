import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';
import {inside, closest, Grid, toPts} from '../src/geom.js';
import {stops, more} from '../src/map.js';
import {openPassages} from '../src/streets.js';

// Use the same playable boundary as the simulator, including the mapped
// extensions at Paddington Village and both ends of Myrtle Street.
const data = openPassages(JSON.parse(readFileSync('data/liverpool.json', 'utf8')));

test('map destinations are unique, finite and inside the playable area', () => {
  const names = new Set();
  for (const [name, x, z, yaw, pitch] of [...stops, ...more]) {
    const key = name.trim().toLowerCase();
    assert.ok(key && !names.has(key), name);
    names.add(key);
    assert.ok([x, z, yaw, pitch].every(Number.isFinite), name);
    assert.ok(inside([data.edge], x, z), name);
  }
  assert.ok(names.has('the quadrangle'));
});

test('collision geometry keeps courtyards open and clamps to wall endpoints', () => {
  const walls = [toPts([0,0, 10,0, 10,10, 0,10]), toPts([3,3, 7,3, 7,7, 3,7])];
  assert.equal(inside(walls, 2, 5), true);
  assert.equal(inside(walls, 5, 5), false);
  assert.equal(inside(walls, -1, 5), false);
  assert.deepEqual(closest(12, 3, 0, 0, 10, 0), [10, 0, 13]);
  assert.deepEqual(closest(4, 3, 0, 0, 0, 0), [0, 0, 25]);
});

test('collision grid indexes both sides of the campus origin', () => {
  const grid = new Grid(16);
  grid.add('building', -17, -1, 1, 17);
  for (const [x,z] of [[-17,-1], [0,0], [1,17]]) {
    assert.deepEqual(grid.at(x,z), ['building']);
  }
  assert.deepEqual(grid.at(16,0), []);
});

test('local guide links and screenshots exist', () => {
  for (const file of ['README.md', 'CAMPUS-GUIDE.md', 'DESIGN.md']) {
    const links = readFileSync(file, 'utf8').matchAll(/\]\(([^)]+)\)/g);
    for (const [, href] of links) {
      if (/^(?:[a-z]+:|#)/i.test(href)) continue;
      assert.ok(existsSync(decodeURIComponent(href.split('#')[0])), file + ' → ' + href);
    }
  }
});
