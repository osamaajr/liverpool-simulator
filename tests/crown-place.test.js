import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {area,Grid,inside,toPts} from '../src/geom.js';
import {arcade,arcadeTables} from '../src/landmarks/alsop-arcade.js';
import {alsopGround} from '../src/landmarks/alsop.js';
import {crownLawns,crownPaths} from '../src/landmarks/crown-garden-plan.js';
import {crownGlass} from '../src/landmarks/crown-glass.js';
import {groveFacade} from '../src/landmarks/crown-corner.js';
import {crownPlan,crownIds} from '../src/landmarks/crown-place.js';
import {exterior,line} from '../src/landmarks/exterior.js';
import {stops,more} from '../src/map.js';
import * as T from 'three';

const data=JSON.parse(readFileSync('data/liverpool.json','utf8'));
test('Crown Place steps in height without bridging its courtyards',()=>{
  for(const [index,id] of crownIds.entries()){
    const ring=toPts(data.buildings.find(b=>b.id===id).rings[0]);
    const plan=crownPlan(index,ring);
    for(let i=0;i<ring.length;i++){
      const faces=plan.walls.filter(w=>w.i===i);
      const w=line(ring[i],ring[(i+1)%ring.length]).len;
      assert.ok(faces.every(f=>f.frame.len>.01));
      assert.ok(Math.abs(faces.reduce((s,f)=>s+f.frame.len,0)-w)<1e-6);
    }
    if(index===3){assert.equal(plan.top,plan.base);continue}
    assert.ok(plan.top>plan.base);
    assert.ok(Math.abs(area(plan.upper))<Math.abs(area(ring)));
    for(const [a,b] of plan.returns){
      const cut=line(a,b);
      for(let x=.01;x<cut.len;x+=.1)assert.ok(inside([ring],...cut.xy(x,0)),id+' roof at '+x);
    }
  }
});

test('Crown Place reception and Grove Street have distinct stepped elevations',()=>{
  const plan=i=>crownPlan(i,toPts(data.buildings.find(b=>b.id===crownIds[i]).rings[0]));
  const reception=plan(0),grove=plan(2);
  const front=reception.walls.filter(w=>w.i===13);
  assert.deepEqual(front.map(w=>w.rows),[6,8]);
  assert.ok(Math.abs(front[0].frame.len-14.18)<.001);
  assert.ok(inside([reception.upper],227,96));
  assert.ok(!inside([reception.upper],205,91));
  assert.deepEqual(grove.walls.filter(w=>w.i===0).map(w=>w.rows),[9,6]);
  assert.ok(inside([grove.upper],332,60));
  assert.ok(!inside([grove.upper],336,75));
});

test('Crown Place arrivals land on the paths shared by the map and model',()=>{
  for(const title of ['Crown Place','Crown Place · Reception','Crown Place · Gardens','Central Teaching Hub']){
    const [,x,z]=[...stops,...more].find(([n])=>n===title);
    assert.ok(crownPaths.some(([,,r])=>inside([r],x,z)),title+' misses paving');
    assert.ok(!crownLawns.some(r=>inside([r],x,z)),title+' in planting');
  }
  for(const [x,z] of [[273,62],[276,78],[273,92]])assert.ok(crownLawns.some(r=>inside([r],x,z)));
});

test('The shop walls and tables leave the middle of Alsop Arcade open',()=>{
  const walls=alsopGround.map(toPts);
  const buildings={grid:new Grid()};
  const model=exterior(T,buildings,{paint:new T.MeshBasicMaterial()});
  model.orient(arcade);
  arcadeTables(model);
  assert.equal(buildings.interactions.length,12);
  const at=(u,v)=>{
    const [x,z]=arcade.xy(u,v);
    return inside(walls,x,z)||buildings.grid.at(x,z).some(b=>inside(b.rings,x,z));
  };
  for(let z=1.1;z>=-9.91;z-=.1)for(const x of [11.5,11.96,12.42])assert.ok(!at(x,z));
  for(const p of [[7,-2.9],[17,-2.87],[11.96,-10.7],[10.61,-5.49]])assert.ok(at(...p));
  const [,x,z,yaw]=more.find(([n])=>n==='Alsop Arcade');
  const end=arcade.xy(11.96,-9);
  assert.ok(Math.abs(Math.sin(yaw)*(end[1]-z)-Math.cos(yaw)*(end[0]-x))<.48);
});

