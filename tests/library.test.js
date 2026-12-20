import test from 'node:test';
import {oxfordLink,oxfordBridge} from '../src/landmarks/library-bridges.js';
import {inside} from '../src/geom.js';
import assert from 'node:assert/strict';
import {plaza,deck,lower,westRoute,northRoute,libraryFloor,libraryName} from '../src/landmarks/library-walk.js';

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
  const steps=profile([[10.66,15],[10.66,.5],[12.89,.5],[12.89,-.72]]);
  assert.equal(new Set(steps).size,7);
  const ramp=profile([[17.7,26],[17.7,.5],[12.89,.5],[12.89,-.72]]);
  for(const route of [steps,ramp]){
    assert.equal(route[0],lower);
    assert.equal(route.at(-1),deck);
    const rise=route===steps?.18:.005;
    assert.ok(route.every((h,i)=>!i||(h>=route[i-1]&&h-route[i-1]<=rise)));
  }
});

test('the north return turns around the recessed glazing at deck level',()=>{
  assert.ok(profile(northRoute).every(y=>y===deck));
  assert.equal(height(4,-67),0);
  assert.equal(height(4,-72),0);
  assert.equal(libraryName(...plaza.xy(4,-70)),'Sydney Jones · Covered walk');
});

test('the old lobby, link and study hall have no playable floor or destination',()=>{
  for(const [x,z] of [[12.86,-5.3],[28.68,4],[35.4,38.86]]){
    assert.equal(height(x,z),0);
    assert.equal(libraryName(...plaza.xy(x,z)),'');
  }
});

test('Oxford Street remains open below the two-storey tapered bridge',()=>{
  const {outline,h,minHeight}=oxfordLink;
  assert.equal(outline.length,6);
  assert.ok(inside([outline],12,-79));
  assert.ok(!inside([outline],8.27,-73));
  assert.ok(inside([outline],8.27,-85));
  assert.ok(minHeight>5&&h-minHeight>7);
  assert.ok(profile([[-8,-79],[31,-79]]).every(y=>y===0));
  const bays=[];
  const noop=()=>{};
  oxfordBridge({box:noop,slab:noop,orient:noop,finish:noop,overhang:noop,
    local:(x,z,angle,draw)=>draw()},null,(_x,y,_z,w)=>bays.push({y,w}));
  assert.equal(bays.filter(b=>b.w>2&&b.y>9).length,10);
  assert.equal(bays.filter(b=>b.w<1&&b.y<9).length,20);
});
