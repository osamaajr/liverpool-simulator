import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {Grid,closest,inside} from '../src/geom.js';
import {exterior,line} from '../src/landmarks/exterior.js';
import {hillEnd,crownPoint,kerb} from '../src/landmarks/crown-plan.js';
import {hillStop,crownTurn} from '../src/landmarks/crown-turn.js';

const grove=line([267.2,29.8],[355.6,26.5]);

test('The Crown Street stop lies behind the north kerb of Brownlow Hill',()=>{
  const [x,z]=grove.xy(hillStop.station,hillStop.offset);
  assert.ok(Math.hypot(312.08-x,22.48-z)<.1);
  assert.ok(hillStop.offset+.9< -4.18);
});

test('Crown Street refuge and cycle stands leave both footways and the crossing open',()=>{
  const buildings={grid:new Grid()};
  const paint=new T.MeshBasicMaterial();
  // The test needs positions and colliders only, not a browser canvas.
  const mats={paint,canvas:()=>new Proxy({measureText:()=>({width:128})},
    {get:(g,key)=>g[key]??(()=>{})}),texture:()=>null};
  const m=exterior(T,buildings,mats);
  m.orient(grove);
  crownTurn(T,m,mats,()=>{});
  m.finish('Crown Street');
  for(const mesh of m.root.children)assert.ok(mesh.geometry.attributes.position.array.every(Number.isFinite));
  function distance(x,z){
    let d=Infinity;
    for(const b of buildings.grid.at(x,z)){
      if(inside(b.rings,x,z))return 0;
      for(const r of b.rings)r.forEach((a,i)=>{
        d=Math.min(d,Math.sqrt(closest(x,z,...a,...r[(i+1)%r.length])[2]));
      });
    }
    return d;
  }
  for(let s=90;s<hillEnd;s+=.06){
    for(const side of [-1,1])assert.ok(distance(...kerb(s,side,1.36))>.35,'footway at '+s);
    assert.ok(distance(...crownPoint(s))>.35,'centre at '+s);
  }
  for(let d=-6;d<=6;d+=.06)assert.ok(distance(...crownPoint(hillEnd,d))>.35);
  const f=line(crownPoint(hillEnd),crownPoint(hillEnd+1));
  for(const dir of [-1,1])assert.equal(distance(...f.xy(dir*1.68,-.545)),0);
});
