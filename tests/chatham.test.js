import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {Grid,inside} from '../src/geom.js';
import {exterior} from '../src/landmarks/exterior.js';
import {at,axis,offset,station,support,walkLevel} from '../src/landmarks/chatham-plan.js';
import {track,treeBeds,trackTrees} from '../src/landmarks/chatham-track.js';
import {threeUprights,plinth} from '../src/landmarks/chatham-garden.js';

test('Student Support ramp meets a level landing and leaves the pavement at grade',()=>{
  const floor=(x,t)=>walkLevel(...at(x,t))??0;
  const {wall,edge,door,head,foot,rise}=support;
  for(const x of [wall+1.32,edge-.4]){
    let prev=floor(x,foot+.1);
    assert.equal(prev,0);
    for(let i=0;i<=100;i++){
      const y=floor(x,foot+(head-foot)*i/100);
      assert.ok(y>=prev&&y-prev<.004);
      prev=y;
    }
    assert.equal(floor(x,door),rise);
    assert.equal(floor(x,door-.8),rise);
  }
  assert.equal(floor(wall+.22,door),rise);
  assert.equal(floor(edge+.1,door),0);
  assert.equal(floor(edge-.5,support.end-.1),0);
});

test('Chatham track has a 100 m straight and both tree rows clear the crossings',()=>{
  const a=at(0,track.start),b=at(0,track.start+track.length);
  assert.ok(Math.abs(Math.hypot(a[0]-b[0],a[1]-b[1])-100)<1e-6);
  assert.ok(track.from<track.start&&track.to>track.start+100&&track.lane<track.half);
  for(const [x,z] of trackTrees){
    const u=offset(x,z),t=station(x,z);
    assert.ok(Math.abs(u)>track.half+.7);
    assert.ok(treeBeds.some(([edge,l,r])=>u*edge>0&&Math.abs(u)<Math.abs(edge)-.7&&t>l+.7&&t<r-.7));
  }
  for(const [edge,l,r] of treeBeds){
    for(const u of [edge,Math.sign(edge)*track.half]){
      for(const t of [22.48,43.46,71.73+u*.211,93.65]){
        assert.ok(t<l-.6||t>r+.6);
      }
    }
  }
});

test('The two stone seats face Three Uprights, off the diagonal route to MIF',()=>{
  const buildings={grid:new Grid()},paint=new T.MeshBasicMaterial();
  const m=exterior(T,buildings,{paint,brick:paint,soft:paint});
  m.orient(axis);
  threeUprights(m,{brick:paint});
  assert.equal(buildings.interactions.length,4);
  const hits=(x,z)=>buildings.grid.at(x,z).filter(b=>inside(b.rings,x,z));
  for(const {point:{x,y,z},yaw} of buildings.interactions){
    assert.ok(hits(x,z).some(b=>b.top===y));
    const [X,Z]=at(...plinth.xy(plinth.len*.5,0));
    assert.ok((x-X)*Math.sin(yaw)+(z-Z)*Math.cos(yaw)>2);
  }
  for(let u=6;u<36;u+=.1)for(const d of [-1.3,0,1.3]){
    assert.equal(hits(...at(u,71.73+u*.211+d)).length,0);
  }
});
