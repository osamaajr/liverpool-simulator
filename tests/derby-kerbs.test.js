import assert from 'node:assert/strict';
import test from 'node:test';
import {inside} from '../src/geom.js';
import {streetName} from '../src/streets.js';
import {groveX} from '../src/landmarks/paddington-plan.js';
import {derby,derbyCars,northBays,signal,taxiBay,busBays} from '../src/landmarks/west-derby-plan.js';
import {cabinFootprints,streetTrees} from '../src/landmarks/royal-plan.js';

test('The A5048 changes name at Brownlow Hill and reaches Low Hill in the north',()=>{
  for(const z of [-99,-75,-37,3,15])for(const offset of [-5,5])
    assert.equal(streetName(groveX(z)+offset,z),'Minshull Street');
  assert.equal(streetName(groveX(60),60),'Grove Street');
  assert.equal(streetName(370,-123),'Low Hill');
});

test('Kerb parking clears the service entrance, crossing and both bus stops',()=>{
  const strip=(a,b,c,d)=>[derby(a,c),derby(b,c),derby(b,d),derby(a,d)];
  const permitted=[...northBays.map(([a,b])=>strip(a,b,-5.48,-3.32)),strip(signal+20.28,taxiBay[0],3.32,5.48)];
  for(const [x,z] of derbyCars)assert.ok(permitted.some(p=>inside([p],x,z)),[x,z].join(', '));
  const [a,b]=taxiBay;
  assert.ok(a>signal+20.28&&b<busBays.find(bay=>bay.side>0).a);
  for(const [x,z] of streetTrees){
    for(const {side,u} of busBays)assert.ok(Math.hypot(x-derby(u,side*8.27)[0],z-derby(u,side*8.27)[1])>3.1);
  }
  for(const cabin of cabinFootprints)for(let u=30;u<54;u+=.25)
    assert.ok(!inside([cabin],...derby(u,-9)));
});
