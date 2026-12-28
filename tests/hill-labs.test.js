import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from 'three';
import {Grid,inside,toPts} from '../src/geom.js';
import {exterior} from '../src/landmarks/exterior.js';
import {hillEast,hillStop,hillStopMap,hillFurniture} from '../src/landmarks/hill-stop.js';
import {magneticPlan} from '../src/landmarks/magnetic-centre.js';
import {nmrId,northLawn,shortcut} from '../src/landmarks/paddington-plan.js';
import {itFront,itWalk,delivery,courtCars} from '../src/landmarks/life-plan.js';
import {openPassages,streetName} from '../src/streets.js';

const source=JSON.parse(readFileSync('data/liverpool.json','utf8'));
const ring=toPts(source.buildings.find(b=>b.id===nmrId).rings[0]);
test('the two NMR roof falls share a ridge and separate the walkable heights',()=>{
  const {upper,lower,level}=magneticPlan(ring);
  assert.ok(inside([upper],330,-25));
  assert.ok(inside([lower],330,-8));
  for(const p of [ring[6],ring[0]]){
    assert.ok(Math.abs(level(...p,true)-8.04)<.001);
    assert.ok(Math.abs(level(...p,false)-4.89)<.001);
  }
  const volumes=openPassages(source).buildings.filter(b=>b.id===nmrId);
  assert.equal(volumes.length,2);
  for(const [i,r] of [upper,lower].entries()){
    assert.deepEqual(volumes[i].rings[0],r.flat());
    for(const p of r)assert.ok(level(...p,!i)>=volumes[i].h);
  }
  assert.equal(streetName(313,-7),'NMR Centre for Structural Biology');
});
test('Computing Services has a paved centre approach and the hatched delivery space is empty',()=>{
  for(const d of [.2,1,2,3,4])assert.ok(inside([itWalk],...itFront.xy(itFront.len*.5,d)));
  for(const [x,z] of courtCars)assert.ok(!inside([delivery],x,z));
  assert.ok(!inside([northLawn],285,-2));
  assert.ok(inside([northLawn],296,8));
  assert.ok(inside([northLawn],312,8));
  assert.ok(inside([shortcut],337,1));
});

test('the Crown Street shelter has seats behind the kerb and a clear footway to the crossing',()=>{
  const buildings={grid:new Grid()};
  const mats={paint:new T.MeshBasicMaterial(),panes:new T.MeshBasicMaterial(),texture:()=>null,
    canvas:()=>new Proxy({createImageData:(w,h)=>({data:new Uint8ClampedArray(4*w*h)})},
      {get:(g,key)=>g[key]??(()=>{})})};
  const m=exterior(T,buildings,mats);
  m.orient(hillEast);
  hillFurniture(T,m,mats);
  m.finish('Crown Street stop');
  for(const mesh of m.root.children)assert.ok(mesh.geometry.attributes.position.array.every(Number.isFinite));
  assert.equal(buildings.interactions.length,3);
  for(const {point,kind} of buildings.interactions){
    assert.equal(kind,'bench');
    assert.ok(inside([hillStopMap.at(-1)[0]],point.x,point.z));
  }
  for(let u=hillStop.station-6;u<hillStop.station+6;u+=.1){
    const [x,z]=hillEast.xy(u,-4.79);
    assert.ok(!buildings.grid.at(x,z).some(b=>inside(b.rings,x,z)));
  }
});
