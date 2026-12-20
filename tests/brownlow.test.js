import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {inside,toPts} from '../src/geom.js';
import {exterior} from '../src/landmarks/exterior.js';
import {bridgeInset} from '../src/landmarks/victoria.js';
import {victoriaGround,victoriaPiers} from '../src/landmarks/gallery.js';
import {mechanical,activeLab} from '../src/landmarks/active-lab.js';
import {hillFront,labPlan,walkerPlan,toStreet,tower,boards,boardHeight,cases,
  sections,busStops,linkStart,shelterWidth,kerbAt,lampSites} from '../src/landmarks/brownlow-plan.js';

const [X,Z]=hillFront.xy(0,0),c=Math.cos(hillFront.angle),s=Math.sin(hillFront.angle);
const local=(x,z)=>[(x-X)*c-(z-Z)*s,(x-X)*s+(z-Z)*c];

test('Walker, Victoria and the laboratory share one metric building line and a recessed bridge',()=>{
  const walls=[toStreet(walkerPlan),toStreet(labPlan),victoriaGround,...victoriaPiers].map(toPts);
  for(const x of [9,46,67,106,112,122,134.8,145,154]){
    const at=d=>walls.some(r=>inside([r],...hillFront.xy(x,d)));
    assert.ok(!at(.04)&&at(-.04),'frontage at '+x);
    assert.ok(kerbAt(x,1)>4.5);
  }
  for(const pier of walls.slice(-2)){
    const offsets=pier.map(p=>local(...p)[1]);
    assert.ok(Math.abs(Math.max(...offsets)+bridgeInset)<1e-6);
    assert.ok(Math.abs(Math.min(...offsets)+11.45)<1e-6);
  }
  for(let x=137.3;x<=141.8;x+=.3)for(let d=-13;d<4;d+=.5)
    assert.ok(!walls.some(r=>inside([r],...hillFront.xy(x,d))));
});

test('The suspended lab projects over the pavement and its lower walls stop before the street',()=>{
  const paint=new T.MeshBasicMaterial(),mat={paint,brick:paint,glazing:paint,decals:paint,
    ceramic:paint,art:{boards:[],cases:[]},soft:paint};
  const m=exterior(T,{grid:{add(){}}},mat);
  mechanical(T,m,mat);
  m.finish('workshops');
  activeLab(m,mat);
  m.finish('lab');
  const [base,lab]=m.root.children.map(mesh=>new T.Box3().setFromObject(mesh));
  assert.ok(base.max.z<1.5 && base.max.y<tower.bottom+.5);
  assert.ok(lab.max.z>2 && lab.max.z<2.25);
  assert.ok(Math.abs(lab.max.x-lab.min.x-32.92)<.15);
  assert.ok(Math.abs(lab.max.z-lab.min.z-26.9)<.15);
  assert.equal(boards.length,5);
  assert.equal(cases.length,5);
  for(const [a,b] of boards){
    assert.ok(Math.abs((b-a)/boardHeight-3)<.05);
    assert.ok(cases.every(x=>x+.64<a||x-.64>b));
  }
});

test('Brownlow Hill shelters sit inside their own bays, clear of traffic and the through path',()=>{
  for(const [i,[x,n,s]] of sections.entries()){
    assert.ok(!i||x>sections[i-1][0]);
    assert.ok(s-n>8.2&&s-n<10.3);
  }
  const [north,south]=busStops;
  assert.ok(north.x-shelterWidth/2<linkStart&&north.x+shelterWidth/2>linkStart);
  assert.ok(north.z-.68>2.1&&south.x>39&&south.x<41);
  for(const {x,z,from,to,side} of busStops){
    assert.ok(from<x-shelterWidth/2 && x+shelterWidth/2<to);
    assert.equal(kerbAt(from,side),kerbAt(to,side));
    assert.ok((kerbAt(x,side)-z)*side>.92);
  }
  for(const [x,z,side] of lampSites)assert.ok((kerbAt(x,side)-z)*side>.22);
});
