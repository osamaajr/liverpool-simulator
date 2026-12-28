import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {inside,toPts,Grid} from '../src/geom.js';
import {exterior} from '../src/landmarks/exterior.js';
import {practiceId,veterinaryPractice} from '../src/landmarks/grove-practice.js';
import {smith,section,smithBank,bank,garageBed,groveLamps,smithRoad,elmRoad,green,smithFootway,smithBays,practiceBays,groveStops,
  driveNorth,driveSouth,driveMouth,stopArea} from '../src/landmarks/smithdown-plan.js';
import {clinicDrive,practiceDoors,bays,accessible,bayWidth,bayDepth,aisle,front,clinicCars,serviceCars,yardApron} from '../src/landmarks/grove-court-plan.js';
import {villageTrees,villageFloor} from '../src/landmarks/paddington-plan.js';
import {streetName} from '../src/streets.js';

test('Smithdown Lane parking leaves both footways and the full carriageway clear',()=>{
  for(const [row,v] of [[smithBays,-4.29],[practiceBays,4.44]]){
    for(const [i,u] of row.entries()){
      if(i)assert.ok(u-row[i-1]>4.65);
      for(const a of [-2.25,2.25])for(const b of [-.93,.93]){
        assert.ok(inside([smithRoad],...smith.xy(u+a,v+b)));
        assert.ok(Math.abs(v+b)>3.3);
      }
    }
  }
  for(let u=6;u<59;u++){
    const p=smith.xy(u,6.83);
    assert.ok(inside([smithFootway],...p)&&!inside([green],...p)&&!inside([smithRoad],...p));
    for(const side of [-1,1])assert.ok(!villageTrees.some(([x,z])=>{
      const [a,b]=smith.xy(u,6.83*side);
      return Math.hypot(x-a,z-b)<.9;
    }));
  }
  for(const u of [4,64,70,81,106,141])assert.equal(streetName(...smith.xy(u,0)),'Smithdown Lane');
});

test('Grove Street narrows through staggered stops with room to pass a bus on either side',()=>{
  assert.ok(groveStops[0].end<groveStops[1].start);
  for(const stop of groveStops){
    const {x,z,side,start,end}=stop;
    const [,west,,,east]=section(z);
    for(const [u,v] of groveLamps)assert.ok(Math.abs(u-x)>1.03||Math.abs(v-z)>2.79);
    assert.ok(side>0?west-x>.75:x-east>.75);
    assert.ok(!inside([stopArea(stop)],x,z));
    for(let u=start;u<=end;u+=.25){
      const [,w,l,r,e]=section(u);
      assert.ok((side>0?l-w:e-r)-2.94>2.59);
      assert.equal(streetName((l+r)/2,u),'Grove Street');
    }
  }
  for(let z=54;z<217;z++){
    const [,w,l,r,e]=section(z);
    assert.ok(l-w>3.32&&l<=r&&e-r>3.32);
  }
});

test('Elm Grove has an uninterrupted carriageway through to the give-way lines',()=>{
  for(let u=65;u<73;u++)for(let v=-8;v<0;v+=.25){
    const p=smith.xy(u,v);
    assert.ok(inside([smithRoad],...p)||inside([elmRoad],...p));
  }
});

test('The practice access flares from the end of the drive to the lane',()=>{
  assert.deepEqual(driveNorth[0],clinicDrive[13]);
  assert.deepEqual(driveSouth[0],clinicDrive[14]);
  for(let v=3.4;v<11.4;v+=.25){
    for(const u of [104.4,105.85,107.55])assert.ok(inside([driveMouth],...smith.xy(u,v)));
  }
  for(const [x,z] of villageTrees){
    assert.ok(!inside([driveMouth],x,z)&&!inside([clinicDrive],x,z),'tree on drive at '+x+', '+z);
    assert.ok(!inside([smithRoad],x,z),'tree in lane at '+x+', '+z);
  }
  for(const [x,z] of garageBed)assert.ok(!inside([smithRoad],x,z));
});

