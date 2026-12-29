import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {createAvatar} from '../src/avatar.js';
import {buildCar,rollingCabin,nearbyCars} from '../src/car-cabin.js';
import {grip} from '../src/driver.js';
import {models,buildPerformanceCar,bayFinish} from '../src/performance-cars.js';

const paint=new T.MeshLambertMaterial({vertexColors:true});
const cars=[0,1,2].map(i=>buildCar(paint,0x365379,i,i));
const premium=models.map(model=>buildPerformanceCar(paint,model,model.colours[0]));

test('Special finishes keep the bay length and only replace a minority of regular cars',()=>{
  const found=new Set();
  let count=0;
  for(let i=0;i<400;i++)for(const compact of [true,false]){
    const x=i*2.46,z=32.12;
    const choice=bayFinish(x,z,compact);
    assert.deepEqual(choice,bayFinish(x,z,compact));
    if(!choice)continue;
    assert.equal(choice.model.length,compact?1.94:2.21);
    assert.ok(choice.model.colours.includes(choice.colour));
    found.add(choice.colour);
    count++;
  }
  assert.equal(found.size,8);
  assert.ok(count>40&&count<160);
});

test('Each premium car fits its bay at both distances, with four tyre contact points',()=>{
  for(const {detail,geometry} of premium){
    const {length,height,radius,axle,name,open}=detail.layout;
    assert.equal(detail.glass.attributes.position.count,open?4:24);
    for(const g of [geometry,detail.parked]){
      const {position}=g.attributes,contacts=new Set();
      for(let i=0;i<position.count;i++){
        const x=position.getX(i),y=position.getY(i),z=position.getZ(i);
        assert.ok(y>=-.001&&y<=height+.006&&Math.abs(x)<=length+.055,name);
        assert.ok(Math.abs(z)<1.06,name);
        if(y<.012){
          assert.ok(Math.abs(Math.abs(x)-axle)<radius*.28&&Math.abs(z)>.68,name);
          contacts.add([Math.sign(x),Math.sign(z)].join());
        }
      }
      assert.equal(contacts.size,4,name);
    }
  }
});

test('The roadster rear deck has one painted surface behind both door trims',()=>{
  const {detail,geometry}=premium.find(car=>car.detail.layout.open);
  const {belt,colour}=detail.layout;
  const ray=new T.Raycaster();
  ray.ray.direction.set(0,-1,0);
  for(const shell of [detail.shell,detail.parked,geometry]){
    const body=new T.Mesh(shell,paint);
    for(const side of [-1,1])for(const x of [-1.07,-.87,-.555])for(const z of [.747,.769,.785,.7905]){
      ray.ray.origin.set(x,1.6,side*z);
      const hits=ray.intersectObject(body,false).filter(h=>Math.abs(h.point.y-belt)<.0001);
      assert.equal(hits.length,1,`deck at ${x}, ${side*z}`);
      assert.equal(new T.Color().fromBufferAttribute(shell.attributes.color,hits[0].face.a).getHex(),colour);
    }
  }
});

test('Clear windscreens and different rear tints share the parked body transform',()=>{
  const privacy=new Set();
  for(const detail of cars){
    const {color}=detail.glass.attributes;
    assert.equal(color.count,24);
    for(let i=0;i<color.count;i++)assert.ok(color.getW(i)>0&&color.getW(i)<1);
    assert.ok(color.getW(0)<.25);
    privacy.add(color.getW(8));
    const group=new T.Group(),parked=nearbyCars(group,paint,new T.MeshBasicMaterial(),detail,2);
    parked.add(0,new T.Matrix4().makeRotationX(.1).setPosition(23,4,-78));
    parked.flush(1);
    const [body,panes]=group.children;
    assert.equal(body.instanceMatrix,panes.instanceMatrix);
    assert.equal(panes.count,1);
    parked.flush(0);
    assert.ok(!body.visible&&!panes.visible);
  }
  assert.equal(privacy.size,3);
});

test('Drivers clear the roof and underbody and keep both hands on the turning wheel',()=>{
  for(const spec of ['male','female',{height:110,build:140,hair:'Bun'},{height:90,build:80}]){
    const {rig,pose}=createAvatar(spec);
    rig.rotation.y=-Math.PI/2;
    const group=new T.Group(),car=rollingCabin(group,paint);
    for(const detail of [...cars,...premium.map(v=>v.detail)]){
      car.load(detail);
      const wheel=group.children.find(c=>c.geometry===detail.wheel);
      rig.position.z=detail.layout.driver;
      assert.ok(rig.position.z>0);
      for(const t of [-1,0,1]){
        pose(1/60,0,t,false,0,'car',detail.layout);
        car.steer(t);
        rig.updateMatrixWorld(true);
        group.updateMatrixWorld(true);
        const body=new T.Box3().setFromObject(rig,true);
        assert.ok(body.max.y<detail.layout.top-.01&&body.min.y>.25,
          JSON.stringify([detail.layout.name,body.min.y,body.max.y,detail.layout.top]));
        for(const s of [-1,1]){
          const arm=rig.getObjectByName(s>0?'rightForearm':'leftForearm');
          const hand=new T.Vector3(0,-.333,0).applyMatrix4(arm.matrixWorld);
          const rim=new T.Vector3(0,0,s*grip).applyMatrix4(wheel.matrixWorld);
          assert.ok(hand.distanceTo(rim)<.001);
        }
      }
      pose(1/60,0,0,false);
      rig.updateMatrixWorld(true);
      assert.ok(new T.Box3().setFromObject(rig,true).max.y>1.51);
    }
  }
});

test('parked interiors and glass follow sloped bays and release vacated visibility bounds',()=>{
  const root=new T.Group(),fleet=nearbyCars(root,paint,new T.MeshBasicMaterial(),cars[0],2);
  const camera=new T.PerspectiveCamera(62,1,.09,100);
  const view=new T.Frustum().setFromProjectionMatrix(camera.projectionMatrix);
  const front=new T.Matrix4().makeRotationY(.35).setPosition(0,0,-20);
  front.elements[1]=.21;
  front.elements[9]=-.14;
  const rear=new T.Matrix4().makeTranslation(0,0,20);
  fleet.add(0,rear);
  fleet.add(1,front);
  fleet.flush(2);
  for(const mesh of root.children){
    assert.ok(mesh.frustumCulled && view.intersectsObject(mesh));
    const point=new T.Vector3(),matrix=new T.Matrix4(),p=mesh.geometry.attributes.position;
    for(let slot=0;slot<mesh.count;slot++){
      mesh.getMatrixAt(slot,matrix);
      for(let i=0;i<p.count;i++){
        point.fromBufferAttribute(p,i).applyMatrix4(matrix);
        assert.ok(mesh.boundingSphere.containsPoint(point));
      }
    }
  }
  fleet.flush(1);
  assert.ok(root.children.every(mesh=>!view.intersectsObject(mesh)));
  fleet.flush(0);
  fleet.add(0,front);
  fleet.flush(1);
  assert.ok(root.children.every(mesh=>mesh.visible&&view.intersectsObject(mesh)));
});
