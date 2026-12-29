import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {makeHeightField} from '../src/terrain.js';
import {campusFloor} from '../src/landscape.js';
import {ashtonGrade} from '../src/landmarks/ashton-grade.js';
import {approach} from '../src/landmarks/pleasant-steps.js';
import {stairFoot,turn,head} from '../src/landmarks/cathedral-east.js';
import {bankCut} from '../src/landmarks/precinct-plan.js';
import {walkCuts} from '../src/landmarks/chatham-plan.js';
import {cuts} from '../src/landmarks/mount-pleasant.js';
import {peachCuts} from '../src/landmarks/peach-plan.js';
import {alsopCut} from '../src/landmarks/alsop-passage.js';
import {laneCut,grade} from '../src/landmarks/chatham-grade.js';
import {mountFloor} from '../src/landmarks/paddington-mount.js';
import {campusRelief,liftSurface,bodyTop,bodyLift,seatFrame} from '../src/relief.js';
import {fitCampus,fitGeometry,roofPads} from '../src/relief-mesh.js';

const hill=ashtonGrade(),terrain=campusRelief(hill),{heightAt,shift,datum}=terrain;
const close=(a,b,tol=.0001)=>assert.ok(Math.abs(a-b)<tol,`${a} vs ${b}`);

test('campus relief covers every playable district and preserves survey control points',()=>{
  const {nx,nz,h}=terrain;
  assert.equal(h.length,311*331);
  for(let i=0;i<nx*nz;i++){
    assert.ok(Number.isFinite(h[i]));
    if(i%nx)assert.ok(Math.abs(h[i]-h[i-1])<1);
    if(i>=nx)assert.ok(Math.abs(h[i]-h[i-nx])<1);
  }
  // ODN metres from the source raster. The east and north roads already
  // had grades before this survey was applied.
  for(const [x,z,y] of [[0,0,50.3],[45,-150,48.38],[45,-225,45.72],
    [-200,-350,39.8],[450,-300,63.7],[350,500,47.4],[100,300,47.8],
    [50,650,48.2],[-190,400,45.1]]){
    close(datum+heightAt(x,z),y,.45);
  }
  // A bridge must not descend into the underlying railway cutting.
  assert.ok(datum+heightAt(-150,0)>44);
  assert.ok(datum+heightAt(500,200)>48);
  assert.ok(heightAt(450,-300)-heightAt(-200,-350)>22);
});

test('Crown Place, the library and the school terrace keep separate levels',()=>{
  const lane=liftSurface(shift,(x,z)=>grade(z-32,1.36));
  close(lane(243,42)-lane(243,64),grade(10,1.36)-grade(32,1.36),.01);
  close(shift(190,435),shift(205,443));
  const terrace=liftSurface(shift,(x,z)=>mountFloor(x,z,hill.heightAt));
  close(terrace(480,-145)-heightAt(480,-145),4.04);
  const under=liftSurface(shift,(x,z,feet)=>feet==null||feet<2?-.8:4);
  const h=shift(-110,190);
  close(under(-110,190),h-.8);
  close(under(-110,190,h+1.9),h-.8);
  close(under(-110,190,h+3),h+4);
});

test('cathedral stairs gain their height only from the built risers',()=>{
  const base=shift(-110,190);
  for(const offset of [-10,0,10]){
    for(let i=0;i<=100;i++)assert.equal(shift(...approach.xy(i/4,offset)),base);
  }
  for(const p of [stairFoot,turn,head,[-82.34,241.26]])close(shift(...p),base);
  // The lower street steps have their own landing, above the garage.
  const pavement=shift(-36.54,216.99);
  assert.ok(pavement>base);
  close(shift(-37.36,216.74),pavement);
  for(let i=0;i<terrain.h.length;i++){
    const x=terrain.x0+i%terrain.nx*terrain.step;
    const z=terrain.z0+Math.floor(i/terrain.nx)*terrain.step;
    if(x< -205||x>5||z<155||z>340)continue;
    for(const j of [i-1,i-terrain.nx])assert.ok(Math.abs(terrain.h[i]-terrain.h[j])<.621);
  }
});

