import {strict as assert} from 'node:assert';
import test from 'node:test';
import * as T from 'three';
import {closest,Grid,inside} from '../src/geom.js';
import {exterior,line} from '../src/landmarks/exterior.js';
import {streetPoint} from '../src/landmarks/pleasant-road.js';
import {pleasantSite} from '../src/landmarks/pleasant-site.js';

test('Cathedral hoarding and yellow shelter leave the footway and approach clear',()=>{
  const buildings={grid:new Grid()};
  const mat={paint:new T.MeshLambertMaterial(),texture:()=>null,canvas:()=>({
    fillText(){},fillRect(){},save(){},translate(){},scale(){},beginPath(){},moveTo(){},lineTo(){},stroke(){},restore(){}
  })};
  const m=exterior(T,buildings,mat);
  pleasantSite(T,m,mat);
  assert.equal(buildings.interactions.filter(i=>i.kind==='bench').length,4);
  const open=p=>buildings.grid.at(...p).every(b=>!inside(b.rings,...p)&&b.rings.every(r=>
    r.every((v,i)=>closest(...p,...v,...r[(i+1)%r.length])[2]>=.35**2)));
  for(let d=195;d<258;d+=.1)assert.ok(open(streetPoint(d,5.36)),'Pavement at '+d);
  const drive=line([-51.7,257],[-69.5,246.2]);
  for(let u=3;u<=21;u+=.1)for(const z of [-1.6,1.6])assert.ok(open(drive.xy(u,z)));
  assert.ok(!open(streetPoint(235,7.21)),'Mesh site gate must be closed');
});
