import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {inside,toPts} from '../src/geom.js';
import {front,portal,rear,landing,flights,going,steps,rise,ramp,planters,area,datum,terraceLevel} from '../src/landmarks/dif-plan.js';
import {brodieEast,labParking,engineeringCars,workshopCourt} from '../src/landmarks/engineering-plan.js';
import {accessibleBays,bayPoint} from '../src/landmarks/waterhouse-plan.js';

const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,JSON.stringify({a,b}));
const y=(u,v)=>terraceLevel(...rear.xy(u,v));

test('DIF doors line up with the mapped elevations and open onto clear paving',()=>{
  const campus=JSON.parse(readFileSync(new URL('../data/liverpool.json',import.meta.url)));
  const ring=toPts(campus.buildings.find(b=>b.id==='w1037383969').rings[0]);
  assert.deepEqual(front.xy(0,0),ring[0]);
  assert.deepEqual(front.xy(front.len,0),ring[5]);
  // Follow the axis of the yellow box across the footway to the door.
  const [x,z]=front.xy(portal,0),[u,v]=bayPoint(-80.31,0);
  const [a,b]=bayPoint(-80.31,1);
  const lateral=Math.abs((x-u)*(b-v)-(z-v)*(a-u))/Math.hypot(a-u,b-v);
  assert.ok(lateral<.05);
  assert.ok(Math.hypot(x-u,z-v)>10&&Math.hypot(x-u,z-v)<10.7);
  assert.ok(accessibleBays.every(a=>Math.abs(a+80.31)>3.7));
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

test('The side apron meets the path gradually after five risers',()=>{
  const f=flights.find(f=>f.side);
  const apron=d=>y(f.x-steps*going-d,f.z+f.width/2);
  close(apron(.54),datum);
  close(apron(.81),datum/2);
  assert.ok(apron(1.07)<.001);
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

test('The marked transfer strips and workshop access stay clear of parked vehicles',()=>{
  function clear(x,z){
    for(const [a,b,angle,model] of engineeringCars){
      const u=(x-a)*Math.cos(angle)-(z-b)*Math.sin(angle);
      const v=(x-a)*Math.sin(angle)+(z-b)*Math.cos(angle);
      assert.ok(Math.abs(u)>(model%3?2.215:1.95)||Math.abs(v)>.91,'parked vehicle at '+[x,z]);
    }
  }
  for(const [row,start] of [[brodieEast,3.85],[labParking,8.78]]){
    for(let x=0;x<4.89;x+=.18)for(let z=.56;z<6;z+=.23)clear(...row.xy(start+x,z));
  }
  for(const p of [[-112,15],[-101,17],[-82,24],[-54,30],[-74,40]]){
    assert.ok(inside([workshopCourt],...p));
    clear(...p);
  }
});
