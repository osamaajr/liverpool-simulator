import test from 'node:test';
import assert from 'node:assert/strict';
import {audioMixer,volumes} from '../src/audio-mixer.js';
import {campusSound} from '../src/sound.js';
import {spatial,soundMap} from '../src/sound-map.js';
import {renderCue,cueNames,rate} from '../src/sound-bank.js';
import {padelSound} from '../src/padel-sound.js';

test('all offline effects are bounded and audible, with reproducible variants',()=>{
  for(const name of cueNames){
    const pcm=renderCue(name);
    assert.ok(pcm.length<=5*rate,name);
    assert.ok(pcm.every(v=>Math.abs(v)<=1)&&pcm.some(v=>Math.abs(v)>.3),name);
  }
  assert.deepEqual(renderCue('grass',1),renderCue('grass',1));
  assert.notDeepEqual(renderCue('grass',1),renderCue('grass',2));
});

test('the listener follows camera yaw, roads, trees and paved surfaces',()=>{
  const p={x:0,y:0,z:0},point={x:10,z:0};
  const right=spatial(p,0,point,10);
  assert.equal(right.gain,.5);
  assert.equal(right.pan,-spatial(p,Math.PI,point,10).pan);
  assert.ok(right.pan>0&&spatial(p,0,{...point,y:20},10).gain<right.gain);
  const paths=[{k:'road',name:'Main',w:8,p:[5,1,5,11]},
    {k:'road',w:5,name:'Lane',p:[0,1,0,11]},{k:'path',w:9,p:[0,1,0,11]}];
  const ground={blocked:x=>x===103,paving:{image:{width:4,data:[0,0,255,0,0,255,0,0]}}};
  const map=soundMap({paths},[[109,100],[145,100]],ground,{x0:100,z0:100},{quadFloor:()=>0});
  assert.deepEqual(map.road(-1,5),{x:5,z:5,width:8,distance:2});
  assert.equal(map.road(100,100),undefined);
  assert.deepEqual(map.tree(100,100,()=>.5),{x:109,z:100});
  assert.equal(map.tree(180,100,()=>.5),undefined);
  assert.deepEqual([100,101,102,103].map(x=>map.surface(x,100)),['grass','stone','stone','stone']);
});

test('the mixer caches samples, retunes loops, limits voices and silences pause or mute',()=>{
  const settings={...volumes,muted:true},sources=[];
  const param=()=>({setTargetAtTime(v){this.value=v}});
  const node={connect(){},disconnect(){}};
  let opens=0;
  const mixer=audioMixer(settings,()=>{
    opens++;
    return {currentTime:0,state:'running',async suspend(){},
      createGain:()=>({...node,gain:param()}),
      createDynamicsCompressor:()=>({...node,threshold:{},knee:{},ratio:{},attack:{},release:{}}),
      createStereoPanner:()=>({...node,pan:param()}),
      createBuffer:(_,n)=>({getChannelData:()=>new Float32Array(n)}),
      createBufferSource:()=>({...node,playbackRate:param(),start(){sources.push(this)},stop(){this.stopped=true}})
    };
  });
  mixer.sync(true);
  mixer.hit('actions','stone',.3);
  assert.equal(opens,0);
  settings.muted=false;
  mixer.sync(true);
  mixer.loop('motor','vehicles','engine',.2,.9);
  mixer.loop('motor','vehicles','engine',.3,1.6);
  assert.equal(sources.length,1);
  assert.equal(sources[0].playbackRate.value,1.6);
  for(let i=0;i<40;i++)mixer.hit('actions','stone',.3);
  assert.equal(sources.length,26);
  assert.equal(sources[1].buffer,sources[2].buffer);
  sources[1].onended();
  mixer.hit('sports','swish',.31);
  assert.equal(sources.length,27);
  mixer.sync(false);
  assert.ok(sources.every(s=>s.stopped||s===sources[1]));
  assert.ok(!mixer.running);
  settings.actions=0;
  mixer.sync(true);
  mixer.hit('actions','stone',.3);
  assert.equal(sources.length,27);
  mixer.hit('vehicles','horn',.3);
  assert.equal(sources.length,28);
  assert.equal(opens,1);
  settings.master=0;
  mixer.sync(true);
  assert.ok(!mixer.running&&sources.at(-1).stopped);
});

test('missing audio hardware never prevents play',()=>{
  const mixer=audioMixer(volumes,()=>{throw Error('Audio unavailable')});
  mixer.sync(true);mixer.resume();mixer.hit('actions','step',.3);
  assert.ok(!mixer.running);
});

test('movement, speed, braking and parking select the right effects',()=>{
  const hits=[],loops=new Map();
  const sound=campusSound(volumes,{surface:()=>'sand'},{
    running:true,enabled:bus=>bus!=='ambience',
    hit:(bus,name)=>hits.push(name),stop:slot=>loops.delete(slot),
    loop:(slot,bus,name,gain,pitch)=>loops.set(slot,{name,gain,pitch})
  });
  const pos={x:0,y:0,z:0},car={kind:'car'},bike={kind:'bike'},scooter={kind:'scooter'};
  function move(ride,speed,braking=false){
    const st={activity:ride?.kind,speed,braking,camYaw:0,steer:0};
    sound.update(.07,pos,st,ride,speed,new Set(['KeyW']));
  }
  sound.step(pos,false,1,0);sound.step(pos,false,-1,.2);
  move(car,0);
  const idle=loops.get('motor');
  move(car,4);
  assert.ok(loops.get('motor').pitch>idle.pitch);
  move(car,3,true);move(car,2.5,true);
  sound.horn(car);sound.horn(car);
  move(null,0);
  assert.equal(loops.size,0);
  assert.deepEqual(hits,['sand','step','door','starter','brake','horn','door']);
  move({kind:'car',name:'sports coupé'},4);
  assert.equal(loops.get('motor').name,'sport');
  move({kind:'car',name:'excavator',tracked:true},2);
  assert.equal(loops.get('motor').name,'diesel');
  assert.equal(loops.get('drive').name,'tracks');
  move(bike,4);
  assert.equal(loops.get('drive').name,'chain');
  move(scooter,5);
  assert.equal(loops.get('motor').name,'electric');
  sound.reset();
  assert.equal(loops.size,0);
  sound.horn(scooter);
  assert.equal(hits.at(-1),'bell');
});

test('padel contact and live footsteps share the sports mix and respect the court toggle',()=>{
  const hits=[],court=padelSound({hit:(...args)=>hits.push(args)});
  const player={x:2,z:6,vx:0,vz:6};
  court.play('strike',player);court.play('glass',{x:-2,z:-6});
  court.play('out',player);court.footwork(.3,[player],'ready');
  court.footwork(.3,[player],'live');
  assert.ok(court.toggle());
  court.play('strike',player);court.footwork(.3,[player],'live');
  assert.deepEqual(hits.map(a=>a.slice(0,2)),[['sports','strike'],['sports','glass'],['sports','stone']]);
  assert.ok(hits[0][4]>0&&hits[1][4]<0);
  assert.ok(!court.toggle());
});