test('The Brownlow Hill stop accounts for the third-person camera offset',()=>{
  const [,x,z,yaw,pitch]=more.find(([n])=>n==='Brownlow Hill · Peach Street');
  const d=4.15*Math.cos(pitch);
  assert.ok(Math.hypot(x+d*Math.sin(yaw)-142.1433,z+d*Math.cos(yaw)-42.2503)<.06);
  assert.ok(Math.abs(-yaw*180/Math.PI-112.99)<.03);
});

test('Crown Place entrance lettering clears the door drum and the glazing bars',()=>{
  const wall=crownPlan(0,toPts(data.buildings.find(b=>b.id===crownIds[0]).rings[0]))
    .walls.find(w=>w.i===13&&w.rows===8);
  const material=new T.MeshBasicMaterial(),tile=[0,0,1,1];
  const art={entrance:[0,0,.25,.5],windows:Array(12).fill(tile),foyer:tile,text:()=>tile};
  const mats={art,paint:material,brick:material,panes:material,decals:material,soft:material};
  const model=exterior(T,{grid:new Grid()},mats);
  const panes=[],frames=[],labels=[];
  const front=crownGlass(T,{...model,
    face:(x,y,z,w,h,t)=>{if(t===art.entrance)panes.push({x,y,z,w,h})},
    box:(x,y,z,w,h,d)=>frames.push({x,y,z,w,h,d}),
    label:(name,x,y)=>labels.push({name,x,y})
  },mats,{plinth:4.83,pitch:3.025,roof:()=>33,roomY:k=>6.4+3.025*k,windowBay:()=>{}});
  front.front(wall.frame.len,wall.rows);
  assert.equal(panes.length,1);
  const [sign]=panes,drum=labels.find(l=>l.name==='RECEPTION'),name=labels.find(l=>l.name==='CROWN PLACE');
  assert.equal(sign.x,drum.x);
  assert.ok(sign.y-sign.h/2>drum.y+.24&&sign.y+sign.h/2<name.y-.2);
  const bars=frames.filter(f=>Math.abs(f.y-sign.y)<f.h/2&&f.z+f.d/2>sign.z&&Math.abs(f.x-sign.x)<sign.w*.49);
  assert.equal(bars.length,3);
  for(const i of [-1,0,1])assert.ok(bars.some(f=>Math.abs(f.x-sign.x-i*sign.w/4)<.01));
});

test('Grove Street and Brownlow Hill glazing meet beyond the brick corner on every floor',()=>{
  const {walls}=crownPlan(2,toPts(data.buildings.find(b=>b.id===crownIds[2]).rings[0]));
  const sides=[0,1].map(i=>walls.find(w=>w.i===i&&w.rows===9).frame);
  const panes=[[],[]],hoods=[[],[]];
  let side;
  const noop=()=>{},m={
    orient:f=>{side=sides.indexOf(f)},overhang:noop,solid:noop,glass:noop,
    face:(x,y,z,w)=>panes[side].push({x,y,z,w}),
    box:(x,y,z,w,h,d)=>{if(w>3&&d>1.2&&h<.4)hoods[side].push(y)}
  };
  const facade=groveFacade(T,m,{windows:Array(12).fill([])},{art:{brand:[0,0,1,1]}},null,
    {plinth:4.83,pitch:3.025,roof:()=>33.365,windowBay:noop,plane:noop});
  facade.corner(...sides,9);
  for(const i of [0,1]){
    assert.equal(panes[i].length,27);
    assert.equal(hoods[i].length,6);
    for(let j=1;j<5;j++)assert.ok(Math.abs(hoods[i][j]-hoods[i][j-1]-6.05)<.01);
  }
  for(let k=0;k<9;k++){
    const [[x,z],[a,b]]=sides.map((f,i)=>{
      const p=panes[i][k*3];
      assert.ok(p.z>.5);
      return f.xy(p.x+(i?1:-1)*p.w/2,p.z);
    });
    assert.ok(Math.hypot(x-a,z-b)<.04,'open corner on floor '+(k+1));
  }
});
