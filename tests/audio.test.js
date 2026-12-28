import test from 'node:test';
import assert from 'node:assert/strict';
import {audioMixer,volumes} from '../src/audio-mixer.js';
import {campusSound} from '../src/sound.js';
import {spatial,soundMap} from '../src/sound-map.js';
import {renderCue,cueNames,rate} from '../src/sound-bank.js';
import {padelSound} from '../src/padel-sound.js';
import {plant} from '../src/landmarks/square.js';
import {beach,court} from '../src/landmarks/beach-plan.js';
import {sportsFront,loop} from '../src/landmarks/sports-plan.js';
import {padelCourts} from '../src/landmarks/padel-plan.js';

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
  const ground={finishAt:x=>x===100?'grass':'asphalt'};
  const buildings={quadFloor:()=>0,walks:{finishAt:x=>x===103?'stone':undefined}};
  const paving={finishAt:x=>x===102?'rubber':undefined};
  const map=soundMap({paths},[[109,100],[145,100]],ground,buildings,paving);
  assert.deepEqual(map.road(-1,5),{x:5,z:5,width:8,distance:2});
  assert.equal(map.road(100,100),undefined);
  assert.deepEqual(map.tree(100,100,()=>.5),{x:109,z:100});
  assert.equal(map.tree(180,100,()=>.5),undefined);
  assert.deepEqual([100,101,102,103].map(x=>map.surface(x,100)),['grass','asphalt','rubber','stone']);
});

test('court edges, running lanes and crossings follow the campus plans',()=>{
  const buildings={quadFloor:()=>0,walks:{finishAt:()=>undefined}};
  const {surface}=soundMap({paths:[]},[],{finishAt:()=>'grass'},buildings,{finishAt:()=>undefined});
  assert.equal(surface(...plant(-36.7,-23.7)),'gravel');
  assert.equal(surface(...plant(1.29,-30.7)),'stone');
  assert.equal(surface(...plant(11,-12)),'grass');
  const edge=court.x+court.width/2;
  assert.equal(surface(...beach.xy(edge-.02,court.z)),'sand');
  assert.equal(surface(...beach.xy(edge+.02,court.z)),'grass');
  assert.equal(surface(...sportsFront.xy(56,6)),'rubber');
  assert.equal(surface(...sportsFront.xy(37,loop.z+loop.r)),'rubber');
  assert.equal(surface(...sportsFront.xy(37,loop.z)),'stone');
  for(const {x,z} of padelCourts)assert.equal(surface(x,z),'rubber');
});

test('footfalls alternate takes, keep soft terrain on a slope and soften ordinary walking',()=>{
  const calls=[];
  const sound=campusSound(volumes,{surface:x=>x?'sand':'stone'},{
    enabled:()=>true,hit:(...a)=>calls.push(a)
  });
  for(let i=0;i<12;i++)sound.step({x:0,z:0},false,i%2?1:-1,0);
  calls.forEach(([,name,gain,pitch,pan,variant],i)=>{
    assert.equal(name,'stone');assert.ok(gain>0&&gain<.22);
    assert.ok(pitch>.9&&pitch<1.1);
    if(i){assert.notEqual(variant,calls[i-1][5]);assert.equal(pan,-calls[i-1][4])}
  });
  sound.step({x:0,z:0},false,1,.14);
  sound.step({x:1,z:0},true,-1,-.14);
  assert.deepEqual(calls.slice(-2).map(c=>c[1]),['step','sand']);
});

test('quiet streets, intermittent daytime birds and night crickets follow live lighting changes',()=>{
  const settings={time:720},calls=[],pos={x:201,z:1,y:0},state={camYaw:0};
  let nearby=true,muted=false;
  const map={tree:()=>nearby?{x:206,z:8}:undefined,road:()=>({distance:0}),surface:()=>'stone'};
  const sound=campusSound(settings,map,{
    running:true,enabled:()=>!muted,stop(){},hit:(bus,name)=>calls.push(name),
    loop:()=>assert.fail('idle ambience must not start continuous loops')
  });
  function advance(seconds){
    for(let i=0;i<seconds*20;i++)sound.update(.05,pos,state,null,0,new Set());
    return calls.splice(0);
  }
  assert.deepEqual(advance(1),[]);
  assert.match(advance(3).join(''),/^(call|warble)$/);
  settings.time=1380;
  assert.deepEqual(advance(1),[]);
  assert.deepEqual(advance(2),['cricket']);
  settings.time=720;
  assert.match(advance(4).join(''),/^(call|warble)$/);
  nearby=false;
  assert.deepEqual(advance(20),[]);
  nearby=true;state.flying=true;pos.y=100;
  assert.deepEqual(advance(20),[]);
  muted=true;state.flying=false;
  assert.deepEqual(advance(20),[]);
});

test('Jubilee tolls once on game quarters including midnight, never on a time jump',()=>{
  const settings={time:1439},calls=[];
  const sound=campusSound(settings,{tree:()=>null,surface:()=>'stone'},{
    running:true,enabled:()=>true,sync(){},stop(){},hit:(bus,name)=>calls.push(name)
  });
  function tick(t){
    settings.time=t;
    sound.update(.05,{x:27,y:0,z:43},{camYaw:0},null,0,new Set());
  }
  tick(1439);tick(0);tick(.7);tick(14);tick(15);
  assert.deepEqual(calls,['clock','clock']);
  tick(1380);tick(1380);sound.sync(false);sound.sync(true);tick(1395);
  assert.equal(calls.length,2);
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
  assert.deepEqual(hits,['sand','sand','door','starter','brake','horn','door']);
  move({kind:'car',name:'sports coupé'},4);
  assert.equal(loops.get('motor').name,'sport');
  move({kind:'car',name:'excavator',tracked:true},2);
  assert.equal(loops.get('motor').name,'diesel');
  assert.equal(loops.get('drive').name,'tracks');
  move(bike,4);
  assert.equal(loops.get('drive').name,'chain');
  move(scooter,5);
  assert.equal(loops.get('motor').name,'electric');
  assert.equal(loops.get('rolling').name,'wheels');
  assert.ok(loops.get('rolling').gain<.05);
  move(scooter,5);
  assert.deepEqual([...loops.keys()],['rolling']);
  move(scooter,3,true);
  assert.equal(hits.at(-1),'unlock');
  move(scooter,0);
  assert.equal(loops.size,0);
  move(scooter,4);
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
  assert.deepEqual(hits.map(a=>a.slice(0,2)),[['sports','strike'],['sports','glass'],['sports','rubber']]);
  assert.ok(hits[0][4]>0&&hits[1][4]<0);
  assert.ok(!court.toggle());
});
