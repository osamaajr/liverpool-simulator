import test from 'node:test';
import assert from 'node:assert/strict';
import {closest,inside,toPts} from '../src/geom.js';
import {guildFootprint} from '../src/landmarks/guild.js';
import {brewTables} from '../src/landmarks/brew.js';
import {approach502,hubWest,hubEast,hubDoors} from '../src/landmarks/hub-502.js';
import {brewOutline,court,entrance,mainSteps,signWall,pub,terrace,ramp,reception,stop,streetLevel} from '../src/landmarks/mount-pleasant.js';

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
  assert.deepEqual(profile(pub.door,[5.35,4.81,4.45,3.8]),[-47,-30,-13,4]);
  for(let i=0;i<=20;i++){
    const t=i/20;
    near(height(ramp.head+t*(ramp.foot-ramp.head),4.81),-.51*t);
    near(height(terrace.north+t*(pub.left-terrace.north),2.43),terrace.base+.51*t);
    near(height(terrace.south+t*(pub.right-terrace.south),2.43),terrace.landing);
  }
});

test('502 has level access from the Guild and a raised east entrance',()=>{
  const east=(u,v)=>approach502(...hubEast.xy(u,v));
  for(const offset of [-.55,0,.55]){
    near(approach502(...hubWest.xy(hubDoors.main+offset,.5)),0);
    near(east(hubDoors.rear+offset,1),1.53);
    near(east(hubDoors.rear+offset,4.3),.68);
    near(east(hubDoors.rear+offset,6.3),0);
  }
  // Each slope stays level across its width and joins the same half landing.
  for(const v of [2.21,2.86,3.51]){
    let last=0;
    for(let i=0;i<=227;i++){
      const u=i/10;
      if(u>6.5&&u<10.4)continue;
      const y=east(u,v);
      assert.ok(y>=last-1e-6&&y-last<.015);
      last=y;
    }
    near(last,1.53);
  }
  for(let u=5.6;u<=11;u+=.1)near(east(u,4.3),.68);
});

test('Mount Pleasant keeps a level cross-route past the closed doors and the sign',()=>{
  const tip=entrance.outer;
  assert.ok(mainSteps.start-tip>=2);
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

test('No crest between the Guild Shop, Sphinx doors and 502',()=>{
  near(height(27,3),-.51);
  near(height(39.67,1.1),terrace.base);
  near(height(52.35,1.1),terrace.landing);
  near(height(62.1,3),terrace.landing);
  for(let x=27;x<70;x+=.1){
    const dh=height(x+.1,3)-height(x,3);
    assert.ok(Math.abs(dh)<.0061);
    assert.ok(dh>=-1e-6);
    if(x>=pub.door)near(dh,0);
  }
});
