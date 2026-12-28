import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {area,Grid,inside,toPts} from '../src/geom.js';
import {pavements} from '../src/pavements.js';
import {line,exterior} from '../src/landmarks/exterior.js';
import {robinson} from '../src/landmarks/robinson.js';
import {apron,approach,chemistryId,clinicDrive,clinicCars,courtTrees,cutting,garden,
  joint,labFrame,labParts,lawn,northLab,serviceId,splitChemistry,tables,yardGate} from '../src/landmarks/grove-court-plan.js';
import {crownPaths,crownLawns} from '../src/landmarks/crown-garden-plan.js';
import {more,stops} from '../src/map.js';

const data=JSON.parse(readFileSync('data/liverpool.json','utf8'));
const building=id=>data.buildings.find(b=>b.id===id);
const parts=splitChemistry(building(chemistryId));
const footprints=parts.map(b=>toPts(b.rings[0]));
const contains=(rings,x,z)=>rings.some(r=>inside([r],x,z));

test('The stepped laboratory meets the original south wall and leaves both courts open',()=>{
  assert.equal(parts.length,4);
  for(const r of footprints)assert.ok(area(r)>1);
  assert.deepEqual(footprints[0].slice(1),toPts(building(chemistryId).rings[0]).slice(9));
  assert.deepEqual(footprints[0][0],joint);
  assert.deepEqual(footprints[0].at(-1),northLab.at(-1));
  assert.deepEqual(footprints[1],northLab);
  for(const p of [[303,198],[313,159],[330,156],[318,201],...tables,...yardGate])
    assert.ok(!contains(footprints,...p),'open area '+p);
  for(const p of [[298,177],[299,155],[301,164],[337,169],[333,195],[298,217],[337,228]])
    assert.ok(contains(footprints,...p),'wall missing at '+p);
  for(const p of tables)assert.ok(inside([lawn],...p));
  for(const p of [[317,158],[339,150]])assert.ok(inside([apron],...p));
});

test('Grove Walk and Chemistry Garden destinations stay on the public side of the gate',()=>{
  const publicGround=[...crownPaths.map(([,,r])=>r),garden,approach];
  for(const title of ['Crown Place · Grove Walk','Grove Street · Chemistry gate','Chemistry Garden']){
    const [,x,z]=[...more,...stops].find(([name])=>name===title);
    assert.ok(contains(publicGround,x,z),title+' misses the approach');
    assert.ok(!contains([...crownLawns,...footprints,cutting],x,z),title+' falls inside an obstacle');
    assert.ok(courtTrees.every(([u,v])=>Math.hypot(u-x,v-z)>1));
  }
});

test('The practice parking bays contain whole cars and keep clear of the railway and trees',()=>{
  const bays=clinicCars.map(([x,z,a])=>line([x,z],[x+Math.cos(a),z-Math.sin(a)]));
  for(const [i,bay] of bays.entries()){
    for(const u of [-2.23,0,2.23])for(const v of [-.92,0,.92]){
      const [x,z]=bay.xy(u,v);
      assert.ok(inside([clinicDrive],x,z),'vehicle '+i+' outside hardstanding at '+x+','+z);
      assert.ok(!inside([cutting],x,z));
      for(const [X,Z] of courtTrees)assert.ok(Math.hypot(X-x,Z-z)>1);
    }
  }
  for(const p of courtTrees)assert.ok(!contains([...footprints,cutting],...p),'tree at '+p);
});

test('The rendered laboratory has a continuous roof, with separate flues and no slab across the garden',()=>{
  const paint=new T.MeshBasicMaterial(),materials={paint,brick:paint,panes:paint};
  const model=exterior(T,{grid:new Grid()},materials);
  robinson(T,model,materials,paint,toPts(building(serviceId).rings[0]));
  const down=(x,z)=>{
    const ray=new T.Raycaster(new T.Vector3(x,40,z),new T.Vector3(0,-1,0));
    return ray.intersectObject(model.root,true)[0]?.point.y;
  };
  for(const [i,[,,h]] of labParts.entries()){
    const y=down(...[[295,176],[299,156],[301,163]][i]);
    assert.ok(y>=h-.26&&y<=h+6,'roof '+i+' at '+y);
  }
  for(const p of tables)assert.equal(down(...p),undefined);
  for(const p of [[302.5,114.2],[309.4,112],[309,117.7],[302.7,120]])assert.ok(down(...p)>5);
  assert.ok(down(316,124)<4);
});

test('Grove Street has two projecting ends, nine inset bays and a protected lightwell',()=>{
  const grid=new Grid(),paint=new T.MeshBasicMaterial(),mat={paint,brick:paint,panes:paint};
  const walks=pavements(()=>0),model=exterior(T,{grid,walks},mat),at=labFrame.xy;
  robinson(T,model,mat,paint,toPts(building(serviceId).rings[0]));
  const blocks=(x,z)=>grid.at(x,z).some(b=>b.base<1&&inside(b.rings,x,z));
  const [x0,z0]=at(0,0),[x1,z1]=at(0,1);
  const depth=(u,y)=>{
    const [x,z]=at(u,-2);
    const ray=new T.Raycaster(new T.Vector3(x,y,z),new T.Vector3(x1-x0,0,z1-z0));
    return ray.intersectObject(model.root,true)[0].distance-2;
  };
  for(const [start,end,n,pitch,d] of [[3.42,16.96,4,2.89,0],[16.96,45.5,9,2.93,2.62],[45.5,labFrame.len,4,2.89,0]]){
    for(let j=0;j<n;j++){
      const u=(start+end)/2+(j-(n-1)/2)*pitch;
      assert.ok(depth(u+.36,6.57)>d+.15,'recessed glass at '+u);
      assert.ok(Math.abs(depth(u,8.57)-d)<.03,'brickwork at '+u);
      if(j+1<n)assert.ok(Math.abs(depth(u+pitch/2,6.57)-d)<.03,'pier at '+u);
    }
  }
  assert.ok(!inside([northLab],...at(30,1))&&blocks(...at(30,1)));
  assert.ok(blocks(...at(2.35,.923)),'north service handrail');
  let ground=.064;
  for(const s of [2.505,2.206,1.907,1.608,1.309,.57]){
    const p=at(3.42-s,1.756),y=walks.level(...p,.064);
    assert.ok(!blocks(...p)&&y>ground&&y-ground<.2,'clear service stair at '+p);
    const down=new T.Raycaster(new T.Vector3(p[0],2,p[1]),new T.Vector3(0,-1,0));
    assert.ok(Math.abs(down.intersectObject(model.root,true)[0].point.y-y)<.005);
    ground=y;
  }
  for(let u=3;u<59;u++)assert.ok(!blocks(...at(u,-1.36)),'pavement at '+u);
  const [,x,z]=[...more,...stops].find(([name])=>name==='Robert Robinson · Grove Street');
  assert.ok(!contains(footprints,x,z)&&!blocks(x,z));
});
