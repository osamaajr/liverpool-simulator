import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {inside,toPts} from '../src/geom.js';
import {exterior} from '../src/landmarks/exterior.js';
import {bridgeInset} from '../src/landmarks/victoria.js';
import {victoriaGround,victoriaPiers} from '../src/landmarks/gallery.js';
import {mechanical,activeLab} from '../src/landmarks/active-lab.js';
import {engineeringRoofs} from '../src/landmarks/engineering-roofs.js';
import {parkingAreas} from '../src/parking.js';
import {hillFront,labPlan,walkerPlan,toStreet,tower,boards,boardHeight,cases,westBays,
  westCars,westGround,hillPosition,loadingBay,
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

test('The west court rows stay within the wall and leave the entrance and shutter clear',()=>{
  assert.deepEqual(westBays.map(b=>b.cars.length),[9,7,5,5]);
  assert.equal(westCars.length,21);
  for(const [x,z,a,i] of westCars){
    const half=i%3===0?1.95:2.215;
    for(const u of [-half,half])for(const v of [-.91,.91]){
      const X=x+u*Math.cos(a)+v*Math.sin(a),Z=z+v*Math.cos(a)-u*Math.sin(a);
      assert.ok(inside([westGround],X,Z),'car beyond wall '+[X,Z]);
      assert.ok(!(X> -8&&X< -3&&Z< -11),'gate aisle');
      assert.ok(!(X> -12.9&&Z> -10.47-.023*(X+12.89)&&Z< -7.36-.023*(X+12.89)),'hatching');
      assert.ok(!(X> -7.68&&Z> -7.51),'lightwell');
    }
    const [u,v]=hillPosition(...hillFront.xy(x,z));
    assert.ok(Math.hypot(u-x,v-z)<1e-6);
  }
  const plans=parkingAreas.filter(area=>inside(area.rings.map(toPts),...hillFront.xy(-16,-15)));
  assert.equal(plans.length,1);
  assert.deepEqual(plans[0].rings[0],toStreet(westGround));
});

test('The two types of façade glass are paired and the roof covering stops at the plant well',()=>{
  const mat=Object.fromEntries(['paint','frit','mirror','glazing','gravel','slates','walkerBrick'].map(k=>[k,new T.MeshBasicMaterial()]));
  const m=exterior(T,{grid:{add(){}}},mat);
  activeLab(m,mat);
  m.finish('glass');
  const meshFor=material=>m.root.children.find(o=>o.material===material);
  const panel=new T.BoxGeometry();
  for(const material of [mat.frit,mat.mirror]){
    const geo=meshFor(material).geometry;
    assert.equal(geo.index.count/panel.index.count,413);
  }
  engineeringRoofs(T,m,mat);
  const down=new T.Vector3(0,-1,0);
  const cover=(x,z)=>new T.Raycaster(new T.Vector3(x,35,z),down).intersectObject(meshFor(mat.gravel));
  for(const [x,z] of [[4,-22],[21,-1],[26,-2],[41,-16],[45,-2],[52,-22],[58,-22],[62,-1],[75,-9],[109,-2]]){
    assert.ok(cover(x,z).length,'missing roof surface at '+[x,z]);
  }
  assert.equal(cover(43,-10).length,0);
});

test('Walker has one uninterrupted slate pitch above the Quadrangle and a higher ridge behind it',()=>{
  const mat=Object.fromEntries(['paint','glazing','gravel','slates','walkerBrick'].map(k=>[k,new T.MeshBasicMaterial()]));
  const m=exterior(T,null,mat);
  engineeringRoofs(T,m,mat);
  const slates=m.root.children.find(mesh=>mesh.material===mat.slates);
  const down=new T.Vector3(0,-1,0);
  function roof(x,z){
    const hit=new T.Raycaster(new T.Vector3(x,30,z),down).intersectObject(slates)[0];
    assert.ok(hit,'missing slate at '+[x,z]);
    return hit.point.y;
  }
  // Follow the east slope past the lantern and cross roof into the large gable.
  for(const x of [134.55,133.4,131.85]){
    const start=roof(x,-12);
    for(let z=-12.5;z>=-30.5;z-=.5)assert.ok(Math.abs(roof(x,z)-start)<.01,'broken pitch at '+[x,z]);
  }
  assert.ok(roof(134.55,-22.5)<14);
  assert.ok(roof(125,-22.25)>20);
  for(let x=118.8;x<131.3;x+=.25)assert.ok(roof(x,-22.25)>16);
});

test('The loading recess fits between the crypt stop and the end of the taper',()=>{
  const [a,b]=loadingBay;
  assert.ok(a>busStops[1].to&&b<busStops[0].from);
  for(let u=a;u<=b;u+=.25)assert.ok(kerbAt(u,-1)-2.19-kerbAt(u,1)>6.5);
});
