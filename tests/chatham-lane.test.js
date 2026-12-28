import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {Grid,inside,toPts} from '../src/geom.js';
import {driving} from '../src/driving.js';
import {exterior} from '../src/landmarks/exterior.js';
import {crownIds} from '../src/landmarks/crown-place.js';
import {crownLawns,crownPaths} from '../src/landmarks/crown-garden-plan.js';
import {chatham,mouth,posts,chathamCars,entryScooters,gates,aisle,bays} from '../src/landmarks/chatham-lane-plan.js';
import {section,laneSurface,grade,inLane,lip,end,recess,station} from '../src/landmarks/chatham-grade.js';
import {pavements} from '../src/pavements.js';
import {chathamLane,entryPaving} from '../src/landmarks/chatham-lane.js';

test('sound on the recessed lane follows the tarmac, planted strip and paved court',()=>{
  const walks=pavements(()=>0);
  for(const type of ['asphalt','court','check','soil'])laneSurface(T,walks,type);
  assert.equal(walks.finishAt(...chatham.xy(32,0)),'asphalt');
  assert.equal(walks.finishAt(...chatham.xy(16,-2.2)),'mulch');
  assert.equal(walks.finishAt(...chatham.xy(69,0)),'stone');
  assert.equal(walks.finishAt(...chatham.xy(54,20)),undefined);
});

test('Chatham Street hands over to the chequered forecourt before the four posts',()=>{
  const paving=(u,v)=>{
    const p=chatham.xy(u,v);
    const surfaces=crownPaths.filter(([,,r])=>inside([r],...p));
    assert.ok(surfaces.length,'gap at '+[u,v]);
    return surfaces.sort((a,b)=>b[1]-a[1])[0][0];
  };
  for(const v of [-1,.16,1.4,2.9]){
    for(let u=mouth.end+.05;u<62.85;u+=.23)assert.equal(paving(u,v),'asphalt');
    const seam=71.4+(4.35-v)*1.47/6.47;
    assert.equal(paving(seam-.05,v),'court');
    assert.equal(paving(seam+.05,v),'check');
  }
  assert.equal(posts.length,4);
  for(const [i,p] of posts.entries()){
    if(i)assert.ok(Math.hypot(p[0]-posts[i-1][0],p[1]-posts[i-1][1])>1.75);
    assert.ok(crownPaths.some(([type,,r])=>type==='check'&&inside([r],...p)));
    assert.ok(!crownLawns.some(r=>inside([r],...p)));
  }
});

test('The gated aisle keeps a walking route, drop-off and access bay clear',()=>{
  const grid=new Grid(),paint=new T.MeshBasicMaterial();
  const m=exterior(T,{grid},{paint,decals:paint,soft:paint,art:{text:()=>[0,0,1,1]}});
  chathamLane(m,{art:{},bed(){},lamp(x,z){m.obstacle(x,z,.16,.16,6)}});
  const data=JSON.parse(readFileSync('data/liverpool.json','utf8'));
  const walls=data.buildings.filter(b=>crownIds.includes(b.id)).map(b=>b.rings.map(toPts));
  const blocked=(x,z)=>walls.some(w=>inside(w,x,z))||crownLawns.some(r=>inside([r],x,z))||
    grid.at(x,z).some(b=>inside(b.rings,x,z));
  for(const [x,z,a,i] of chathamCars)m.local(x,z,a,()=>{
    const length=i%3===0?3.9:4.43;
    for(const s of [-1,1])for(const t of [-1,1]){
      const p=new T.Vector3(s*length/2,0,t*.91).applyMatrix4(m.matrix);
      assert.ok(!blocked(p.x,p.z),'parked car at '+[x,z]);
    }
    m.obstacle(0,0,length,1.82,1.57);
  });
  for(const [u,v,end] of gates)assert.ok(blocked(...chatham.xy(u,(v+end)/2)));
  for(let u=mouth.end;u<32;u+=.18){
    // The east handrail crosses the recess. Use the opening beside the
    // planting to reach the hoops and the service doors.
    if(u<27)assert.ok(!blocked(...chatham.xy(u,-4.78)),u);
    // The north-west wall steps back just before the planted island.
    const west=5.21+1.65*Math.max(0,Math.min(1,(u-19.85)/3.4));
    for(const v of [west-.38,west+.38])assert.ok(!blocked(...chatham.xy(u,v)),[u,v].join(', '));
  }
  assert.ok(blocked(...chatham.xy(10.48,-4.7)));
  assert.ok(blocked(...chatham.xy(15,4.4)));
  for(let v=-4.72;v<0;v+=.1)assert.ok(!blocked(...chatham.xy(11.19,v)));
  for(let u=28;u<76;u+=.17)for(const v of [.45,.97,1.42])
    assert.ok(!blocked(...chatham.xy(u,v)),'aisle at '+[u,v]);
  for(let v=-6.1;v<0;v+=.14)for(let u=bays[aisle-1]+.1;u<bays[aisle+1];u+=.22)
    assert.ok(!blocked(...chatham.xy(u,v)));
});

