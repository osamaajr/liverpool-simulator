import test from 'node:test';
import assert from 'node:assert/strict';
import {inside} from '../src/geom.js';
import {annexe,museum,museumSign,museumLawn,labLawn,along,carriageway,outer,inner,crossing,stripes,bollards,
  tangent,pocket,island,garden,trees,bay,bays,cars,directory,treeCourt,gravelCourt,runner,passageWalk,westLawn,museumApron,drifts,crossWalk} from '../src/landmarks/dover-plan.js';
import {ashtonRoad,westKerb} from '../src/landmarks/ashton-plan.js';
import {courtPlanting} from '../src/landmarks/engineering-plan.js';
import {serviceGrass,storeOutline,workBay} from '../src/landmarks/dover-plan.js';

test('Johnston service areas remain behind the wall and outside the laboratory entrances',()=>{
  const plots=[serviceGrass,storeOutline,workBay];
  for(const ring of plots)for(const [x,z] of ring){
    assert.ok(z> -72.85+x*.081,'plot crosses service wall');
    assert.ok(!inside([annexe,museum],x,z),'overlap with museum');
    assert.ok(!inside(plots.filter(other=>other!==ring),x,z),'overlapping service plots');
  }
  for(const point of [[5.52,-67.84],[4.36,-64.1],[12.99,-59.68],[-4.47,-66.51],[-8.47,-65.66]]){
    assert.ok(!inside(plots,...point),'blocked at '+point);
  }
  for(let i=0;i<8;i++){
    const angle=i*Math.PI/4;
    assert.ok(!inside([storeOutline],5.52+.95*Math.sin(angle),-67.84+.95*Math.cos(angle)));
  }
});

test('The Whelan garden keeps the sculpture and tree trunks off the through walk',()=>{
  for(const tree of courtPlanting){
    assert.ok(inside([treeCourt],...tree));
    assert.ok(!inside([passageWalk,gravelCourt,westLawn],...tree));
  }
  for(const u of [-1.3,1.3])for(const v of [-1.3,1.3]){
    const p=[runner[0]+u,runner[1]+v];
    assert.ok(inside([gravelCourt],...p)&&!inside([passageWalk],...p));
  }
  for(const p of [[-39.28,-83.78],[-39.92,-76],[-39.74,-66.9],[-40.43,-61.72],[-38.84,-37.2],[-37.91,-24]]){
    assert.ok(inside([passageWalk],...p),'paving missing at '+p);
  }
});

test('Dover Street kerbs meet both straights and the crossing stays within the bend',()=>{
  assert.deepEqual(outer[0],along(35,-3.02));
  assert.deepEqual(inner[0],along(35,3.04));
  assert.deepEqual(outer.at(-1),ashtonRoad.xy(tangent,-westKerb+.11));
  for(const d of [-1.44,1.44])for(const u of [stripes[0]-.23,stripes.at(-1)+.23])
    assert.ok(inside([carriageway],...crossing.xy(u,d)),'paint reaches pavement at '+[u,d]);
  for(const [x,z] of [directory,...trees,...bollards])assert.ok(!inside([carriageway],x,z),'obstruction at '+[x,z]);
});

test('Dover kerbed beds contain the tree trunks and leave room for the directory',()=>{
  for(const [i,point] of trees.entries())assert.ok(inside([i===0?pocket:i<4?island:garden],...point));
  assert.ok(!inside([island,pocket,garden],...directory));
});

test('Parked cars fit the marked Dover bays, clear of the carriageway and rear footway',()=>{
  const row=[bay(0,0),bay(bays,0),bay(bays,5.01),bay(0,5.01)];
  for(const [x,z,yaw,i] of cars){
    const c=Math.cos(yaw),s=Math.sin(yaw),half=i%3===0?1.95:2.215;
    for(const u of [-half,half])for(const v of [-.91,.91]){
      assert.ok(inside([row],x+u*c+v*s,z-u*s+v*c));
    }
  }
});

test('The museum follows its L-shaped footprint and leaves both paths and the service court clear',()=>{
  const wings=[museum,annexe];
  assert.ok(inside(wings,-24,-70));
  assert.ok(inside(wings,-8,-71));
  assert.ok(inside(wings,-15,-65));
  for(const point of [[-10,-65],[-30,-64],[-26,-77],[-7,-76],[-38,-64]]){
    assert.ok(!inside(wings, ...point),'blocked at '+point);
  }
  assert.ok(inside([museumLawn],...museumSign));
  for(const [x,z] of [...museumLawn,...labLawn]){
    assert.ok(!inside(wings,x,z)&&!inside([carriageway],x,z));
  }
});

test('Pale through walk and grey laboratory route stay clear of the gravel beds',()=>{
  for(let x=-52;x< -29;x+=.25){
    const z=-66.04+(x+40)*.079;
    for(const offset of [-.53,.53]){
      assert.ok(inside([crossWalk],x,z+offset));
      assert.ok(!drifts.some(ring=>inside([ring],x,z+offset)));
    }
  }
  assert.ok(inside([museumApron],-33,-71));
  assert.ok(!inside([museumApron],-29,-71));
  for(let z=-75;z< -54;z+=.25){
    const x=-39.96+(z+76)*.035;
    for(const offset of [-1.72,1.72])assert.ok(inside([passageWalk],x+offset,z));
  }
});
