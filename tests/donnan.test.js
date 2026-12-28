import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {Grid,area,inside,toPts} from '../src/geom.js';
import {exterior,line} from '../src/landmarks/exterior.js';
import {openPassages,streetName} from '../src/streets.js';
import {donnan} from '../src/landmarks/donnan.js';
import {donnanYard} from '../src/landmarks/donnan-yard.js';
import {front,groveBank,labs,nurseryId,nursery,nurseryDrive,driveHead,ribbon,roadCars,southGroveTrees,vans,yard,yardCars} from '../src/landmarks/donnan-plan.js';

const data=openPassages(JSON.parse(readFileSync('data/liverpool.json','utf8')));
const at=front.xy;

test('Grove Street has two light wells between the gable, balcony and north joint',()=>{
  const blocks=data.buildings.filter(b=>b.id==='w42729158');
  assert.equal(blocks.length,3);
  for(const {ring,h} of labs){
    assert.ok(area(ring)>450);
    assert.deepEqual(toPts(blocks.find(b=>b.h===h).rings[0]),ring);
  }
  const contains=(u,d)=>labs.some(({ring})=>inside([ring],...at(u,d)));
  for(const u of [18,30,45,69,75,91]){
    assert.ok(!contains(u,-1.6));
    assert.ok(contains(u,-3.1));
  }
  assert.ok(contains(59,-1.5)&&contains(9,-1.5));
  assert.ok(data.buildings.find(b=>b.id===nurseryId).h<6);
  assert.ok(!inside([data.edge],372.1,354.9),'the clearing beyond the east pavement is scenery');
  for(const [x,z] of southGroveTrees){
    assert.ok(!inside([nursery],x,z)&&!labs.some(({ring})=>inside([ring],x,z)),'tree in a wall at '+[x,z]);
  }
});

test('The nursery drive continues along the mapped line through the bank',()=>{
  const end=nurseryDrive.xy(nurseryDrive.len,0);
  const route=data.paths.find(({p})=>p.at(-2)===396.1&&p.at(-1)===241.6);
  assert.ok(route);
  assert.ok(Math.hypot(end[0]-route.p.at(-2),end[1]-route.p.at(-1))<.01);
  for(const [x,z] of southGroveTrees)assert.ok(!inside([driveHead],x,z));
  for(let i=1;i<nurseryDrive.len;i+=.5)for(const d of [-2.2,0,2.2]){
    const p=nurseryDrive.xy(i,d);
    assert.ok(!inside([nursery],...p)&&inside([driveHead],...p));
    assert.ok(Math.abs(groveBank(...p)-groveBank(...nurseryDrive.xy(i-.5,d)))<.07);
  }
});

test('The two parallel rows leave both through lanes open and avoid the entrance',()=>{
  const road=ribbon(1,2);
  for(const [x,z,a] of roadCars){
    const axis=line([x,z],[x+Math.cos(a),z-Math.sin(a)]);
    for(const u of [-2.22,2.22])for(const d of [-.93,.93]){
      const [p,q]=axis.xy(u,d);
      assert.ok(inside([road],p,q));
      const offset=(p-334.7)*Math.sin(front.angle)+(q-322.5)*Math.cos(front.angle);
      assert.ok(offset<5||offset>11);
      if(offset<5)assert.ok(q<315);
    }
    for(const [u,d] of vans){
      const [p,q]=at(u,d);
      assert.ok(Math.hypot(x-p,z-q)>4.97);
    }
  }
  for(const [x,z] of yardCars)assert.ok(inside([yard],x,z));
  assert.ok(groveBank(...at(0,27))>groveBank(...at(0,16)));
  assert.equal(groveBank(...at(0,8)),0);
});

test('Rendered roofs, railings and barrier share the collision plan and leave both footways open',()=>{
  const paint=new T.MeshBasicMaterial(),mat={brick:paint,paint,panes:paint,soft:paint};
  const grid=new Grid(4),m=exterior(T,{grid},mat);
  donnan(T,m,mat);
  donnanYard(T,m,mat,{bed(){},patch(){}});
  const down=(x,z)=>new T.Raycaster(new T.Vector3(x,40,z),new T.Vector3(0,-1,0))
    .intersectObject(m.root,true)[0]?.point.y;
  for(const [u,d,h] of [[8,-9,21.47],[-23,-35,16.39],[51,-12,13.65]]){
    const y=down(...at(u,d));
    assert.ok(y>h-.31&&y<h+5,'roof height '+y);
  }
  const blocked=(x,z)=>grid.at(x,z).some(b=>b.base<1.8&&inside(b.rings,x,z));
  for(const [u,d] of [[35,-.14],[80,-.14],[-5,-4.1],[-23,-.22]])assert.ok(blocked(...at(u,d)));
  for(const d of [1.25,14.56])for(let u=-27;u<=104;u+=.4){
    const [x,z]=at(u,d);
    assert.equal(streetName(x,z),'Grove Street');
    assert.ok(!blocked(x,z),'footway obstruction at '+[x,z]);
  }
  assert.ok(!blocked(...at(-5,1.19)));
});
