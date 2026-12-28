import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {bonds,courses} from '../src/paving-stone.js';
import {pavingLevel} from '../src/paved-level.js';
import {eastGarden} from '../src/landmarks/chemistry-walk-plan.js';
import {mifFront,walkLevel} from '../src/landmarks/chatham-plan.js';

test('North MIF path and both returns into the Chemistry court are step-free in each direction',()=>{
  for(const point of [
    t=>mifFront.xy(-14.04,7-24*t),
    t=>eastGarden.xy(-8+3*t,78),
    t=>eastGarden.xy(2,85-3*t)
  ]){
    const heights=Array.from({length:481},(_,i)=>walkLevel(...point(i/480))??0);
    assert.equal(heights.at(-1),.087);
    for(const sign of [1,-1]){
      if(sign<0)heights.reverse();
      for(let i=1;i<heights.length;i++){
        const d=sign*(heights[i]-heights[i-1]);
        assert.ok(d>=-1e-7&&d<.04);
      }
    }
  }
});

test('Each repeating course has a half bond and identical split stones at the boundary',()=>{
  for(const [name,bond] of Object.entries(bonds)){
    const rows=Array.from({length:bond.ny},()=>[]);
    assert.equal(bond.ny%2,0,name);
    courses(bond,(x,z,shade,warm)=>rows[z].push({x,shade,warm}));
    for(const [i,row] of rows.entries()){
      const left=row.find(p=>p.x<0),right=row.find(p=>p.x>bond.nx-1);
      if(i%2){
        assert.equal(left.x,-.5);
        assert.deepEqual(right,{...left,x:left.x+bond.nx},name);
      }else assert.equal(left,undefined,name);
      let width=0;
      for(const {x} of row)width+=Math.min(x+1,bond.nx)-Math.max(x,0);
      assert.equal(width,bond.nx,name);
    }
  }
});

test('Grove Walk continues under the north court without a step at the lab corner',()=>{
  let last=0;
  for(let i=0;i<=800;i++){
    const z=136+i*.05;
    const x=z<167?292.6-(z-136)*.14:288.26-(z-167)*.065;
    const h=walkLevel(x,z)??0;
    assert.ok(Math.abs(h-last)<.05);
    last=h;
  }
  assert.equal(last,.085);
});

test('Diagonal paths keep grass off the flags and leave both the lawn and map joints intact',()=>{
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute([-2,.02,10,4,.02,10,-2,.02,16],3));
  const map=new T.Texture();
  map.userData.paving=true;
  const mesh=new T.Mesh(g,new T.MeshBasicMaterial({map}));
  for(const order of [[0,1,2],[2,1,0]]){
    g.setIndex(order);
    const data=new Uint8Array(8*8*2);
    data[18]=119;
    const paving=new T.DataTexture(data,8,8,T.RGFormat);
    pavingLevel(mesh,()=>0,paving,{x0:-3,z0:9});
    assert.equal(data[18],119);
    const mask=(i,j)=>data[(i+j*8)*2+1];
    assert.equal(mask(1,1),255);
    assert.equal(mask(4,3),255);
    assert.equal(mask(5,5),0);
    assert.equal(mask(0,0),0);
  }
});

test('street kerbs and asphalt mask grass without adding another collision ramp',()=>{
  const root=new T.Group(),street=new T.Group();
  function slab(parent,x,tag){
    const map=new T.Texture();
    Object.assign(map.userData,tag);
    const tile=new T.Mesh(new T.PlaneGeometry(1.8,1.8).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map}));
    tile.position.set(x,.08,2);
    parent.add(tile);
  }
  slab(root,1,{footing:'asphalt'});
  slab(root,3,{footing:'grass'});
  slab(street,1,{paving:true});
  street.position.x=4;
  const bytes=new Uint8Array(2*6*4);
  const mask=new T.DataTexture(bytes,6,4,T.RGFormat);
  const top=pavingLevel(root,()=>0,mask,{x0:0,z0:0},street);
  assert.deepEqual([1,3,5].map(x=>bytes[(x+6)*2+1]),[255,0,255]);
  assert.equal(top(5,2,0),0);
  assert.equal(top.finishAt(5,2),undefined);
  assert.equal(top.finishAt(1,2),'asphalt');
});

function sample(){
  const root=new T.Group(),frame=new T.Group();
  frame.position.set(12,0,24);
  frame.rotation.y=Math.PI/2;
  root.add(frame);
  function add(y,tagged){
    const map=new T.Texture();
    map.userData.paving=tagged;
    const g=new T.PlaneGeometry(4,2).rotateX(-Math.PI/2);
    const mesh=new T.Mesh(g,new T.MeshLambertMaterial({map}));
    mesh.position.set(0,y,1);
    frame.add(mesh);
  }
  add(.042,true);
  add(.073,true);
  add(.101,false); // painted marking
  add(.18,true); // stair landing
  return pavingLevel(root,()=>0);
}

test('the top finish changes at the slab edge without lifting a lawn or picking up roof planting',()=>{
  const root=new T.Group();
  function plane(size,y,footing,paving=false){
    const map=new T.Texture();
    map.userData={footing,paving};
    const g=new T.PlaneGeometry(size,size).rotateX(-Math.PI/2);
    const mesh=new T.Mesh(g,new T.MeshBasicMaterial({map}));
    mesh.position.y=y;
    root.add(mesh);
  }
  plane(2,.06,undefined,true);
  plane(6,.02,'grass');
  plane(8,4,'mulch');
  const top=pavingLevel(root,()=>0);
  assert.equal(top.finishAt(.99,0),'stone');
  assert.equal(top.finishAt(1.01,0),'grass');
  assert.equal(top.finishAt(3.5,0),undefined);
  assert.ok(top(1.01,0,0)>.02);
  assert.equal(top(2,0,0),0);
});

test('A rotated apron supports the shoes on the highest thin finish and ignores paint and steps',()=>{
  const top=sample();
  for(const x of [12.1,13,13.9])for(const z of [22.1,24,25.9])
    assert.ok(Math.abs(top(x,z,0)-.073)<1e-6);
  for(const y of [-.4,.12,.38])assert.equal(top(13,24,y),y);
  assert.equal(top(12,20,0),0);
});

test('Surface contact eases away at an edge without continuing across a gap',()=>{
  const top=sample();
  let prev=top(13.9,24,0);
  for(let x=13.94;x<=14.4;x+=.04){
    const y=top(x,24,0);
    assert.ok(y<=prev&&prev-y<.014);
    prev=y;
  }
  assert.equal(prev,0);
});

test('Ground fall is counted once and a separate ramp keeps its own level',()=>{
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute([0,.06,0,0,.06,2,2,.16,0,2,.88,2],3));
  g.setIndex([0,1,2,1,3,2]);
  const map=new T.Texture();
  map.userData.paving=true;
  const top=pavingLevel(new T.Mesh(g,new T.MeshBasicMaterial({map})),x=>.05*x);
  assert.ok(Math.abs(top(.5,.7,.025)-.085)<1e-6);
  assert.equal(top(1.7,1.7,.29),.29);
});