test('every campus floor triangle agrees with the walking lattice at its centre',()=>{
  const data=JSON.parse(readFileSync(new URL('../data/liverpool.json',import.meta.url)));
  const field={...makeHeightField(data.terrain),hill};
  const floor=campusFloor(new T.Texture(),field,[bankCut,...cuts,alsopCut,laneCut,...peachCuts,...walkCuts]);
  fitGeometry(T,floor.geometry,new T.Matrix4(),terrain,true);
  const {position:p,uv}=floor.geometry.attributes,index=floor.geometry.index.array;
  assert.equal(uv.count,p.count);
  assert.ok(index.length>500000);
  let max=0;
  for(let j=0;j<index.length;j+=3){
    const a=index[j],b=index[j+1],c=index[j+2];
    const x=(p.getX(a)+p.getX(b)+p.getX(c))/3;
    const y=(p.getY(a)+p.getY(b)+p.getY(c))/3;
    const z=(p.getZ(a)+p.getZ(b)+p.getZ(c))/3;
    max=Math.max(max,Math.abs(y-heightAt(x,z)));
  }
  assert.ok(max<.001,`largest discrepancy ${max} m`);
});

test('rotated pavement, asphalt and markings stay together through a grade change',()=>{
  const matrix=new T.Matrix4().makeRotationY(.21).setPosition(126,0,270);
  for(const lift of [0,.014,.123]){
    const plane=new T.PlaneGeometry(42,33).rotateX(-Math.PI/2).translate(0,lift,0);
    fitGeometry(T,plane,matrix,terrain);
    const {position:p,uv}=plane.attributes;
    assert.ok(p.count>100);
    assert.equal(p.count,uv.count);
    for(let i=0;i<p.count;i++){
      const q=new T.Vector3().fromBufferAttribute(p,i).applyMatrix4(matrix);
      close(q.y,shift(q.x,q.z)+lift);
      close(uv.getX(i),p.getX(i)/42+.5);
    }
  }
});

test('short covers and thin paint follow the kerb across each survey crease',()=>{
  // A 40 cm cover used to bridge each crease in a single plane.
  for(const [x,z,edge] of [[5,2,x=>x-5],[2,5,(_,z)=>z-5],[3,2,(x,z)=>x+z-5]]){
    const shift=(x,z)=>-.1*Math.abs(edge(x,z));
    const m=new T.Matrix4().makeRotationY(.26).setPosition(x,.009,z);
    const plane=new T.PlaneGeometry(.4,.32).rotateX(-Math.PI/2);
    fitGeometry(T,plane,m,{shift,original:()=>0,step:5});
    const p=plane.attributes.position,I=plane.index.array;
    assert.ok(p.count>4);
    assert.equal(plane.attributes.uv.count,p.count);
    for(let i=0;i<I.length;i+=3){
      const q=new T.Vector3();
      for(let j=i;j<i+3;j++)q.add(new T.Vector3().fromBufferAttribute(p,I[j]));
      q.divideScalar(3).applyMatrix4(m);
      close(q.y,shift(q.x,q.z)+.009);
    }
  }
});

test('cornices stay level while foundations and doors meet the ground',()=>{
  const rise=x=>x*.055;
  const roof=roofPads({x0:-20,z0:-20,x1:20,z1:20,shift:rise},
    [{box:[-8,-7,8,7],h:12,roofLift:.13,rings:[[[-8,-7],[8,-7],[8,7],[-8,7]]]}]);
  const g=new T.BoxGeometry(16,12,14).translate(0,6,0);
  fitGeometry(T,g,new T.Matrix4(),{original:()=>0,step:5,shift:rise,roof});
  const p=g.attributes.position;
  for(let i=0;i<p.count;i++){
    if(p.getY(i)>10)close(p.getY(i),12.13);
    else close(p.getY(i),rise(p.getX(i)));
  }
});

