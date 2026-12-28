import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from 'three';
import {flightRadius,flightHaze,inRange,horizonApron} from '../src/flight-view.js';
import {Grid} from '../src/geom.js';
import {finishRoofs,roofFaces} from '../src/roof-finishes.js';
import {campusRoofs} from '../src/landmarks/roofscape.js';

test('overhead flight keeps the ground footprint visible and restores walking distances',()=>{
  const b=new T.Sphere(new T.Vector3(0,16,0),30);
  for(const height of [40,178,300,510,900]){
    const cam=new T.Vector3(height, height, .6*height);
    assert.ok(inRange(cam,b,165,flightRadius(height)));
    assert.ok(inRange(new T.Vector3(0,height,0),b,165,flightRadius(height)));
  }
  const far=new T.Vector3(250,2,2);
  assert.equal(inRange(far,b,165,0),false);
  assert.equal(flightRadius(8),0);
  assert.equal(flightHaze(0),1);
  assert.ok(510*flightHaze(510)<200);
});

test('the distant horizon has an open centre and starts outside the real floor',()=>{
  const plane=new T.PlaneGeometry(110,120).rotateX(-Math.PI/2);
  const floor=new T.Mesh(plane,new T.MeshLambertMaterial());
  const rim=horizonApron(floor,{x0:-55,z0:-60,W:110,D:120});
  const down=new T.Vector3(0,-1,0);
  const hits=x=>new T.Raycaster(new T.Vector3(x,100,0),down).intersectObject(rim).length;
  assert.equal(hits(0),0);
  assert.equal(hits(54),0);
  assert.ok(hits(56)>0&&hits(-56)>0);
  assert.equal(hits(500),0);
});

function sample(){
  const grid=new Grid();
  const r={pad:-4,id:'test',rings:[
    [[-12,-12],[12,-12],[12,12],[-12,12]],
    [[-3,-3],[3,-3],[3,3],[-3,3]]
  ]};
  grid.add(r,-12,-12,12,12);
  return {grid,r};
}

test('finish stays on the roof, pitched faces and soffit, clear of walls, courts and paving',()=>{
  const {grid,r}=sample(), bearing=new Map([[r,.08]]);
  const m=new T.Mesh(new T.BoxGeometry(3,1,3));
  function sampleAt(x,y,angle=0){
    m.position.set(x,y,0);m.rotation.z=angle;m.updateMatrixWorld();
    const tags=roofFaces(m,grid,bearing);
    return tags&&Array.from(tags,n=>Math.round(n/8192));
  }
  assert.equal(sampleAt(0,10),undefined);
  assert.equal(sampleAt(8,-4),undefined);
  assert.equal(sampleAt(18,10),undefined);
  const flat=sampleAt(8,10);
  assert.equal(flat.filter(v=>v===1).length,4);
  assert.equal(flat.filter(v=>v===3).length,4);
  assert.equal(flat.filter(v=>v===0).length,16);
  assert.equal(sampleAt(8,10,.32).filter(v=>v===2).length,4);
});

test('authored textures, background silhouettes and the original mesh topology survive finishing',()=>{
  const {grid,r}=sample(), group=new T.Group(),features=new T.Group();
  const original=new T.MeshLambertMaterial();
  const roof=new T.Mesh(new T.BoxGeometry(4,.25,3),original);
  roof.position.set(8,10,1);
  const covered=new T.Mesh(roof.geometry.clone(),new T.MeshLambertMaterial({map:new T.Texture()}));
  covered.position.set(8,12,1);
  features.add(covered,roof);
  const buildings={grid,records:[r],group,material:new T.ShaderMaterial()};
  finishRoofs(features,buildings,{buildings:[{...r,silhouette:true}]});
  assert.equal(roof.material,original);
  const index=roof.geometry.index;
  finishRoofs(features,buildings,{buildings:[r]});
  assert.ok(roof.geometry.hasAttribute('roofCode'));
  assert.equal(roof.geometry.index,index);
  assert.equal(covered.geometry.hasAttribute('roofCode'),false);
  assert.equal(features.children.length,2);
});

test('roof fittings stay batched, finite and inside the campus extents',()=>{
  const roofs=campusRoofs(T,{});
  assert.ok(roofs.children.length>0&&roofs.children.length<12);
  for(const mesh of roofs.children){
    const g=mesh.geometry;
    assert.ok(g.index.count%3===0);
    g.computeBoundingBox();
    const {min,max}=g.boundingBox;
    assert.ok(min.x>-460&&min.z>-455&&max.x<760&&max.z<705);
    assert.ok(min.y>0&&max.y<55);
  }
});
