import test from 'node:test';
import assert from 'node:assert/strict';
import {inside,toPts,area,closest} from '../src/geom.js';
import {stops,more} from '../src/map.js';
import {lab,lifeDoor,bioDoor,lifeLevel,landing,lifeRings,lightwell,
  northHall,southHall,crownTrees,courtCars,courtBays,court} from '../src/landmarks/life-plan.js';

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

test('Both directory stops face their own entrance across car park 18',()=>{
  for(const [name,frame] of [['Life Sciences',lifeDoor],['Biosciences Building',bioDoor]]){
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