test('The practice has three separate roof planes and a covered reception',()=>{
  const data=JSON.parse(readFileSync('data/liverpool.json','utf8'));
  const footprint=toPts(data.buildings.find(b=>b.id===practiceId).rings[0]);
  const material=new T.MeshBasicMaterial(),tile=[0,0,1,1];
  const mat={paint:material,brick:material,timber:material,panes:material,decals:material,soft:material,art:{text:()=>tile}};
  const m=exterior(T,{grid:new Grid(16)},mat);
  veterinaryPractice(T,m,mat,{rings:[footprint]},{cedar:material,zinc:material,logo:tile,entrance:tile,desk:tile,welcome:tile,automatic:tile,material});
  const down=(x,z)=>new T.Raycaster(new T.Vector3(x,20,z),new T.Vector3(0,-1,0))
    .intersectObject(m.root,true)[0]?.point.y;
  for(let z=83;z<130;z++)for(let x=370;x<393;x++)
    if(inside([footprint],x,z))assert.ok(down(x,z)>3.28,'roof gap at '+x+', '+z);
  assert.ok(down(381,102)+.9<down(381,89));
  assert.ok(down(381,102)+.9<down(381,120));
  assert.ok(down(374,120)>down(388,120));
  // The door is near the glazed corner beneath the deep roof. The old
  // central canopy extended over the first accessible parking space.
  const [x,z]=practiceDoors;
  assert.ok(down(x-.23,z+.85)>4.6);
  const fromBelow=new T.Raycaster(new T.Vector3(x-.23,1.6,z+.85),new T.Vector3(0,1,0));
  const underside=fromBelow.intersectObject(m.root,true)[0]?.point.y;
  assert.ok(underside>3&&underside<3.4);
  assert.ok(!(down(381,127.8)>3));
});

test('Both accessible spaces fit the forecourt and leave the side and rear aisles clear',()=>{
  assert.equal(accessible.length,2);
  assert.deepEqual([bayWidth,bayDepth,aisle],[2.52,4.8,1.3]);
  assert.ok(Math.abs(accessible[1]-accessible[0]-bayWidth-aisle)<.001);
  for(const u of accessible){
    for(const x of [u-aisle+.01,u+bayWidth-.01])for(const z of [front+.01,front+bayDepth+aisle])
      assert.ok(inside([clinicDrive],...bays.xy(x,z)));
    for(const [x,z,a] of clinicCars){
      const dx=x-bays.xy(0,0)[0],dz=z-bays.xy(0,0)[1];
      const i=dx*Math.cos(bays.angle)-dz*Math.sin(bays.angle);
      const j=dx*Math.sin(bays.angle)+dz*Math.cos(bays.angle);
      const t=a-bays.angle;
      assert.ok(i-2.24*Math.abs(Math.cos(t))-.92*Math.abs(Math.sin(t))>u+bayWidth||
        j-2.24*Math.abs(Math.sin(t))-.92*Math.abs(Math.cos(t))>front+bayDepth+aisle);
    }
  }
});

test('Service cars fit the turning head clear of the practice walls',()=>{
  const data=JSON.parse(readFileSync('data/liverpool.json','utf8'));
  const walls=toPts(data.buildings.find(b=>b.id===practiceId).rings[0]);
  for(const [x,z,a] of serviceCars){
    for(const u of [-2.23,0,2.23])for(const v of [-.92,.92]){
      const X=x+u*Math.cos(a)+v*Math.sin(a),Z=z-u*Math.sin(a)+v*Math.cos(a);
      assert.ok(inside([yardApron],X,Z));
      assert.ok(!inside([walls],X,Z));
    }
  }
});

test('The grassy rise stays inside the fork and matches the walkable surface',()=>{
  assert.ok(smithBank(...bank.xy(0,0))>1);
  for(let x=369;x<392;x+=.5)for(let z=49;z<82;z+=.5){
    const y=smithBank(x,z);
    if(y<=.01)continue;
    assert.ok(inside([green],x,z));
    assert.equal(y,villageFloor(x,z));
    assert.ok(Math.abs(y-smithBank(x+.5,z))<.136);
  }
});
