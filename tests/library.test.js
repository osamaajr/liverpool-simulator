import test from 'node:test';
import assert from 'node:assert/strict';
import {plaza,deck,lower,westRoute,libraryFloor} from '../src/landmarks/library-walk.js';

const height=(x,z)=>libraryFloor(...plaza.xy(x,z));
function profile(path){
  const heights=[height(...path[0])];
  for(let i=1;i<path.length;i++){
    const [x,z]=path[i-1],[X,Z]=path[i],n=Math.ceil(Math.hypot(X-x,Z-z)/.05);
    for(let j=1;j<=n;j++)heights.push(height(x+(X-x)*j/n,z+(Z-z)*j/n));
  }
  return heights;
}

test('Chatham Street reaches the café via five steps, a landing and eight more steps',()=>{
  const heights=profile(westRoute);
  const levels=heights.filter((h,i)=>i===0||h!==heights[i-1]);
  assert.equal(levels.length,14);
  assert.equal(levels[0],0);
  assert.equal(levels[5],height(-7.31,-50.9));
  assert.equal(levels[13],deck);
  for(let i=1;i<levels.length;i++)assert.ok(levels[i]-levels[i-1]<=.18);
  assert.equal(height(-3,-41.2),deck);
  assert.equal(height(-3,-38),0);
  assert.equal(height(.7,-68),deck);
});

test('front steps and accessible ramp meet the same entrance floor',()=>{
  const steps=profile([[10.66,15],[10.66,.5],[12.89,.5],[12.89,-4]]);
  assert.equal(new Set(steps).size,7);
  const ramp=profile([[17.7,26],[17.7,.5],[12.89,.5],[12.89,-4]]);
  for(const route of [steps,ramp]){
    assert.equal(route[0],lower);
    assert.equal(route.at(-1),deck);
    const rise=route===steps?.18:.005;
    assert.ok(route.every((h,i)=>!i||(h>=route[i-1]&&h-route[i-1]<=rise)));
  }
});

test('the link has a continuous floor from the lobby to the Grove reading room',()=>{
  const h=profile([[12.89,-5.6],[28.68,-5.6],[28.68,38.86],[61,38.86]]);
  assert.equal(h[0],deck);
  assert.equal(h.at(-1),lower);
  assert.ok(h.every((y,i)=>!i||(y<=h[i-1]&&h[i-1]-y<.005)));
});
