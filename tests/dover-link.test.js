import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {openPassages,streetName} from '../src/streets.js';
import {inside,toPts} from '../src/geom.js';
import {annexExtent,junction,path,frontage} from '../src/landmarks/dover-link-plan.js';
import {brownlowCars,brownlowMap} from '../src/landmarks/brownlow-street-plan.js';
import {more} from '../src/map.js';

const campus=JSON.parse(readFileSync(new URL('../data/liverpool.json',import.meta.url)));
const buildings=openPassages(campus).buildings;
const ids=new Set(buildings.map(b=>b.id));

test('Dover Street shows the cleared compound while retaining Derby, Hartley and the annexe',()=>{
  for(const id of ['w264210356','w264210357','w264210372'])assert.ok(!ids.has(id),id);
  for(const id of ['w264210370','w264210371','w393253540','w310720831'])assert.ok(ids.has(id),id);
  for(const ring of [junction,path,annexExtent])assert.ok(brownlowMap.some(([r])=>r===ring));
  for(const point of [[-170,-84],[-167,-70],[-156,-52]])assert.ok(inside([annexExtent],...point));
});

test('Pembroke carriageway and the laboratory walk stay outside walls and parking',()=>{
  const walls=buildings.filter(b=>['w310720831','w264210370','w264210371','w393253540','w237524390'].includes(b.id))
    .map(b=>b.rings.map(toPts));
  for(const [area,coords] of [
    [junction,[[-198,-93],[-186.2,-94.3],[-180.1,-99.6],[-177.1,-132]]],
    [junction,[[-180.1,-99.6],[-178.7,-89.4],[-177,-76.5],[-171.85,-40.7],[-171.17,-34]]],
    [path,[[-176.8,-100.15],[-168.39,-98.61],[-161.57,-100.86],[-155.34,-100.14]]]
  ])for(let i=1;i<coords.length;i++){
    const [x,z]=coords[i-1],[X,Z]=coords[i],l=Math.hypot(X-x,Z-z);
    for(let u=0;u<=l;u+=.18)for(const side of [-.59,0,.59]){
      const a=x+((X-x)*u-(Z-z)*side)/l,b=z+((Z-z)*u+(X-x)*side)/l;
      assert.ok(inside([area],a,b),'outside route at '+[a,b]);
      assert.ok(!inside([annexExtent],a,b)&&!walls.some(w=>inside(w,a,b)),'wall at '+[a,b]);
      assert.ok(!brownlowCars.some(([c,d])=>Math.hypot(a-c,b-d)<2.48),'car at '+[a,b]);
    }
  }
  assert.equal(streetName(-190,-94),'Pembroke Street');
});

test('Dover Court map arrival is on Great Newton Street beside Block A',()=>{
  const [,x,z]=more.find(([key])=>key==='Dover Court');
  assert.equal(streetName(x,z),'Great Newton Street');
  const kerb=-207.7+(z+122.5)*9/81.9+3.5;
  assert.ok(z< -173&&z> -181&&x>kerb+.3&&x< -209);
  for(let a=x;a<=-209.3;a+=.05)assert.ok(!inside([frontage],a,z));
});
