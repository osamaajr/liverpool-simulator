import test from 'node:test';
import {oxfordLink,oxfordBridge} from '../src/landmarks/library-bridges.js';
import {rampApproach,entry,rampHeight,divider,verge} from '../src/landmarks/library-entry.js';
import {glazingZ,entranceX,clearWidth} from '../src/landmarks/library-doors.js';
import {planting} from '../src/landmarks/library-garden.js';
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

test('the street steps are inset into the lower terrace with a wider return flight',()=>{
  const level=5*(deck/13);
  for(const [x,z] of [[-10,-54],[-10,-48.1],[-4.45,-53.73],[-4.45,-48.3]]){
    assert.equal(height(x,z),level);
    assert.equal(libraryName(...plaza.xy(x,z)),'Sydney Jones · Footbridge');
  }
  for(let i=0;i<5;i++){
    const x=-10.09+i*.3;
    assert.equal(height(x,-51),(i+1)*(deck/13));
    assert.equal(height(x,-52.5),level);
    assert.equal(height(x,-49.5),level);
  }
  for(let i=0;i<8;i++){
    const z=-47.57+i*.3;
    for(const x of [-7.94,-6.33,-4.63])assert.equal(height(x,z),(i+6)*(deck/13));
  }
  assert.equal(height(-10.32,-51),0);
  assert.equal(height(-6,-54.5),0);
  assert.equal(height(-4.1,-49),0);
});

test('a single upper terrace leads past the plinth and straight across the light well',()=>{
  for(const x of [-9.57,-7.36,-5.23,-4.79]){
    assert.equal(height(x,-44.8),deck);
    assert.equal(height(x,-40.14),deck);
  }
  for(const z of [-42.18,-41.25,-40.32]){
    assert.ok(profile([[-5.22,z],[.68,z]]).every(y=>y===deck));
  }
  assert.equal(height(-2.55,-43.1),0);
  assert.equal(height(-2.55,-39.4),0);
});

test('the plaza stair starts at the café corner, with two risers on either side of a landing',()=>{
  assert.ok(profile([[-9.32,4.86],[.88,4.86]]).every(y=>y===0));
  assert.equal(height(1.7,10.17),0);
  for(const z of [10.24,15.9,28,49]){
    const xs=[.76,.8,1.16,1.2,1.85,2.52,2.56,2.92,2.941];
    assert.deepEqual(xs.map(x=>Math.round(100*height(x,z))),[0,17,17,34,34,34,51,51,68]);
    assert.equal(height(10.68,z),lower);
  }
  const approach=profile([[.56,15.9],[10.66,15.9],[10.66,.5]]);
  assert.equal(approach.at(-1),deck);
  assert.ok(approach.every((y,i)=>!i||(y>=approach[i-1]&&y-approach[i-1]<.171)));
  for(const x of [1,1.9,2.8,5.2,11]){
    const tail=profile([[x,51.9],[x,60.1]]);
    assert.ok(tail.every((y,i)=>!i||(y<=tail[i-1]+1e-12&&tail[i-1]-y<.006)));
    assert.equal(tail.at(-1),0);
  }
});

test('the west garden leaves the corner, Chatham path and footbridge approach clear',()=>{
  const lawn=planting.filter(([x,z])=>x<0&&z> -39.58&&z< -5.15);
  assert.equal(lawn.length,12);
  assert.equal(lawn.filter(([x])=>x< -5).length,6);
  assert.ok(lawn.every(([x,z])=>x> -9.44&&x< -1&&height(x,z)===0));
  const apron=planting.filter(([x,z])=>x<1&&z>=-5.15&&z<=10.2);
  assert.equal(apron.length,1);
  assert.ok(apron[0][0]> -9.44&&apron[0][1]<0);
  for(const [x,z] of planting){
    if(x<0)assert.equal(height(x,z),0);
    else{
      assert.ok(x>verge(z)+.76);
      assert.ok(Math.abs(height(x,z)-rampHeight(z))<1e-9);
    }
    if(z> -54&&z<12)assert.ok(x> -9.44);
  }
});

test('front steps and accessible ramp meet the same entrance floor',()=>{
  const steps=profile([[10.66,15],[10.66,.5],[12.89,.5],[12.89,.12]]);
  assert.equal(new Set(steps).size,5);
  const ramp=profile(rampApproach);
  for(const route of [steps,ramp]){
    assert.equal(route[0],lower);
    assert.equal(route.at(-1),deck);
    const rise=route===steps?.18:.005;
    assert.ok(route.every((h,i)=>!i||(h>=route[i-1]&&h-route[i-1]<=rise)));
  }
});

test('the entrance ramp tapers alongside a single diagonal edge and ends on the plaza',()=>{
  assert.equal(divider(entry.head),14.86);
  assert.equal(divider(entry.toe),12.92);
  assert.ok(Math.abs(entry.toe-entry.head-11.2)<1e-9);
  assert.equal(height(13.65,11),lower);
  assert.ok(height(13.65,17.65)>lower);
  assert.equal(height(15.21,20.11),lower);
  assert.equal(height(17.4,8.89),deck);
  for(let i=0;i<=112;i++){
    const z=8.9+i/10,x=divider(z),y=deck-.68*i/112;
    for(const dx of [.72,2.7,4.6]){
      assert.ok(x+dx<verge(z)-.39);
      assert.ok(Math.abs(height(x+dx,z)-y)<1e-8);
    }
    assert.ok(Math.abs(height(verge(z)+.1,z)-y)<1e-8);
    if(z>10.17)assert.equal(height(x-.36,z),lower);
  }
});

test('both entrance leaves have a level approach with no walkable floor behind them',()=>{
  assert.equal(clearWidth,1.62);
  for(const x of [entranceX-clearWidth/2,entranceX,entranceX+clearWidth/2]){
    assert.equal(height(x,glazingZ+.24),deck);
    assert.equal(height(x,glazingZ-.24),0);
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