function gateFixture(){
  const buildings={grid:new Grid(),shift:()=>3};
  const m=exterior(T,buildings,{paint:new T.MeshBasicMaterial()});
  chathamLane(m,{art:{},bed(){},lamp(){}});
  const arms=m.root.children.filter(mesh=>mesh.userData.mobile);
  assert.equal(arms.length,2);
  const pos=new T.Vector3(),state={speed:0,yaw:chatham.angle};
  const lift=(dt,ride)=>{for(const tick of buildings.parkingArms)tick(dt,pos,state,ride)};
  const blocked=(u,v)=>{
    const p=chatham.xy(u,v);
    return buildings.grid.at(...p).some(b=>inside(b.rings,...p));
  };
  return {buildings,arms,pos,state,lift,blocked};
}

test('Each Chatham arm lifts from its own hinge, waits for a parked car and closes again',()=>{
  const {arms,pos,state,lift,blocked}=gateFixture();
  const ride={kind:'car',point:new T.Vector3()};
  function wait(n,u,v,activity){
    const [x,z]=chatham.xy(u,v);
    pos.set(x,3+grade(u,v),z);
    state.activity=activity;
    if(activity==='car')ride.point.copy(pos);
    for(let i=0;i<n;i++)lift(1/60,activity==='car'?ride:null);
  }
  for(const [i,[u,v,end]] of gates.entries()){
    const lane=(v+end)/2,arm=arms[i],pivot=arm.position.clone();
    assert.ok(Math.abs(pivot.y-(3+grade(u,v)+.993))<1e-6);
    for(const kind of [null,'bike','scooter'])wait(90,u+3,lane,kind);
    state.speed=15.6;
    wait(90,u-17,lane,'car'); // Crossing the drive, travelling parallel to the arm.
    state.speed=0;
    wait(90,u+3,end+Math.sign(end-v)*1.8,'car');
    assert.equal(arm.rotation.z,0);
    assert.ok(blocked(u,lane));
    wait(24,u+3,lane,'car');
    assert.ok(arm.rotation.z>0&&arm.rotation.z<Math.PI/2);
    assert.ok(arm.localToWorld(new T.Vector3(2,0,0)).y>pivot.y+1);
    assert.ok(blocked(u,lane));
    wait(50,u+3,lane,'car');
    assert.equal(arm.rotation.z,Math.PI/2);
    assert.equal(arms[1-i].rotation.z,0);
    assert.ok(!blocked(u,lane)&&blocked(u,v));
    wait(100,u,lane,'car');
    wait(180,u+12,lane,null);
    assert.equal(arm.rotation.z,Math.PI/2);
    wait(65,u+15,lane,'car');
    assert.ok(arm.rotation.z>0&&arm.rotation.z<Math.PI/2);
    wait(110,u+15,lane,'car');
    assert.equal(arm.rotation.z,0);
    assert.deepEqual(arm.position,pivot);
    assert.ok(blocked(u,lane));
  }
});

