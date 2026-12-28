import assert from 'node:assert/strict';
import test from 'node:test';
import {Texture} from 'three';
import {inside} from '../src/geom.js';
import {pavements,offsetLine} from '../src/pavements.js';
import {westReturn,westBack,westPads,hillCorner,hillWidth,approachEnd} from '../src/landmarks/hill-corner.js';
import {hillEast,hillStop,cage} from '../src/landmarks/hill-stop.js';
import {shortcut} from '../src/landmarks/paddington-plan.js';

test('The Grove return shares the bus kerb and drops at both crossings on a slope',()=>{
  const ground=(x,z)=>.018*(x-z);
  const walks=pavements(ground);
  hillCorner(walks,new Texture());
  assert.deepEqual(westReturn.at(-1),hillEast.xy(approachEnd,-4.089));
  const height=([x,z])=>walks.level(x,z,ground(x,z))-ground(x,z);
  for(const pad of westPads)assert.ok(Math.abs(height(pad)-.0484)<.002);
  const footway=[...westReturn,...westBack.slice().reverse()];
  for(const site of westPads)assert.ok(inside([footway],site[0],site[1]));
  const outer=offsetLine(westReturn,-.45);
  for(const point of outer)assert.ok(height(point)<.001);
  // Sample over the entire curved return, including the mitres.
  const path=offsetLine(westReturn,hillWidth*.46);
  // The far northern tie-in eases from grade onto the raised path.
  const [a,b]=path[0];
  let last=0;
  for(let j=0;j<45;j++){
    const h=height([a-.004*j,b+.057*j]);
    assert.ok(Math.abs(h-last)<.015,'northern approach at '+j);
    last=h;
  }
  assert.ok(last>.14);
  for(let i=1;i<path.length;i++){
    const [x,z]=path[i-1],[X,Z]=path[i];
    for(let j=i===1?3:0;j<=80;j++){
      const h=height([x+(X-x)*j/80,z+(Z-z)*j/80]);
      assert.ok(h>.043&&h<.18,'footway at segment '+i);
    }
  }
  const group=walks.finish(new Texture());
  for(const {geometry,material} of group.children){
    if(material.map)assert.equal(material.map.isTexture,true);
    const {position}=geometry.attributes;
    assert.ok(position.array.every(Number.isFinite));
    assert.ok(geometry.index.array.every(n=>n<position.count));
  }
});

test('Both ends of the NMR walk touch the pavement and the shelter stays inside the bus cage',()=>{
  const walks=pavements(()=>0);
  hillCorner(walks,new Texture());
  for(const [x,z] of shortcut)assert.ok(walks.level(x,z,0)>.03,'walk ends at '+[x,z]);
  assert.ok(hillStop.station-1.71>cage[0]&&hillStop.station+1.71<cage[1]);
  for(const x of [-1.71,1.71])for(const z of [-.76,.76]){
    const d=hillStop.offset+z;
    assert.ok(d< -4.089&&d> -4.089-hillWidth);
    assert.ok(!inside([shortcut],...hillEast.xy(hillStop.station+x,d)));
  }
});
