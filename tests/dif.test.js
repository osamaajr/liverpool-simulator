import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {inside,toPts} from '../src/geom.js';
import {front,portal,rear,landing,flights,going,steps,rise,ramp,planters,area,datum,terraceLevel} from '../src/landmarks/dif-plan.js';
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,JSON.stringify({a,b}));
const y=(u,v)=>terraceLevel(...rear.xy(u,v));

test('DIF doors line up with the mapped elevations and open onto clear paving',()=>{
  const campus=JSON.parse(readFileSync(new URL('../data/liverpool.json',import.meta.url)));
  const ring=toPts(campus.buildings.find(b=>b.id==='w1037383969').rings[0]);
  assert.deepEqual(front.xy(0,0),ring[0]);
  assert.deepEqual(front.xy(front.len,0),ring[5]);
  for(const i of [-2,0,2]){
    assert.ok(inside([ring],...rear.xy(i,-.01)));
    assert.ok(!inside([ring],...rear.xy(i,.01)));
    close(y(i,2),landing);
  }
});

test('Both flights meet the terrace at five even rises with a clear bottom landing',()=>{
  assert.equal(steps,5);
  close(landing-datum,.8);
  const beds=planters.map(area);
  for(const f of flights){
    for(let j=0;j<=steps;j++){
      const d=(j+.5)*going,w=f.width/2;
      const p=f.side?[f.x-d,f.z+w]:[f.x+w,f.z+d];
      assert.ok(!beds.some(bed=>inside([bed],...rear.xy(...p))));
      if(j<steps)close(y(...p),landing-j*rise);
      else close(y(...p),datum);
    }
  }
});

test('The ramp has continuous slopes, a level turn and an unobstructed exit',()=>{
  const {left,right,top,mid,end,turn}=ramp;
  const beds=planters.map(area);
  for(let i=0;i<=40;i++){
    const t=i/40,x=left+(right-left)*t;
    close(y(x,(mid+top)/2),landing-.4*t);
    close(y(x,(mid+end)/2),datum+.4*t);
    close(y(turn-.68,top+.05+(end-top-.1)*t),datum+.4);
    const p=rear.xy(2.16,end+1.95*t);
    assert.ok(!beds.some(bed=>inside([bed],...p)));
  }
  assert.equal(terraceLevel(0,0),undefined);
});