test('Cars clear both arms at full speed and in reverse without hitting an invisible wall',()=>{
  for(const [u,v,end] of gates)for(const reverse of [false,true]){
    const {buildings,pos,state,lift}=gateFixture();
    const height=(x,z)=>3+grade(...station(x,z));
    const drive=driving(buildings,null,height,pos,state);
    const car={kind:'car',width:.91,length:2.21,point:new T.Vector3(),
      pickup(){},place(p){this.point.copy(p)}};
    const sign=Math.sign(end-v),lane=(v+end)/2;
    const [x,z]=chatham.xy(u+sign*19,lane);
    const yaw=chatham.angle+sign*(reverse?-1:1)*Math.PI/2;
    drive.enter(car,{x,y:height(x,z),z,yaw});
    const speed=state.speed=reverse?-5:15.6;
    const keys=new Set([reverse?'KeyS':'KeyW']);
    for(let i=0;i<25*60/Math.abs(speed);i++){
      lift(1/60,car);
      drive.update(1/60,keys);
      assert.equal(state.speed,speed);
    }
    assert.ok((station(pos.x,pos.z)[0]-u)*sign< -5.9);
  }
});

test('The checkerboard walk rises beside the rail and returns to the forecourt',()=>{
  const walks=pavements(()=>0),paint=new T.MeshBasicMaterial();
  const m=exterior(T,{walks,grid:new Grid()},{paint});
  entryPaving(T,m,{court:paint,check:paint,patch(){},decals:paint,art:{}});
  const height=(u,v)=>walks.level(...chatham.xy(u,v),.041);
  for(const v of [4.75,5.4,5.9]){
    assert.ok(height(10.62,v)<.055);
    assert.ok(Math.abs(height(15,v)-.135)<.001);
    assert.ok(height(22.35,v)<.055);
    for(let u=10.7;u<22.36;u+=.1)
      assert.ok(Math.abs(height(u,v)-height(u-.1,v))<.008);
  }
  assert.equal(height(15,3.97),.041);
  assert.equal(walks.level(...chatham.xy(8.71,-3.1),0),.057);
  assert.equal(walks.level(...chatham.xy(8.62,5.7),0),.057);
  assert.equal(walks.level(...chatham.xy(27,7),0),.041);
  assert.equal(walks.level(...chatham.xy(74,1),0),.049);
});

test('Crown Place scooters sit against the wall, clear of the dropped crossing',()=>{
  const data=JSON.parse(readFileSync('data/liverpool.json','utf8'));
  const walls=data.buildings.filter(b=>crownIds.includes(b.id)).map(b=>b.rings.map(toPts));
  assert.equal(entryScooters.length,8);
  for(const [x,z,yaw] of entryScooters){
    for(const side of [-1,1])for(const end of [-1,1]){
      const p=new T.Vector3(end*.6,0,side*.24).applyAxisAngle(new T.Vector3(0,1,0),yaw);
      const X=x+p.x,Z=z+p.z;
      assert.ok(walls.every(r=>!inside(r,X,Z)));
      const v=(X-245.3)*Math.sin(chatham.angle)+(Z-32)*Math.cos(chatham.angle);
      assert.ok(v>7.42,'on the ramp');
      assert.ok(Z>45.7-(X-112.9)*15.9/154.3+6.5,'on the through footway');
    }
  }
});

test('The driveway, lower cycle area and bays have continuous tyre and foot contacts',()=>{
  const walks=pavements(()=>0);
  for(const type of ['court','check','asphalt'])laneSurface(T,walks,type);
  const height=(u,v)=>walks.level(...chatham.xy(u,v),-1);
  for(const [u,east,centre,west] of section){
    for(const [v,h] of [[mouth.east+.001,east],[1.36,centre],[mouth.west-.001,west]])
      assert.ok(Math.abs(height(u,v)-h)<.001,[u,v,h]);
  }
  for(const v of [-6.71,-5,-1.42,1.36,3.78]){
    const start=v<mouth.east?mouth.end:lip;
    assert.ok(height(33,v)<-.6);
    for(let u=start+.05;u<end;u+=.05){
      assert.ok(inLane(...chatham.xy(u,v)));
      assert.ok(Math.abs(height(u,v)-height(u-.05,v))<.025,[u,v]);
    }
    assert.ok(height(end,v)>.04);
    assert.ok(!inLane(...chatham.xy(end+.1,v)));
  }
  assert.ok(Math.abs(height(12,-4.78)-recess-.018)<.001);
  assert.ok(height(12,-4.78)<height(12,1.36)-.6);
  assert.ok(!inLane(...chatham.xy(12,4.65)));
  assert.ok(!inLane(...chatham.xy(10,-4.78)));
  assert.ok(grade(28,-3.81)<grade(28,3.04));
});
