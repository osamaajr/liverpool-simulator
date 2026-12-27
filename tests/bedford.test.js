import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {closest,inside,toPts} from '../src/geom.js';
import {lots} from '../src/parking-sites.js';
import {line} from '../src/landmarks/exterior.js';
import {greenTrees,greenPaving} from '../src/landmarks/rathbone-plan.js';
import {myrtleTrees} from '../src/landmarks/myrtle-plan.js';
import {bedfordLevel,ids} from '../src/landmarks/bedford-south.js';
import {rendall} from '../src/landmarks/rendall-plan.js';
import {back,backPaving,rearDoors,bend,side,lawns,park,uv,music,studios,frontPaths,greenLink,musicWalk,accessBays,eastBays,carPark,
  parkingHead,rathboneCars,rathboneLot,bedfordTrees,lamps,asphalt,backSetts} from '../src/landmarks/bedford-plan.js';

const trees=[...bedfordTrees,...greenTrees,...myrtleTrees];
test('The Bedford Street paving follows the full 2.4 m diagonal across the green',()=>{
  const data=JSON.parse(readFileSync('data/liverpool.json'));
  const link=data.paths.find(p=>p.p[0]===58.7&&p.p[1]===550.9);
  assert.deepEqual(greenLink.flat(),link.p);
  const ground=[...frontPaths,...greenPaving];
  for(const path of [greenLink,musicWalk,[studios.xy(-7.91,2.5),studios.xy(-7.91,5.28),greenLink[2]]]){
    for(let i=1;i<path.length;i++){
      const seg=line(path[i-1],path[i]);
      for(let u=0;u<=seg.len;u+=.1){
        const [x,z]=seg.xy(u,0);
        for(const d of [-.9,0,.9]){
          // At mitres the next leg supplies the outside edge.
          if(u<1.1||seg.len-u<1.1)continue;
          const p=seg.xy(u,d);
          assert.ok(ground.some(poly=>inside([poly],...p)),'gap at '+p);
        }
        for(const [X,Z] of trees)assert.ok(Math.hypot(x-X,z-Z)>1.67,'trunk near '+[x,z]);
      }
    }
  }
  for(const [x,z] of trees)assert.ok(![...frontPaths,...asphalt,backSetts].some(p=>inside([p],x,z)),'tree on paving '+[x,z]);
  for(const [x,z] of lamps)assert.ok(![...asphalt,backSetts].some(p=>inside([p],x,z)),'lamp in road '+[x,z]);
  assert.ok(inside([frontPaths.at(-2)],...rendall.xy(-18,49)));
});

test('The Mulberry lawn meets the whole curved pavement and the Music paths reach the rear walls',()=>{
  for(const p of side(bend,3.7).slice(1,-1))assert.ok(inside([lawns[0]],...p),'gap at bend '+p);
  const data=JSON.parse(readFileSync('data/liverpool.json'));
  const walls=data.buildings.filter(b=>ids.includes(b.id)).map(b=>toPts(b.rings[0]));
  for(const [u,v] of rearDoors){
    const p=back.xy(u,v);
    assert.ok(walls.some(r=>r.some((a,i)=>closest(...p,...a,...r[(i+1)%r.length])[2]<.16**2)),'door off wall '+p);
    assert.ok(backPaving.some(r=>inside([r],...back.xy(u,v+.2))),'unconnected Music door '+p);
  }
});

test('Mulberry Place uses both sides of the mapped park and leaves the barrier and transfer strips clear',()=>{
  const lot=lots.find(([id])=>id===rathboneLot)[1];
  for(const [x,z] of carPark)assert.ok(lot.some((X,i)=>!(i%2)&&Math.hypot(x-X,z-lot[i+1])<.06));
  assert.equal(accessBays.length,5);
  for(const v of accessBays.slice(1))assert.ok(Math.abs(v-accessBays[accessBays.indexOf(v)-1]-3.6)<.001);
  const occupied=new Set();
  for(const [x,z,a,i] of rathboneCars){
    const [u,v]=uv(park,x,z),west=u<5;
    assert.ok((west?accessBays:eastBays).some(c=>Math.abs(v-c)<.01));
    occupied.add(west);
    for(const dx of [-1,1])for(const dz of [-1,1]){
      const l=(i%3?2.215:1.95)*dx,d=.91*dz;
      const X=x+l*Math.cos(a)+d*Math.sin(a),Z=z-l*Math.sin(a)+d*Math.cos(a);
      assert.ok([carPark,parkingHead].some(p=>inside([p],X,Z)));
      const [U,V]=uv(park,X,Z);
      assert.ok((west?U>.08&&U<4.74:U>9.99&&U<14.61)&&Math.abs(V-v)<1.2&&V<19.2);
      assert.ok(!trees.some(([p,q])=>Math.hypot(p-X,q-Z)<1.05),'tree near bay '+[x,z]);
    }
  }
  assert.equal(occupied.size,2);
});

test('Music landings match four 18 cm rises at 86–87 and five at 82',()=>{
  for(const [f,u,start,count] of [[studios,7.91,.72,4],[studios,-7.91,.72,4],[music,-5.36,.87,5]]){
    for(let i=0;i<=count;i++){
      const h=bedfordLevel(...f.xy(u,start+(i-.5)*.35));
      assert.ok(Math.abs(h-(.047+.18*(count-i+(i?1:0))))<1e-6);
    }
    assert.equal(bedfordLevel(...f.xy(u,start+count*.35+.01)),.047);
    assert.equal(bedfordLevel(...f.xy(u,4.6)),undefined);
  }
});
