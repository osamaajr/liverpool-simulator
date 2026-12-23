import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {court,polar,seatArcs,treeRing,columns} from '../src/quad-plan.js';
import {quadLawn} from '../src/quad-lawn.js';
import {quadSeats} from '../src/landmarks/quad-seats.js';
import {exterior,line} from '../src/landmarks/exterior.js';
import {portal,bays} from '../src/landmarks/harrison-entrance.js';
import {engineeringGround} from '../src/landmarks/quad.js';
import {Grid,inside,toPts} from '../src/geom.js';

const {cx,cz,disk,level,east,west,halfPath,inner,outer}=court;
const paint=new T.MeshLambertMaterial();

test('Harrison Hughes has a recessed entrance in the left bay and two closed window bays',()=>{
  const wall=line([-16.2,22.4],[-20.5,-5.7]);
  const closed=(x,z)=>inside([toPts(engineeringGround)],...wall.xy(x,z));
  assert.deepEqual([portal.clear,portal.inner,portal.reader],[1.53,1.54,1.2]);
  assert.equal(bays[0],portal.x);
  for(const dx of [0,-portal.clear/2,portal.clear/2]){
    assert.ok(!closed(portal.x+dx,-portal.recess+.01));
    assert.ok(closed(portal.x+dx,-portal.recess-.01));
  }
  for(const x of bays.slice(1))assert.ok(closed(x,-.02));
});

test('both paths cross the tree ring without clipping either end of a row',()=>{
  assert.equal(treeRing.length,27);
  for(const {angle,point:[x,z]} of treeRing){
    const r=Math.hypot(x-cx,z-cz);
    assert.ok(r>inner&&r<outer);
    for(const a of [east,west])if(Math.cos(a-angle)>0)
      assert.ok(Math.abs(Math.sin(a-angle))*r>halfPath+.7);
  }
});

test('the two approaches rise smoothly and the north and south steps match the lawn',()=>{
  const data=JSON.parse(readFileSync(new URL('../data/liverpool.json',import.meta.url),'utf8'));
  const plaza=data.areas.find(a=>a.k==='paving'&&a.rings.length===3&&inside([toPts(a.rings[0])],cx,cz));
  const group=new T.Group();
  const height=quadLawn(group,plaza.rings.slice(1),cx,cz,paint,paint,paint,paint);
  for(const a of [east,west])for(const offset of [0,halfPath-.04,.04-halfPath]){
    let previous=level;
    for(let i=0;i<=1400;i++){
      const [x,z]=polar(a,i*.02);
      const h=height(x-offset*Math.sin(a),z+offset*Math.cos(a));
      assert.ok(h<=previous+1e-7&&h>=previous-.01,`${x},${z} at ${h} after ${previous}`);
      previous=h;
    }
    assert.equal(previous,0);
  }
  for(const a of [-Math.PI/2,Math.PI/2]){
    const levels=new Set();
    for(let i=0;i<=1400;i++)levels.add(Math.round(100*height(...polar(a,i*.02))));
    assert.deepEqual([...levels],[36,24,12,0]);
  }
  for(const mesh of group.children)for(const attribute of Object.values(mesh.geometry.attributes))
    assert.ok(attribute.array.every(Number.isFinite));
});

test('three curved seating groups face an open centre with clear standing positions',()=>{
  const buildings={grid:new Grid()},model=exterior(T,buildings,{paint});
  quadSeats(model);
  model.finish('Quadrangle seats');
  const blocked=(x,z)=>buildings.grid.at(x,z).some(o=>inside(o.rings,x,z));
  assert.equal(seatArcs.length,3);
  assert.equal(columns.length,3);
  for(const [x,z] of columns)assert.ok(Math.hypot(x,z)>disk&&blocked(cx+x,cz+z));
  assert.ok(!blocked(cx,cz));
  assert.equal(buildings.interactions.length,18);
  for(const {point:{x,y,z},yaw,kind} of buildings.interactions){
    assert.equal(kind,'bench');
    assert.ok(Math.abs(y-.86)<1e-6&&blocked(x,z));
    assert.ok(buildings.grid.at(x,z).some(o=>o.top===y&&inside(o.rings,x,z)));
    const r=Math.hypot(x-cx,z-cz);
    assert.ok(Math.hypot(x-r*Math.sin(yaw)-cx,z-r*Math.cos(yaw)-cz)<1e-6);
    assert.ok(!blocked(x-.95*Math.sin(yaw),z-.95*Math.cos(yaw)));
  }
});
