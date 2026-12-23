import test from 'node:test';
import assert from 'node:assert/strict';
import {eastLawnHeight,lawnTrees} from '../src/landmarks/cathedral-drive.js';
import {cathedralHouseFloor} from '../src/landmarks/cathedral-house.js';
import {streetPoint} from '../src/landmarks/pleasant-road.js';
import {line} from '../src/landmarks/exterior.js';
import {closest} from '../src/geom.js';

test('The cathedral entrance has three street steps then a level walk to the east stair',()=>{
  const route=line([-29.09,219.18],[-56.4,211.14]);
  const levels=[];
  for(let i=0;i<=300;i++){
    const y=eastLawnHeight(...route.xy(i/300*route.len,0));
    if(levels.at(-1)!==y)levels.push(y);
  }
  assert.deepEqual(levels,[0,.17,.34,.51]);
  for(const [x,z] of lawnTrees){
    assert.equal(eastLawnHeight(x,z),.51);
    assert.ok(closest(x,z,...route.xy(0,0),...route.xy(route.len,0))[2]>1.5**2);
  }
});

test('Mount Pleasant stays level along the cathedral walls and through the garage drive',()=>{
  for(let d=145;d<212;d+=.25)assert.equal(eastLawnHeight(...streetPoint(d,5.4)),0);
  const centre=line([-51.7,257],[-69.53,246.24]);
  for(let u=0;u<centre.len;u+=.25)for(const z of [-2,0,2])
    assert.equal(eastLawnHeight(...centre.xy(u,z)),0);
});

test('The lawn on either side leaves the complete top tread clear',()=>{
  const steps=line(streetPoint(152,7.4),streetPoint(146,7.4));
  for(let u=.3;u<steps.len-.3;u+=.12){
    for(const [v,h] of [[.21,.17],[.64,.34],[1.08,.51],[1.36,.51]]){
      const p=steps.xy(u,-v);
      assert.equal(cathedralHouseFloor(...p),undefined);
      assert.equal(eastLawnHeight(...p),h);
    }
  }
});
