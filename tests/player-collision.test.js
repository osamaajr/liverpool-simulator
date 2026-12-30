import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,PerspectiveCamera} from 'three';
import {Grid,overlapsBox} from '../src/geom.js';
import {createPlayer} from '../src/player.js';
import {campusSound} from '../src/sound.js';
import {volumes} from '../src/audio-mixer.js';

function fixture(sound) {
  const grid=new Grid(),camera=new PerspectiveCamera(62,1,.09,9000);
  let samples=0;
  const buildings={grid,shift(){samples++;return 0},cathedralFloor:()=>0};
  const dom=new EventTarget(),avatar={rig:new Group(),pose(){}};
  const listener=Object.getOwnPropertyDescriptor(globalThis,'addEventListener');
  let player;
  try {
    globalThis.addEventListener=()=>{};
    player=createPlayer({camera,dom,avatar,heightAt:()=>0,buildings,sound});
  } finally {
    if(listener)Object.defineProperty(globalThis,'addEventListener',listener);
    else delete globalThis.addEventListener;
  }
  function wall(x,z,w,d,props={}) {
    const ring=[[x,z],[x+w,z],[x+w,z+d],[x,z+d]];
    grid.add({rings:[ring],base:0,top:4,...props},x,z,x+w,z+d);
    return ring;
  }
  function probe(x,z,yaw=0) {
    player.go(x,z);
    player.look(yaw,0);
    samples=0;
    player.update(1/60);
    return player.state.camDist;
  }
  return {wall,probe,player,samples:()=>samples};
}

test('jump only plays trainer contacts at takeoff and landing',()=>{
  const hits=[];
  const sound=campusSound(volumes,{surface:x=>x<1?'stone':'grass'},{
    running:true,enabled:bus=>bus==='actions',sync(){},resume(){},stop(){},
    hit:(bus,cue)=>hits.push([bus,cue])
  });
  const {player}=fixture(sound);
  player.setActive(true);
  player.press('Space');
  player.update(1/60);
  assert.equal(player.state.ground,false);
  assert.deepEqual(hits,[['actions','stone']]);
  player.pos.x=2;
  player.release('Space');
  for(let i=0;i<60&&!player.state.ground;i++)player.update(1/60);
  assert.equal(player.state.ground,true);
  assert.deepEqual(hits,[['actions','stone'],['actions','grass']]);
});

test('broad phase includes box boundaries, crossing edges and disjoint rings',()=>{
  const left=[[-4,1],[-2,1],[-2,3],[-4,3]];
  const right=[[2,1],[4,1],[4,3],[2,3]];
  assert.ok(overlapsBox([left],-2,3,0,4));
  assert.ok(overlapsBox([left,right],2.2,1.5,2.7,2.5));
  assert.ok(overlapsBox([[[-2,0],[2,0],[2,1],[-2,1]]],0,-1,1,2));
  assert.equal(overlapsBox([right],0,-1,1,2),false);
});

test('camera crosses cells, retains first probe and sees a moving barrier',()=>{
  const {wall,probe}=fixture();
  wall(1,17.5,2,.4);
  const barrier=wall(1,16.2,2,.4);
  assert.equal(probe(2,15),1);
  for(const p of barrier)p[0]+=4;
  assert.equal(probe(2,15),2.25);
});

test('a projecting sill can stop the player and the camera outside its outline',()=>{
  const {wall,probe,player}=fixture();
  wall(-4.2,2,.4,5,{id:'w264213447'});
  // The eastbound ray crosses the sill threshold at x=-4.38.
  assert.equal(probe(-5.5,1.8,Math.PI/2),1);
  probe(-4.35,3);
  assert.ok(Math.abs(player.pos.x-(-4.2-.51-.35))<1e-12);
});

test('off-ray posts in a busy cell only need the ground contact pass',()=>{
  const {wall,probe,samples}=fixture();
  for(let i=0;i<40;i++)wall(8,1+i*.25,.1,.1);
  assert.equal(probe(2,2),4.15);
  assert.ok(samples()<=41,'no repeated terrain sampling for distant posts');
});