test('parking, collision and re-parking use the survey only once',()=>{
  const rise=(x,z)=>.04*x-.07*z-6;
  const frame=new T.Matrix4().makeRotationY(.37).setPosition(12,.02,-27);
  seatFrame(frame,rise,1.55,.8);
  for(const x of [-1.55,1.55])for(const z of [-.8,.8]){
    const wheel=new T.Vector3(x,0,z).applyMatrix4(frame);
    close(wheel.y,rise(wheel.x,wheel.z)+.02);
  }
  const b={shift:rise};
  close(bodyLift(b,{},12,-27),rise(12,-27));
  close(bodyTop(b,{top:11,roofLift:-2},12,-27),9);
  close(bodyTop(b,{top:11,lift:4},12,-27),15);
  close(bodyTop(b,{top:1.6,absolute:true},12,-27),1.6);
});

test('roof pads advance one metre per pass and preserve neighbouring roof priorities',()=>{
  function pad(x,z,lift){
    const ring=[[x-.25,z-.25],[x+.25,z-.25],[x+.25,z+.25],[x-.25,z+.25]];
    return {h:10,lift,rings:[ring],box:[x-.25,z-.25,x+.25,z+.25]};
  }
  const bounds={x0:-8,z0:-8,x1:8,z1:8,shift:()=>0};
  const single=roofPads(bounds,[pad(0,0,5)]);
  for(let z=-8;z<=8;z++)for(let x=-8;x<=8;x++){
    assert.equal(single(x,z),Math.abs(x)+Math.abs(z)<=3?5:0);
  }
  const ring=[pad(0,-1,1),pad(0,1,2),pad(-1,0,3),pad(1,0,4)];
  for(let i=0;i<ring.length;i++)assert.equal(roofPads(bounds,ring.slice(i))(0,0),i+1);
});

test('campus fitting yields between meshes and matches independent synchronous fits exactly',async t=>{
  const shift=(x,z)=>.08*x-.035*z;
  const field={x0:-20,z0:-20,nx:9,nz:9,step:5,shift,original:()=>0};
  const roof=roofPads({...field,x1:20,z1:20},[]);
  const floor=new T.Mesh(new T.PlaneGeometry(25,25,8,8).rotateX(-Math.PI/2));
  const slab=new T.BoxGeometry(7,4,6);
  const a=new T.Mesh(slab),b=new T.Mesh(slab);
  a.position.set(-5,2,0);
  b.position.set(4,2,5);
  b.rotation.y=.37;
  const mobile=new T.Mesh(new T.BoxGeometry());
  mobile.userData.mobile=true;
  const root=new T.Group().add(a,mobile,b);
  root.updateWorldMatrix(true,true);
  const meshes=[floor,a,b];
  const expected=meshes.map(mesh=>{
    const g=mesh.geometry.clone();
    assert.equal(fitGeometry(T,g,mesh.matrixWorld,{...field,roof},mesh===floor),undefined);
    return g;
  });
  // Force the time budget to expire without sleeping or relying on CPU speed.
  let now=0;
  t.mock.method(performance,'now',()=>now+=100);
  const original=floor.geometry.attributes.position;
  const fitting=fitCampus(T,field,{records:[]},floor,root);
  assert.equal(floor.geometry.attributes.position,original);
  await fitting;
  assert.notEqual(a.geometry,b.geometry);
  assert.equal(mobile.geometry.attributes.position.version,0);
  meshes.forEach(({geometry},i)=>{
    const ref=expected[i];
    assert.deepEqual(geometry.index.array,ref.index.array);
    assert.deepEqual(geometry.groups,ref.groups);
    for(const [name,attribute] of Object.entries(ref.attributes)){
      assert.deepEqual(geometry.attributes[name].array,attribute.array);
    }
  });
});
