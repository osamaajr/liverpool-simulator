import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import * as T from 'three';
import {inside,toPts} from '../src/geom.js';
import {ashtonGrade} from '../src/landmarks/ashton-grade.js';
import {pavements} from '../src/pavements.js';
import {exterior} from '../src/landmarks/exterior.js';
import {hospital} from '../src/landmarks/royal-front.js';
import {forecourt} from '../src/landmarks/royal-grounds.js';
import {id,drive,stops,inner,island,northKerb,beds,cabinFootprints,cabinCentre,cabinDepth} from '../src/landmarks/royal-plan.js';
import {derby,drop,exit,derbyName} from '../src/landmarks/west-derby-plan.js';

test('The taxi loop meets the two tapered driveway mouths above West Derby Street',()=>{
  const approach=(u,s,k)=>derby(u+s*5.47*.47+k*3.62*.47,-9.12);
  for(const [u,k,points] of [[drop+3.735,1,[northKerb[0],inner[0]]],[exit-3.7,-1,[inner.at(-1),northKerb.at(-1)]]]){
    for(const [j,[x,z]] of points.entries()){
      const [X,Z]=approach(u,j*2-1,k);
      assert.ok(Math.hypot(X-x,Z-z)<.005);
    }
  }
  assert.ok(inside([island],...stops[1].slice(1,3)));
  for(const [,x,z] of stops)assert.ok(!inside([drive],x,z)&&!beds.some(r=>inside([r],x,z)));
});

test('Royal geometry stays within the skyline and the entrance, crossing and taxi stops are clear',()=>{
  const source=JSON.parse(readFileSync('data/liverpool.json','utf8')).buildings.find(b=>b.id===id);
  const record={rings:source.rings.map(toPts)};
  const obstacles=[],grid={add(o){obstacles.push(o)}};
  const mat={tiles:{},canvas:()=>({fillRect(){}}),texture:()=>new T.Texture()};
  for(const key of ['paint','stone','panes','facade','decals','soft'])mat[key]=new T.MeshLambertMaterial();
  const {heightAt}=ashtonGrade(),walks=pavements(heightAt);
  const m=exterior(T,{grid,walks},mat);
  hospital(T,m,mat,record,heightAt);
  forecourt(T,m,mat,heightAt);
  assert.ok(record.top>48&&record.top<57);
  for(const o of m.root.children){
    o.geometry.computeBoundingBox();
    const {min,max}=o.geometry.boundingBox;
    assert.ok(min.y> -9&&max.y<=record.top&&min.x>115&&max.x<362,o.name);
    assert.ok(o.geometry.attributes.position.array.every(Number.isFinite));
  }
  for(const [x,z] of [[233,-169],...stops.map(s=>s.slice(1,3))]){
    for(const dx of [-.32,.32])for(const dz of [-.32,.32])
      assert.ok(![record,...obstacles].some(o=>inside(o.rings,x+dx,z+dz)));
  }
  // The two units share one accessible landing. Check both ramp edges
  // and the path across the site of the former invisible bollard wall.
  const blocked=(x,z,y)=>obstacles.some(o=>o.base<y+1.8&&o.top>y+.15&&inside(o.rings,x,z));
  for(const offset of [-.35,0,.35]){
    let previous;
    for(let d=-9.45;d>=-16;d-=.1){
      const [x,z]=derby(cabinCentre+offset,d),y=walks.level(x,z,heightAt(x,z));
      assert.ok(!blocked(x,z,y));
      if(previous!==undefined)assert.ok(y>=previous-.001&&y-previous<.012);
      previous=y;
    }
    assert.ok(Math.abs(previous-heightAt(...derby(cabinCentre,cabinDepth))-.49)<.005);
  }
  for(const ring of cabinFootprints){
    const [x,z]=ring[0].map((a,i)=>(a+ring[2][i])/2);
    assert.ok(blocked(x,z,heightAt(x,z)));
  }
  for(let d=-16;d>=-23;d-=.1){
    const [x,z]=derby(45.99,d);
    assert.equal(derbyName(x,z),'West Derby Street · service court');
    assert.ok(!blocked(x,z,heightAt(x,z)));
  }
  const links=obstacles.filter(o=>inside(o.rings,177,-227));
  assert.equal(links.length,2);
  assert.ok(links[0].base>heightAt(177,-227)+5&&links[0].top<links[1].base);
});
