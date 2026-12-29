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
    assert.equal(name,'stone');assert.ok(gain>0&&gain<.021);
    assert.ok(pitch>.9&&pitch<1.1);
    if(i){assert.notEqual(variant,calls[i-1][5]);assert.equal(pan,-calls[i-1][4])}
  });
  sound.step({x:0,z:0},false,1,.14);
  sound.step({x:1,z:0},true,-1,-.14);
  assert.deepEqual(calls.slice(-2).map(c=>c[1]),['step','sand']);
});

test('even sprinting and landing keep trainer contacts quiet on every surface',()=>{
  const surfaces=['stone','asphalt','rubber','grass','sand','gravel','mulch','step'];
  const calls=[];
  const sound=campusSound(volumes,{surface:x=>surfaces[x]},{
    enabled:()=>true,hit:(bus,name,gain)=>calls.push({name,gain})
  });
  for(const [x,name] of surfaces.entries()){
    sound.step({x,z:0},true,1,0,1.75);
    assert.equal(calls[x].name,name);
    assert.ok(calls[x].gain>0&&calls[x].gain<.027,name);
    for(let take=0;take<6;take++){
      const pcm=renderCue(name,take);
      const rms=Math.sqrt(pcm.reduce((sum,v)=>sum+v*v,0)/pcm.length);
      assert.ok(rms>0&&rms<.085,name);
    }
  }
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
      createBuffer:(_,n,rate)=>({duration:n/rate,getChannelData:()=>new Float32Array(n)}),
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
  mixer.hit('sports','checkpoint',.16,1.18);
  const finish=sources.at(-1);
  mixer.sync(false,'checkpoint');
  assert.ok(!mixer.running&&sources.at(-2).stopped&&!finish.stopped);
  mixer.sync(false);
  assert.ok(finish.stopped);
  mixer.sync(true);
  mixer.hit('sports','checkpoint',.16);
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

test('barrier arms and brakes have no sound effects',()=>{
  for(const cue of ['servo','latch','brake','bikeBrake'])assert.ok(!cueNames.includes(cue),cue);
});

test('movement and parking keep their effects while braking stays silent',()=>{
  const hits=[],loops=new Map();
  const sound=campusSound(volumes,{surface:()=>'sand'},{
    running:true,enabled:bus=>bus!=='ambience',
    hit:(bus,name)=>hits.push(name),stop:slot=>loops.delete(slot),
    loop:(slot,bus,name,gain,pitch)=>loops.set(slot,{name,gain,pitch})
  });
  const pos={x:0,y:0,z:0},car={kind:'car'},bike={kind:'bike'},scooter={kind:'scooter'};
  function move(ride,speed,braking=false,keys=['KeyW']){
    const st={activity:ride?.kind,speed,braking,camYaw:0,steer:0};
    sound.update(.07,pos,st,ride,speed,new Set(keys));
  }
  sound.step(pos,false,1,0);sound.step(pos,false,-1,.2);
  move(car,0);
  const idle=loops.get('motor');
  move(car,4);
  assert.ok(loops.get('motor').pitch>idle.pitch);
  move(car,3,true);move(car,2.5,true);
  assert.deepEqual([...loops.values()].map(v=>v.name),['engine']);
  sound.horn(car);sound.horn(car);
  move(null,0);
  assert.equal(loops.size,0);
  assert.deepEqual(hits,['sand','sand','door','starter','horn','door']);
  move({kind:'car',name:'sports coupé'},4);
  assert.equal(loops.get('motor').name,'sport');
  move({kind:'car',name:'excavator',tracked:true},2);
  assert.equal(loops.get('motor').name,'diesel');
  assert.equal(loops.get('drive').name,'tracks');
  move(bike,4);
  assert.equal(loops.get('drive').name,'chain');
  assert.ok(!loops.has('rolling'));
  move(scooter,5);
  assert.equal(loops.get('motor').name,'electric');
  assert.equal(loops.get('rolling').name,'wheels');
  assert.ok(loops.get('rolling').gain<.05);
  const launch=loops.get('motor').gain;
  for(const [speed,keys] of [[9,['KeyW']],[13,['ArrowRight','ShiftLeft']]]){
    for(let i=0;i<60;i++){
      move(scooter,speed,false,keys);
      assert.equal(loops.get('motor')?.name,'electric');
      assert.ok(loops.get('motor').gain>=launch*.6);
    }
  }
  move(scooter,5,false,[]);
  assert.deepEqual([...loops.keys()],['rolling']);
  move(scooter,3,true);
  assert.deepEqual([...loops.keys()],['rolling']);
  assert.equal(hits.at(-1),'unlock');
  move(scooter,0);
  assert.equal(loops.size,0);
  move(scooter,4);
  sound.reset();
  assert.equal(loops.size,0);
  sound.horn(scooter);
  assert.equal(hits.at(-1),'bell');
});

test('bicycle chain follows the pedals, with a quiet hub only when freewheeling',()=>{
  const loops=new Map(),hits=[],bike={kind:'bike'};
  const sound=campusSound(volumes,{},{
    running:true,enabled:bus=>bus==='vehicles',stop:slot=>loops.delete(slot),
    hit:(bus,name,gain)=>hits.push({name,gain}),
    loop:(slot,bus,name,gain,pitch)=>loops.set(slot,{name,gain,pitch})
  });
  function ride(speed,key,phase=0,ground=true){
    const st={activity:'bike',speed,phase,ground,braking:key==='Space'};
    sound.update(1/60,{x:0,y:0,z:0},st,bike,speed,new Set([key]));
    assert.deepEqual([...loops.keys()],speed>.2&&ground&&!st.braking?['drive']:[]);
    return loops.get('drive');
  }
  ride(0);
  const slow=ride(2,'KeyW'),fast=ride(10.4,'ArrowUp'),stroke=ride(10.4,'ArrowUp',.25);
  assert.equal(slow.name,'chain');
  assert.equal(fast.name,'chain');
  assert.ok(slow.pitch<fast.pitch&&fast.pitch<1.12);
  assert.ok(slow.gain<fast.gain&&fast.gain<stroke.gain&&stroke.gain<.022);
  const coast=ride(9);
  assert.equal(coast.name,'freehub');
  assert.ok(coast.gain>0&&coast.gain<fast.gain);
  assert.equal(ride(7,'Space'),undefined);
  ride(6,'Space');ride(0);ride(-1,'KeyS');ride(5,'KeyW',0,false);
  assert.deepEqual(hits.map(h=>h.name),['stand']);
  // Do not reintroduce sharp, isolated clicks in the cyclic samples.
  for(const name of ['chain','freehub']){
    const a=renderCue(name),energy=a.reduce((s,x)=>s+x*x,0);
    const changes=a.reduce((s,x,i)=>s+(x-a.at(i-1))**2,0);
    assert.ok(changes<energy*.2&&Math.abs(a[0]-a.at(-1))<.08,name);
  }
});

test('engines stay audible at full speed and coast down smoothly without tyre hiss',()=>{
  const loops=new Map(),pos={x:0,y:0,z:0};
  const sound=campusSound(volumes,{},{
    running:true,enabled:bus=>bus==='vehicles',hit(){},stop:slot=>loops.delete(slot),
    loop:(slot,bus,name,gain,pitch)=>loops.set(slot,{name,gain,pitch})
  });
  assert.ok(!cueNames.includes('tyres'));
  for(const [name,speed,cue] of [
    ['car',15.6,'engine'],['van',13,'engine'],['sports coupé',22,'sport'],
    ['roadster',19,'sport'],['luxury saloon',18.5,'engine'],['luxury SUV',16.5,'engine'],
    ['lorry',10,'diesel'],['bus',11,'diesel'],['loader',6.3,'diesel'],['dumper',5.4,'diesel']
  ]){
    const ride={kind:'car',name,speed};
    function drive(fraction,power=true){
      const state={activity:'car',speed:speed*fraction,braking:false};
      sound.update(1/60,pos,state,ride,state.speed,new Set(power?['KeyW']:[]));
      assert.deepEqual([...loops.keys()],['motor'],name);
      const motor=loops.get('motor');
      assert.equal(motor.name,cue);
      assert.ok(motor.pitch>.4&&motor.pitch<1.55&&motor.gain<.16,name);
      return motor;
    }
    const run=Array.from({length:101},(_,i)=>drive(i/100));
    assert.equal(run.filter((r,i)=>i&&r.pitch<run[i-1].pitch-.1).length,speed<7?0:3,name);
    const cruise=run[100];
    // Settle within 3 dB of the pull into top gear, even on the quieter cars.
    assert.ok(cruise.gain>=run[80].gain*10**(-3/20)&&cruise.gain<run[80].gain,name);
    assert.ok(cruise.pitch>=run[82].pitch,name);
    // Holding the accelerator through small speed fluctuations must not
    // bring back acceleration audio, even after several seconds at the cap.
    for(let i=0;i<300;i++)assert.deepEqual(drive(1-(i%4)*.01),cruise,name);
    let previous=drive(1,false);
    assert.ok(previous.gain>=cruise.gain*.5&&previous.gain<cruise.gain,name);
    assert.equal(previous.pitch,cruise.pitch,name);
    for(let i=99;i>=0;i--){
      const next=drive(i/100,false);
      assert.ok(next.pitch<=previous.pitch,name);
      previous=next;
    }
    if(speed>=7){
      const before=drive(.35),after=drive(.37);
      assert.ok(drive(.35).pitch<=after.pitch&&after.pitch<before.pitch,name);
    }
  }
});

test('the engine recording itself stays level through a complete loop',()=>{
  const window=Math.round(rate*.1);
  for(const cue of ['engine','sport','diesel']){
    const pcm=renderCue(cue),levels=[];
    for(let start=0;start<pcm.length;start+=rate/100){
      let power=0;
      for(let i=0;i<window;i++)power+=pcm[(start+i)%pcm.length]**2;
      levels.push(power/window);
    }
    const swing=10*Math.log10(Math.max(...levels)/Math.min(...levels));
    assert.ok(swing<1,cue+' volume swings by '+swing+' dB at fixed speed');
  }
});

test('engine loops have smooth seams and little high-frequency energy',()=>{
  for(const cue of ['engine','diesel','sport']){
    const pcm=renderCue(cue);
    assert.ok(Math.abs(pcm.at(-1)-pcm[0])<.02,cue);
    const energy=pcm.reduce((sum,v)=>sum+v*v,0);
    const changes=pcm.reduce((sum,v,i)=>sum+(v-pcm.at(i-1))**2,0);
    assert.ok(changes<energy*.005,cue);
  }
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
  assert.ok(hits[2][2]<.02);
  assert.ok(!court.toggle());
});
