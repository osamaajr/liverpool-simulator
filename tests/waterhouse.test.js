import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {inside,toPts} from '../src/geom.js';
import {along} from '../src/landmarks/dover-plan.js';
import {courtTrees,streetLots,doverFleet,eastCourt,westCourt,plantDrive,bayPoint,difBays} from '../src/landmarks/waterhouse-plan.js';

const campus=JSON.parse(readFileSync(new URL('../data/liverpool.json',import.meta.url)));
const walls=campus.buildings.filter(b=>['w264210361','w264210362','w264210368','w264212444','w1037383969'].includes(b.id))
  .map(b=>b.rings.map(toPts));

function footprint([x,z,angle,i]){
  const c=Math.cos(angle),s=Math.sin(angle),h=i%3===0?1.95:2.215;
  return [[-h,-.91],[-h,.91],[h,.91],[h,-.91]].map(([u,v])=>[x+c*u+s*v,z-s*u+c*v]);
}
const spaces=doverFleet.map(footprint);

test('Dover Street and the three side courts have one fleet with no overlapping vehicles or trees',()=>{
  assert.deepEqual([...streetLots.keys()],[264210359,42736277,42736766,264210364]);
  for(const [i,r] of spaces.entries()){
    for(const point of [...r,doverFleet[i].slice(0,2)]){
      assert.ok(!walls.some(w=>inside(w,...point)),'car inside wall at '+point);
      assert.ok(!spaces.some((other,j)=>i!==j&&inside([other],...point)),'car overlap at '+point);
    }
    for(const [x,z] of courtTrees)assert.ok(!inside([r],x,z));
  }
});
test('Dover carriageway, both court drives and pedestrian approaches stay clear',()=>{
  const check=(x,z)=>{
    assert.ok(!spaces.some(r=>inside([r],x,z)),'obstruction at '+[x,z]);
    assert.ok(!courtTrees.some(([u,v])=>Math.hypot(x-u,z-v)<.57));
  };
  for(let x=-101;x<32;x+=.27)for(const v of [-2.7,0,2.7])check(...along(x,v));
  for(const point of [eastCourt,westCourt,plantDrive])for(let d=1;d<47;d+=.25)
    for(const u of [-1.92,0,1.92])check(...point(u,d));
  for(let x=-81;x<difBays.start+difBays.pitch*difBays.count;x+=.21)check(...bayPoint(x,8.41));
  for(let d=2;d<9;d+=.18)for(const x of [-79,-77.9,-76.8])check(...bayPoint(x,d));
});
