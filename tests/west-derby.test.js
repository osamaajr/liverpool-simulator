import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {line,exterior} from '../src/landmarks/exterior.js';
import {streetFurniture} from '../src/landmarks/lowhill-details.js';
import {Grid,inside,toPts} from '../src/geom.js';
import {openPassages} from '../src/streets.js';
import {derby,signal,split,derbyStops,busBays,derbyName} from '../src/landmarks/west-derby-plan.js';
import {road,end} from '../src/landmarks/pembroke-plan.js';
import {stops as clinical} from '../src/landmarks/clinical-plan.js';
import {stops as royal} from '../src/landmarks/royal-plan.js';
import {stops as lowHill,north,west,islands} from '../src/landmarks/lowhill-plan.js';

const data=openPassages(JSON.parse(readFileSync('data/liverpool.json','utf8')));
const playable=p=>inside([data.edge],...p);
const close=([x,z],[X,Z])=>assert.ok(Math.hypot(X-x,Z-z)<.001);

test('Pembroke Place pavements meet West Derby Street and both kerbs meet Low Hill',()=>{
  for(const d of [-9,-5.5,0,5.5,9])close(derby(0,d),road(end,d));
  close(derby(split,-5.5),north[0]);
  close(derby(split,5.5),west[0]);
  close(derby(signal),[195.78,-180.93]);
  assert.equal(derbyName(...derby(signal)),'West Derby Street · crossing');
  for(const {side,u,a,b} of busBays){
    assert.ok(u-3>a&&u+3<b);
    assert.ok(playable(derby(u,side*7.84)));
  }
});

test('the Low Hill railing and its collision footprint stay on the West Derby refuge',()=>{
  const grid=new Grid(),paint=new T.MeshLambertMaterial();
  const model=exterior(T,{grid},{paint});
  streetFurniture(T,model,{shrub:paint},{paint,tiles:{}});
  const island=islands[0];
  const kerb=line(island[7],island[6]);
  const midpoint=kerb.xy(8,-.35);
  const rail=grid.at(...midpoint).find(body=>inside(body.rings,...midpoint));
  assert.ok(rail,'refuge railing is present');
  for(const point of rail.rings[0])assert.ok(inside([island],...point));
  // Check for a second, invisible obstacle at the old location as well.
  for(let u=4;u<=12;u+=.25){
    for(const offset of [.35,.7,1,1.25]){
      const [x,z]=kerb.xy(u,offset);
      assert.ok(grid.at(x,z).every(body=>!inside(body.rings,x,z)));
    }
  }
});

test('The hospital boundary keeps the road, both pavements and map arrivals accessible',()=>{
  for(const [name,x,z] of [...derbyStops,...royal,...clinical,...lowHill]){
    assert.ok(playable([x,z]),name);
    assert.ok(!inside([data.northMask],x,z),name);
  }
  for(let u=0;u<=split;u++)for(const d of [-9,0,9]){
    assert.ok(playable(derby(u,d)));
  }
  for(const p of [[164,-343],[300,-310],[387,-340],[554,-192]]){
    assert.ok(!playable(p));
    assert.ok(inside([data.northMask],...p));
  }
});

test('The northern skyline uses scenery beyond the playable area',()=>{
  const blocks=data.buildings.filter(b=>b.silhouette);
  assert.ok(blocks.length>=51);
  for(const b of blocks){
    assert.ok(b.backdrop,b.id);
    const pts=toPts(b.rings[0]);
    const centre=[0,1].map(i=>pts.reduce((sum,p)=>sum+p[i],0)/pts.length);
    assert.ok(!playable(centre),b.id);
  }
});
