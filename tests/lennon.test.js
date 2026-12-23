import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {inside,toPts} from '../src/geom.js';
import {lennon,lennonLevel,deck,turn,ground,apron,flights,tread,saplings,path,crossingPoints,world} from '../src/landmarks/lennon-plan.js';

const sample=(x,z)=>lennonLevel(...lennon.xy(x,z));
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,a+' differs from '+b);

test('Lennon Centre landings and all four flights agree with the walkable surface',()=>{
  assert.deepEqual(flights.map(f=>f.n),[11,13,12,5]);
  for(const f of flights){
    const step=v=>f.yaw?sample(f.x-v,f.z+1):sample(f.x+.76,f.z+v);
    close(step(-.01),f.low);
    for(let i=0;i<f.n;i++){
      const h=f.low+(i+1)*(f.high-f.low)/f.n;
      close(step(i*tread+.004),h);
      close(step((i+1)*tread-.004),h);
    }
    close(step(f.n*tread+.01),f.high);
  }
  close(sample(28.42,-8.73),apron);
  close(sample(28,-.43),deck);
  close(sample(26.47,18.8),deck);
  close(sample(28.07,18.8),deck);
  close(sample(29.63,18.8),ground);
  close(sample(-.52,22.05),deck);
});

test('The two ramp runs rise continuously, with a flat turning space',()=>{
  let last=ground;
  const points=[[39,-9.15],[3.49,-9.15],[3.49,-3.75],[25.31,-3.75],[25.31,-.4]];
  for(let i=1;i<points.length;i++){
    const [x,z]=points[i-1],[X,Z]=points[i];
    const n=Math.ceil(Math.hypot(X-x,Z-z)*25);
    for(let j=0;j<=n;j++){
      const h=sample(x+(X-x)*j/n,z+(Z-z)*j/n);
      assert.ok(h>=last-1e-6&&h-last<.0021);
      if(i===2)close(h,turn);
      last=h;
    }
  }
  close(last,deck);
  assert.equal(lennonLevel(275,453.9),0);
  assert.equal(lennonLevel(0,0),0);
});

test('Grove Street planting clears the linear park, buildings and crossing centre lines',()=>{
  const data=JSON.parse(readFileSync('data/liverpool.json','utf8'));
  const obstacles=data.buildings.map(b=>b.rings.map(toPts));
  assert.equal(crossingPoints.length,4);
  for(const p of world(crossingPoints))assert.ok(inside([data.edge],...p));
  for(const [x,z] of saplings){
    assert.ok(!inside([path(-7,65,2.11)],x,z));
    const p=lennon.xy(x,z);
    assert.ok(!obstacles.some(rings=>inside(rings,...p)));
    for(const [u,v] of crossingPoints)assert.ok(Math.hypot(x-u,z-v)>4);
  }
});
