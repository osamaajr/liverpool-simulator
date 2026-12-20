import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {guildShop} from '../src/landmarks/guild-shop.js';
import {exterior} from '../src/landmarks/exterior.js';
import {Grid,closest,inside,toPts} from '../src/geom.js';
import {guildFootprint} from '../src/landmarks/guild.js';
import {brewTables} from '../src/landmarks/brew.js';
import {approach502,hubWest,hubEast,hubDoors} from '../src/landmarks/hub-502.js';
import {brewOutline,court,entrance,mainSteps,signWall,passageHeight,pub,ramp,reception,retail,stop,streetLevel} from '../src/landmarks/mount-pleasant.js';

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

test('Guild shop aisles, security gates and Sphinx link clear the player radius',()=>{
  const buildings={grid:new Grid()},paint=new T.MeshBasicMaterial();
  const tile=[0,0,1,1],art={text:()=>tile,banners:[tile,tile]};
  const materials={paint,timber:paint,lights:paint,decals:paint,panes:paint,art};
  const model=exterior(T,buildings,materials);
  model.orient(reception);
  guildShop(model,materials);
  function route(x,z,X,Z){
    const n=Math.ceil(Math.hypot(X-x,Z-z)*10);
    for(let i=0;i<=n;i++){
      const q=reception.xy(x+(X-x)*i/n,z+(Z-z)*i/n);
      const nearby=buildings.grid.at(...q).flatMap(b=>b.rings);
      for(const ring of [...wings,...nearby]){
        assert.ok(!inside([ring],...q));
        for(let k=0;k<ring.length;k++)
          assert.ok(closest(...q,...ring[k],...ring[(k+1)%ring.length])[2]>.35**2,
            `Insufficient clearance on ${x},${z} to ${X},${Z} at sample ${i}`);
      }
    }
  }
  route(retail.front,2,retail.front,-10.5);
  route(16.64,-5.78,35.72,-5.78);
  route(19,-10.5,35,-10.5);
  for(const x of retail.gates)route(x,-6,x,-14.85);
  route(12,-14.85,43,-14.85);
  route(43,-14.85,43,-4.5);
  route(43,-4.5,pub.door,-4.5);
  near(height(43,-4.5),0);
  near(height(43,-12),passageHeight(12));
  for(let x=27;x<=60;x+=.25)near(height(x,5),-.51);
});
