import test from 'node:test';
import assert from 'node:assert/strict';
import {streetPoint,roadPoint,end,oxford,kerbRuns,entrances,eastFlare} from '../src/landmarks/pleasant-road.js';
import {pub,reception,streetLevel,gardenGrade} from '../src/landmarks/mount-pleasant.js';

test('The lower walk meets the garden through the opening in the retaining wall',()=>{
  const h=(x,z)=>streetLevel(...reception.xy(x,z))??0;
  const {foot,head}=gardenGrade;
  for(const x of [46.5,49.5,55.93,60.4]){
    assert.ok(Math.abs(h(x,foot-.1)+.51)<1e-6);
    assert.equal(h(x,foot+.1),0);
    assert.equal(h(x,head-.2),0);
  }
  for(const x of [pub.left+.46,pub.door,pub.right-.46]){
    for(let j=0;j<=20;j++){
      const z=foot+(head-foot)*j/20;
      assert.ok(Math.abs(h(x,z)+.51*(1-j/20))<1e-6);
    }
  }
});

test('Mount Pleasant kerbs remain continuous around the bend to Oxford Street',()=>{
  assert.deepEqual(streetPoint(end),roadPoint(end));
  assert.deepEqual(streetPoint(oxford),[-99.9,336.6]);
  for(let d=end;d<oxford;d+=.1){
    const [x,z]=streetPoint(d,4.125),[u,v]=streetPoint(d,-4.125-eastFlare(d));
    assert.ok(Math.abs(Math.hypot(x-u,z-v)-8.25-eastFlare(d))<1e-6);
    for(const side of [-7.2,7.2]){
      const [a,b]=streetPoint(d,side),[c,e]=streetPoint(d+.1,side);
      const span=Math.hypot(a-c,b-e);
      assert.ok(span>.04&&span<.16,'Footway folds or breaks near '+d);
    }
  }
});

test('Driveways cut only the kerb on their side of Mount Pleasant',()=>{
  const kerb=(side,d)=>kerbRuns(side).some(([a,b])=>d>=a&&d<=b);
  for(const {d,side,width} of entrances){
    for(let i=-width/2+.1;i<width/2;i+=.1){
      assert.equal(kerb(side,d+i),false);
      assert.equal(kerb(-side,d+i),true);
    }
    for(const sign of [-1,1])assert.equal(kerb(side,d+sign*(width/2+.2)),true);
  }
});
