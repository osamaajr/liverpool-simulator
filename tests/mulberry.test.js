import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {Grid,inside,toPts} from '../src/geom.js';
import {exterior} from '../src/landmarks/exterior.js';
import {courtGarden} from '../src/landmarks/mulberry-garden.js';
import {openPassages,streetName} from '../src/streets.js';
import {sportsTrees} from '../src/landmarks/sports-ground.js';
import {streetPoint} from '../src/landmarks/pleasant-road.js';
import {lotCars,laneCars,aisle,mulberryTrees,mulberryStops,garden,hallHeight,flowerbed,
  oxfordFront,kerbTrees,frontBeds,lawnStop,shelters} from '../src/landmarks/mulberry-plan.js';

const plan=openPassages(JSON.parse(readFileSync('data/liverpool.json')));
const cars=[...lotCars.get(42729334),...lotCars.get(24729848),...laneCars];
function extent([x,z,a,i],u,v){
  const c=Math.cos(a),s=Math.sin(a);
  return Math.abs((u-x)*c-(v-z)*s)<(i%3===0?1.94:2.21)+.08&&Math.abs((u-x)*s+(v-z)*c)<1.01;
}

test('The garden, service lane and car parks share unblocked destinations',()=>{
  const buildings=plan.buildings.map(b=>b.rings.map(toPts));
  for(const [title,x,z] of mulberryStops){
    assert.ok(inside([plan.edge],x,z),title);
    assert.ok(!buildings.some(r=>inside(r,x,z)),title);
    assert.ok(!cars.some(c=>extent(c,x,z)),title);
  }
  const [,x,z]=mulberryStops.find(([title])=>title.endsWith('Garden'));
  assert.ok(inside([garden],x,z));
  assert.equal(streetName(x,z),'Mulberry Court');
  for(const id of ['w1509755885','w1509755886']){
    assert.equal(plan.buildings.find(b=>b.id===id).h,hallHeight);
  }
});
test('Both ends of each Mulberry site office have a single exposed wall',()=>{
  const mat={paint:new T.MeshBasicMaterial(),art:{text:()=>null}};
  const m=exterior(T,{grid:new Grid(),interactions:[],bikes:[]},mat);
  courtGarden(T,m,mat,()=>{});
  // Look back along the lane from inside the site fence, clear of the frame.
  for(const end of [-1,1])for(const y of [1.5,4.3])for(const u of [-.9,.35,.9]){
    const [x,z]=aisle.xy(-11.39+u,30.891+4*end);
    const [cx,cz]=aisle.xy(-11.39+u,30.891);
    const ray=new T.Raycaster(new T.Vector3(x,y,z),new T.Vector3(cx-x,0,cz-z).normalize(),0,1.2);
    assert.equal(ray.intersectObjects(m.root.children,false).length,1,`end ${end}, height ${y}, offset ${u}`);
  }
});
test('The west and east rows leave the junction and the zebra clear',()=>{
  for(const [x,z] of [...mulberryTrees,...toPts(sportsTrees)]){
    assert.ok(!cars.some(c=>extent(c,x,z)),`Tree in a vehicle at ${x},${z}`);
  }
  for(let i=-32;i<48;i+=.25)for(const z of [-1.45,0,1.45])
    assert.ok(!cars.some(c=>extent(c,...aisle.xy(i,z))));
  for(let i=0;i<106;i+=.25)for(const x of [-2,0,2])
    assert.ok(!cars.some(c=>extent(c,...aisle.xy(x,i))));
  for(let i=-8;i<4;i+=.15)assert.ok(!cars.some(c=>extent(c,...aisle.xy(i,53))));
});
test('No two parked bodies overlap in the opposing or angled rows',()=>{
  for(const [j,[x,z,a,i]] of cars.entries()){
    const c=Math.cos(a),s=Math.sin(a);
    for(const u of [-1,0,1])for(const v of [-.9,.9]){
      const k=u*(i%3===0?1.94:2.21);
      const others=cars.filter((p,index)=>index!==j&&extent(p,x+k*c+v*s,z-k*s+v*c));
      assert.equal(others.length,0,`Vehicle ${j} overlaps ${JSON.stringify(others)}`);
    }
  }
});

test('The two entrance courts and the Student Homes arcade have distinct arrivals',()=>{
  for(const [title,label] of [
    ['128 Mount Pleasant','128 Mount Pleasant'],
    ['126 Mount Pleasant · Entrance','126 Mount Pleasant'],
    ['Liverpool Student Homes','Liverpool Student Homes'],
    ['Mulberry Court · Oxford Street stop','Mulberry Court · Oxford Street']
  ]){
    const [,x,z]=mulberryStops.find(([name])=>name===title);
    assert.equal(streetName(x,z),label);
    assert.equal(inside([flowerbed],x,z),false);
    for(const [a,b] of mulberryTrees)assert.ok(Math.hypot(a-x,b-z)>1,title);
  }
});
test('The shelters face the footway and the square tree pits fit between Oxford Street planters',()=>{
  const [lawn,arcade]=shelters;
  const [x,z]=streetPoint(lawnStop,-4.125);
  const [u,v]=lawn.xy(0,.59);
  assert.ok(Math.abs(Math.hypot(u-x,v-z)-.335)<.01);
  for(const tree of kerbTrees){
    for(const [centre,width] of frontBeds)
      assert.ok(Math.abs(tree-centre)>width/2+.51,'tree pit at '+tree);
  }
  const [a,b]=arcade.xy(0,-.34);
  const [c,d]=oxfordFront.xy(13.75,5.19);
  assert.ok(Math.hypot(a-c,b-d)>2.7);
});
