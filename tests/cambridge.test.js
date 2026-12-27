import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {inside,toPts} from '../src/geom.js';
import {openPassages,streetName} from '../src/streets.js';
import {line} from '../src/landmarks/exterior.js';
import {bedfordCars} from '../src/landmarks/rendall-plan.js';
import {back,musicWalk,uv} from '../src/landmarks/bedford-plan.js';
import {frame,ids,cambridgeLevel,cambridgeMap,cambridgeTrees,cambridgeCars,
  parkBays,parkCars,steps,entry,ramp,roads,additionalRoads,schoolId,collegeId,gordonId} from '../src/landmarks/cambridge-plan.js';

const data=openPassages(JSON.parse(readFileSync('data/liverpool.json','utf8')));
const get=id=>data.buildings.find(b=>b.id===id);
const footprints=id=>get(id).rings.map(toPts);
const contains=(id,u,d)=>inside(footprints(id),...frame.xy(u,d));

test('Cambridge Street uses metre coordinates, including the lane mouth and undercroft',()=>{
  assert.deepEqual(frame.xy(0,0),[6.8,438.5]);
  assert.ok(Math.abs(frame.len-Math.hypot(34.5,2.9))<1e-7);
  assert.equal(get(ids[0]).minHeight,2.48);
  assert.ok(contains(ids[0],12,-50));
  assert.ok(!contains(gordonId,58,entry));
  assert.ok(contains(gordonId,57,entry));
  assert.equal(streetName(...frame.xy(38,0)),'Cambridge Street');
  assert.equal(streetName(...frame.xy(23.65,17)),'Back Bedford Street');
  assert.equal(streetName(...frame.xy(11,-18)),'Cambridge Street Car Park');
  assert.ok(Math.abs(uv(frame,...back.xy(0,0))[0]-23.66)<.12);
  for(const [p] of cambridgeMap)assert.ok(p.length>=3&&p.flat().every(Number.isFinite));
});

test('College chords join once, with an open court, and the school leaves both kerbs clear',()=>{
  assert.ok(!contains(collegeId,-37,113)&&contains(collegeId,-25,115));
  assert.ok(!contains(collegeId,-11,86)&&contains(collegeId,-18,86));
  for(const id of [collegeId,schoolId,gordonId,...ids]){
    for(const ring of footprints(id))ring.forEach((a,i)=>{
      const e=line(a,ring[(i+1)%ring.length]);
      assert.ok(e.len>.012&&e.xy(.1,.12).every(Number.isFinite),id+' has a zero-length edge at '+a);
    });
  }
  for(let v=54;v<=90;v+=.25){
    assert.ok(!contains(schoolId,.95,v)&&contains(schoolId,2.14,v));
    assert.ok(![roads[0],additionalRoads[0]].some(r=>inside([r],.33,v)));
    assert.equal(streetName(...frame.xy(-3.85,v)),'Mulberry Street');
  }
});

test('Bay centres and corners clear neighbouring cars, garden paths, trunks and buildings',()=>{
  assert.equal(parkBays.filter(([x])=>x===7.52).length,16);
  assert.ok(parkBays.every(([x,z])=>x<10||Math.abs(z+27.3)>3.2));
  assert.ok(parkCars.length<parkBays.length);
  const rings=data.buildings.filter(b=>!b.minHeight).map(b=>b.rings.map(toPts));
  const cars=[...cambridgeCars,...bedfordCars];
  for(const [i,[x,z,yaw,k]] of cambridgeCars.entries()){
    assert.ok([x,z,yaw,k].every(Number.isFinite)&&k>=0&&k<=8);
    const l=k%3===0?1.95:2.215,c=Math.cos(yaw),s=Math.sin(yaw);
    for(const a of [-l,l])for(const b of [-.91,.91]){
      const X=x+a*c+b*s,Z=z-a*s+b*c;
      assert.ok(!rings.some(r=>inside(r,X,Z)),'car corner in wall '+i);
      for(const [j,[u,d,t,h]] of cars.entries()){
        if(i===j)continue;
        const [p,q]=uv({angle:t,xy:()=>[u,d]},X,Z);
        assert.ok(Math.abs(p)>(h%3===0?1.95:2.215)||Math.abs(q)>.91,'cars '+i+' and '+j);
      }
    }
    for(const [u,d] of cambridgeTrees)assert.ok(Math.hypot(x-u,z-d)>2.63);
  }
});

test('Each Oxford and Cambridge riser is 180 mm and the Gordon ramp ends before the Music walk',()=>{
  for(const [x,z,,landing,n,b] of steps){
    const start=z-landing-n*b;
    let prev=cambridgeLevel(...frame.xy(x,start-.19));
    for(let i=0;i<n;i++){
      const y=cambridgeLevel(...frame.xy(x,start+(i+.5)*b));
      assert.ok(Math.abs(y-prev-.18)<1e-7);
      prev=y;
    }
    assert.equal(cambridgeLevel(...frame.xy(x,z-.46)),prev);
  }
  assert.equal(steps[0][4],9);
  assert.equal(cambridgeLevel(...musicWalk[0]),undefined);
  for(let i=0;i<=10;i++){
    const y=cambridgeLevel(...frame.xy(59.35+ramp*.099*i,entry));
    assert.ok(Math.abs(y-(.182-.137*i*.099))<.00001);
  }
});
