import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {inside,toPts} from '../src/geom.js';
import {more} from '../src/map.js';
import {kiosk,world as chathamWorld} from '../src/landmarks/chatham-plan.js';
import {crownPaths} from '../src/landmarks/crown-garden-plan.js';
import {peach,world,across,along,apron,bridge,ramp,peachLevel,peachCuts,peachCars,
  kioskRow,kioskCars,kioskParking,kioskCourt,kioskDrive,kioskBed,hubVerge,kioskTrees,
  theatreGround,streetExtent,fromPeach,southPeach,onSouthPeach,gardenStreetExtent,gardenTrees} from '../src/landmarks/peach-plan.js';

const level=(x,z,feet)=>peachLevel(...peach.xy(x,z),feet);
const close=(x,y)=>assert.ok(Math.abs(x-y)<1e-7,x+' vs '+y);

test('Peach Street stops retain the supplied panorama bearings',()=>{
  for(const [name,heading] of [['Peach Street Crossing',113.22],['Peach Street Car Park',225.88]]){
    const [,x,z,yaw]=more.find(([title])=>title===name);
    assert.ok(inside([streetExtent],x,z));
    assert.ok(Math.abs((360-yaw*180/Math.PI)%360-heading)<.1);
    const [X,Z]=peach.xy(across(x,z),along(x,z));
    close(x,X);close(z,Z);
  }
});

test('Chadwick has a single north destination at the foot of the bridge',()=>{
  const north=more.filter(([name,,,,,aliases])=>name==='Chadwick Building'||name==='Chadwick North Entrance'||aliases?.includes('Chadwick North Entrance'));
  assert.equal(north.length,1);
  const [[name,x,z]]=north;
  assert.equal(name,'Chadwick Building');
  assert.ok(Math.abs(across(x,z)-bridge.x)<1);
  assert.ok(along(x,z)<bridge.start && along(x,z)>bridge.start-3);
});

test('The Chadwick ramp and lower lane have distinct heights throughout their overlap',()=>{
  for(const z of [28,29,30,30.65]){
    close(level(bridge.x,z,0),ramp(z));
    close(level(bridge.x,z,-2.72),-2.72);
    assert.ok(level(bridge.x,z,-1.65)<-2.6);
  }
  close(level(bridge.x,bridge.landing),.315);
  close(level(7.01,30),-.01*2.72/15.66);
  close(level(apron.end-.01,30),-.01*2.72/(apron.end-29.86));
  for(const p of world([[42,33],[45.74,33.25],[50,29.9]])){
    assert.equal(peachLevel(...p),undefined);
    assert.ok(!peachCuts.some(cut=>inside([cut.ring],...p)));
  }
  for(const p of world([[40,29.4],[16,32.9],[28,30]]))
    assert.ok(inside([peachCuts[1].ring],...p));
});

test('The undercroft is open at ground level and keeps the cycle shelter anchors',()=>{
  const data=JSON.parse(readFileSync('data/liverpool.json','utf8'));
  const roof=data.buildings.find(b=>b.id==='w218755384').rings[0];
  const footprint=theatreGround(roof);
  assert.deepEqual(footprint.slice(-4),roof.slice(-4));
  for(const [x,z] of peachCars){
    const p=peach.xy(x,z);
    assert.ok(inside([toPts(roof)],...p));
    assert.ok(!inside([toPts(footprint)],...p));
  }
  assert.ok(inside([toPts(footprint)],...peach.xy(15,45)));
  assert.ok(!inside([toPts(footprint)],...peach.xy(13.2,50.3)));
});

test('The six Chatham bays fit across the row and leave the Bikiosk and both aisles clear',()=>{
  const {west,east,start,pitch,count}=kioskRow;
  const hut=chathamWorld(kiosk),used=new Set();
  assert.equal(count,6);
  for(const [x,z,yaw,model] of kioskCars){
    const i=Math.floor((z-start)/pitch);
    assert.ok(!used.has(i)&&i>=0&&i<count);
    used.add(i);
    close(Math.sin(yaw),0);
    close(z,start+(i+.5)*pitch);
    for(const s of [-1,1])for(const t of [-1,1]){
      const u=x+s*(model%3===0?1.95:2.22),d=z+t*.92;
      assert.ok(inside([kioskParking],u,d));
      assert.ok(!inside([hut],...peach.xy(u,d)));
    }
  }
  assert.equal(used.size,5);
  assert.ok(!used.has(2));
  assert.ok(west-50.65>2.8);
  for(const [x] of kioskTrees)assert.ok(x-east>5);
});

test('The cutting footway meets the sandstone plaza and the Chatham Street apron without turf gaps',()=>{
  const plaza=crownPaths.filter(([type])=>type==='sand').map(([,,ring])=>ring);
  for(let z=21.6;z<34;z+=.25)for(let x=52.5;x<69.5;x+=.25)
    assert.ok(inside([kioskCourt],x,z),'missing paving at '+[x,z]);
  for(let z=24;z<47.5;z+=.25){
    assert.ok(plaza.some(r=>inside([r],...peach.xy(60,z)))||inside([kioskDrive],60,z));
    for(const ring of [kioskParking,kioskBed,hubVerge])assert.ok(!inside([ring],60,z));
  }
});

test('Peach Street meets the garden footways and the Chesnut Street junction',()=>{
  const [,x,z]=more.find(([name])=>name==='Peach Street · Chinese Garden');
  const [u,t]=fromPeach(x,z);
  assert.ok(Math.abs(t)<.1&&u< -4&&u> -7);
  for(const [X,Z] of [[157.08,183.67],[154.14,224.16],[150.56,274.06],[149.57,287.78]]){
    const [side,station]=fromPeach(X,Z);
    assert.ok(Math.abs(side)<.1);
    assert.ok(onSouthPeach(X,Z));
    close(peachLevel(X,Z),.041);
    assert.ok(inside([gardenStreetExtent],X,Z));
    const [a,b]=southPeach.xy(side,station);
    close(a,X);close(b,Z);
  }
  for(const [X,Z] of gardenTrees){
    const [side,station]=fromPeach(X,Z);
    assert.ok(side< -3&&inside([gardenStreetExtent],X,Z));
    assert.ok(Math.abs(station)>2&&Math.abs(station-30)>2);
  }
});
