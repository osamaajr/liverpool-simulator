import test from 'node:test';
import assert from 'node:assert/strict';
import {closest,inside,toPts} from '../src/geom.js';
import {guildFootprint} from '../src/landmarks/guild.js';
import {brewTables} from '../src/landmarks/brew.js';
import {brewOutline,court,entrance,mainSteps,signWall,passageHeight,pub,ramp,reception,stop,streetLevel} from '../src/landmarks/mount-pleasant.js';

const near=(a,b,eps=1e-6)=>assert.ok(Math.abs(a-b)<eps,`${a} should be within ${eps} of ${b}`);
const height=(x,z)=>streetLevel(...reception.xy(x,z))??0;
const wings=guildFootprint().map(toPts);

test('The Guild west wing and the bus stop use separate metre grids',()=>{
  near(reception.len,60.61,.02);
  near(Math.abs(reception.angle-court.angle)*180/Math.PI,25.7,.2);
  const [x,z]=court.xy(stop.x,stop.z);
  near(x,42.58,.03);
  near(z,115.48,.03);
  for(const frame of [court,reception]){
    const [a,b]=frame.xy(0,0),[c,d]=frame.xy(3,4);
    near(Math.hypot(c-a,d-b),5);
  }
});

test('The backs of the café chairs stay clear of both wings',()=>{
  const [north]=wings;
  let clearance=Infinity;
  for(const [x,z,turn,count] of brewTables){
    for(const a of count===3?[turn,turn+Math.PI,turn+Math.PI/2]:[turn,turn+Math.PI]){
      for(const u of [-.22,.22])for(const v of [.39,.815]){
        const p=court.xy(x+u*Math.cos(a)+v*Math.sin(a),z-u*Math.sin(a)+v*Math.cos(a));
        assert.equal(inside([north],...p),false);
        north.forEach((b,i)=>{
          const a=north[(i+1)%north.length];
          clearance=Math.min(clearance,Math.sqrt(closest(...p,...a,...b)[2]));
        });
      }
    }
  }
  assert.ok(clearance>=1.5,`Only ${clearance} m clear beside the terrace`);
  const [a,b,c]=brewOutline.slice(2);
  near(Math.hypot(a[0]-b[0],a[1]-b[1]),7.335);
  near(Math.hypot(c[0]-b[0],c[1]-b[1]),8.78,.02);
});

test('Three 17 cm steps descend to the Guild and rise to the pub',()=>{
  const profile=(x,samples)=>samples.map(z=>Math.round(height(x,z)*100)||0);
  assert.deepEqual(profile(8.7,[4.1,3.2,2.82,2.3]),[0,-17,-34,-51]);
  assert.deepEqual(profile(pub.door,[4.92,4.09,3.68,3.05]),[-51,-34,-17,0]);
  for(let i=0;i<=20;i++){
    const t=i/20;
    near(height(ramp.head+t*(ramp.foot-ramp.head),4.81),-.51*t);
    near(height(pub.start+t*(pub.left-pub.start),2.43),-.51*(1-t));
    near(height(pub.end+t*(pub.right-pub.end),2.43),-.51*(1-t));
  }
});

test('The Street crosses the building and opens on the Guild Walk landing',()=>{
  near(passageHeight(0),-.51);
  near(passageHeight(52),1.26);
  const line=[[8.7,5],[8.7,-1],[9.4,-5],[11.4,-19],[11.5,-32],[9.5,-42],[7.93,-50],[7.93,-57]];
  for(let i=1;i<line.length;i++){
    const [x,z]=line[i-1],[X,Z]=line[i];
    for(let n=0;n<=100;n++)for(const offset of [-.35,0,.35]){
      const q=reception.xy(x+(X-x)*n/100+offset,z+(Z-z)*n/100);
      assert.ok(wings.every(r=>!inside([r],...q)),`Blocked at ${q}`);
    }
  }
});

test('Mount Pleasant keeps a level cross-route past the open door leaves and the sign',()=>{
  const tip=entrance.outer+entrance.leaf;
  assert.ok(mainSteps.start-tip>=2);
  assert.ok(entrance.outer-entrance.inner-entrance.leaf>=2);
  assert.ok(ramp.inner-signWall[1][1]-.24>2);
  assert.ok(mainSteps.end<4,'leave pavement beside the angled kerb');
  // A 70 cm player can pass the timber cladding and turn along the shop.
  for(let x=5.5;x<26.5;x+=.1)for(const z of [1.94,2.29]){
    near(height(x,z),-.51);
    const point=reception.xy(x,z);
    for(const wing of wings){
      assert.ok(!inside([wing],...point));
      wing.forEach((b,i)=>{
        const a=wing[(i+1)%wing.length];
        assert.ok(closest(...point,...a,...b)[2]>.35**2);
      });
    }
  }
});
