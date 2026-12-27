import test from 'node:test';
import assert from 'node:assert/strict';
import {inside,toPts,area,closest} from '../src/geom.js';
import {stops,more} from '../src/map.js';
import {lab,lifeDoor,bioDoor,duncanDoor,rossDoor,formA,rossBays,gateSetts,innerDrive,entranceLane,lifeLevel,landing,lifeRings,lightwell,
  northHall,southHall,lifeVolumes,crownTrees,courtCars,courtBays,court} from '../src/landmarks/life-plan.js';

const rings=lifeRings.map(toPts);
test('Car Park 18 paving stays outside the Crown Street kerb through the bend',()=>{
  const path=[[141.7,-174.5],[202,-87.7],[225.4,-52.6],[264,15]];
  for(let i=0;i<court.length;i++){
    const [x,z]=court[i],[X,Z]=court[(i+1)%court.length];
    for(let j=0;j<100;j++){
      const u=x+(X-x)*j/100,v=z+(Z-z)*j/100;
      for(let k=1;k<path.length;k++)assert.ok(closest(u,v,...path[k-1],...path[k])[2]>=4**2);
    }
  }
});

test('The two Crown Street theatres and lower wing leave the lightwell open',()=>{
  for(const points of [northHall,southHall]){
    const u=points.reduce((sum,p)=>sum+p[0],0)/points.length;
    const v=points.reduce((sum,p)=>sum+p[1],0)/points.length;
    assert.ok(inside(rings,...lab.xy(u,v)));
  }
  assert.ok(area(rings[0])>0 && area(lightwell)<0);
  for(const [x,z] of [[-18.3,3.2],[28,24],[30,40.7],[5,26]])
    assert.ok(!inside(rings,...lab.xy(x,z)));
  for(const [x,z] of [[8,26],[51,28],[29,34],[29,8]])
    assert.ok(inside(rings,...lab.xy(x,z)));
});

test('All four directory stops face their entrance across Car Park 18',()=>{
  for(const [name,frame] of [['Life Sciences',lifeDoor],['Biosciences Building',bioDoor],
      ['William Henry Duncan Building',duncanDoor],['Ronald Ross Building',rossDoor]]){
    const [a,b]=frame.xy(0,0);
    const [,x,z,yaw]=[...stops,...more].find(([n])=>n===name);
    const d=Math.hypot(x-a,z-b);
    assert.ok(d>6 && d<12);
    assert.ok(Math.hypot(x-d*Math.sin(yaw)-a,z-d*Math.cos(yaw)-b)<.2);
    assert.ok(!inside(rings,x,z));
    for(const [u,v] of [...courtCars,...crownTrees])assert.ok(Math.hypot(x-u,z-v)>2.55);
  }
});
test('The entrance slope reaches both leaves and the adjacent card door',()=>{
  for(const x of [-.78,0,.78,-1.36]){
    let y=landing;
    for(let j=1;j<=113;j++){
      const next=lifeLevel(...lifeDoor.xy(x,j*.05-1e-6));
      assert.ok(next<=y && y-next<.002);
      if(j<=45)assert.equal(next,landing);
      y=next;
    }
    assert.ok(Math.abs(y-.044)<.00001);
  }
  assert.equal(lifeLevel(...lifeDoor.xy(0,6)),undefined);
  assert.equal(lifeLevel(...lifeDoor.xy(4.3,2)),undefined);
});
test('Cars and trunks leave the full length of the laboratory footpath clear',()=>{
  assert.ok(courtBays.length>0);
  for(let x=3;x<50;x+=.25){
    const [X,Z]=lab.xy(x,-1.96);
    for(const [a,b] of crownTrees)assert.ok(Math.hypot(a-X,b-Z)>1);
    for(const [a,b] of courtCars)assert.ok(Math.hypot(a-X,b-Z)>3);
  }
});

test('Research entrances and the walk past Form A stay on the continuous paved court',()=>{
  for(const door of [rossDoor,duncanDoor]){
    for(let i=1;i<=9;i++)assert.ok(inside([court],...door.xy(0,i)));
  }
  for(const [x,z] of [formA,[231,-99],[232,-113],[229,-125],[233,-125],[230,-132],[224,-147]]){
    assert.ok(inside([court],x,z));
    for(const [a,b] of [...courtCars,...crownTrees])assert.ok(Math.hypot(a-x,b-z)>2.5);
  }
});
test('The Ross row faces across its bays and the Duncan terrace stays clear',()=>{
  for(const [x,z] of courtCars)assert.ok(x<212||x>230||z< -105||z> -87);
  const frame=rossBays,n=7,step=2.68,v=2.52,count=5;
  {
    let used=0;
    for(let i=0;i<n;i++){
      const [x,z]=frame.xy((i+.5)*step,v);
      const at=courtCars.filter(([a,b])=>Math.hypot(a-x,b-z)<1);
      assert.ok(at.length<=1);
      for(const [a,b,yaw] of at){
        assert.ok(Math.hypot(a-x,b-z)<.01);
        assert.ok(Math.abs(Math.cos(frame.angle-yaw))<.001);
        used++;
      }
      for(const u of [-1.24,1.24])for(const d of [-2.4,2.4])
        assert.ok(inside([court],...frame.xy((i+.5)*step+u,v+d)));
    }
    assert.equal(used,count);
  }
});

test('Granite and warm paving partition the original entrance without overlapping',()=>{
  assert.equal(gateSetts.filter(p=>innerDrive.includes(p)).length,2);
  const surface=r=>Math.abs(area(r));
  assert.ok(Math.abs(surface(entranceLane)-surface(gateSetts)-surface(innerDrive))<1e-6);
  for(let x=229;x<250;x+=.25)for(let z=-85;z< -69;z+=.33){
    const occupied=Number(inside([gateSetts],x,z))+Number(inside([innerDrive],x,z));
    assert.equal(occupied,Number(inside([entranceLane],x,z)));
  }
});

test('Walking under the lecture theatres and rear wing follows the recessed brickwork',()=>{
  const occupied=(x,z,y)=>lifeVolumes.some(({rings,h,minHeight=0})=>
    y>=minHeight&&y<h&&inside(rings.map(toPts),...lab.xy(x,z)));
  for(const [x,z] of [[-16,-9.95],[-11,16.2],[11,40.41]]){
    assert.equal(occupied(x,z,1),false);
    assert.equal(occupied(x,z,5),true);
  }
  for(const [x,z] of [[-13,-3],[-10,11],[-10,3],[3,7],[12,31]])
    assert.equal(occupied(x,z,1),true);
  for(const y of [1,5,14])assert.equal(occupied(27,22,y),false);
});
