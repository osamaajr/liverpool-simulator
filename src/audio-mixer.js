import {rate,renderCue} from './sound-bank.js';

export const volumes={master:75,actions:80,vehicles:70,sports:85,ambience:55};
const buses=['actions','vehicles','sports','ambience'];

// One device for the lifetime of the page. Only the race results can
// allow a final one-shot to finish. Pause and full mute stop all voices.
export function audioMixer(settings,create=()=>new AudioContext()){
  let ctx,output,active=false,running=false,sleep,unavailable=false;
  const channels={},samples=new Map(),voices=new Set(),loops=new Map();
  let exhaustCurve;
  function open(){
    ctx=create();
    output=ctx.createGain();
    output.gain.value=0;
    const limiter=ctx.createDynamicsCompressor();
    limiter.threshold.value=-8;limiter.knee.value=6;limiter.ratio.value=10;
    limiter.attack.value=.003;limiter.release.value=.14;
    output.connect(limiter);limiter.connect(ctx.destination);
    for(const bus of buses){
      channels[bus]=ctx.createGain();
      channels[bus].connect(output);
    }
  }
  function glide(param,value,time=.025){
    param.setTargetAtTime(value,ctx.currentTime,time);
  }
  function resume(){
    if(running&&ctx.state!=='running')ctx.resume().catch(()=>{});
  }
  function sync(playing=active,tail){
    active=playing;
    const enable=active&&!settings.muted&&settings.master>0&&buses.some(k=>settings[k]>0);
    if(!enable){
      if(!running&&!voices.size)return;
      running=false;
      let ringOut=0;
      for(const v of voices){
        if(!active&&v.name===tail&&!v.source.loop&&!settings.muted&&settings.master&&settings[v.bus]){
          ringOut=Math.max(ringOut,v.source.buffer.duration/v.source.playbackRate.value);
          continue;
        }
        glide(v.level.gain,0,.006);
        v.source.stop(ctx.currentTime+.038);
        voices.delete(v);
      }
      if(!ringOut)glide(output.gain,0,.006);
      loops.clear();
      clearTimeout(sleep);
      sleep=setTimeout(()=>ctx.suspend().catch(()=>{}),65+1000*ringOut);
      return;
    }
    if(unavailable)return;
    if(!ctx){
      try{open()}catch{
        unavailable=true;
        ctx?.close().catch(()=>{});
        return;
      }
    }
    clearTimeout(sleep);
    running=true;
    resume();
    glide(output.gain,settings.master/100);
    for(const bus of buses)glide(channels[bus].gain,settings[bus]/100);
  }

  function start(bus,name,gain,pitch,pan,loop,variant){
    const key=name+variant;
    if(!samples.has(key)){
      const pcm=renderCue(name,variant);
      const buffer=ctx.createBuffer(1,pcm.length,rate);
      buffer.getChannelData(0).set(pcm);
      samples.set(key,buffer);
    }
    const source=ctx.createBufferSource(),level=ctx.createGain();
    const stereo=ctx.createStereoPanner?.();
    source.buffer=samples.get(key);
    source.loop=loop;
    source.playbackRate.value=pitch;
    level.gain.value=loop?0:gain;
    source.connect(level);
    if(stereo){
      stereo.pan.value=pan;
      level.connect(stereo);
      stereo.connect(channels[bus]);
    }else level.connect(channels[bus]);
    const voice={source,level,stereo,bus,name};
    voices.add(voice);
    source.onended=()=>{
      voices.delete(voice);
      source.disconnect();level.disconnect();stereo?.disconnect();
    };
    source.start();
    return voice;
  }
  function enabled(bus){return running&&settings[bus]>0}
  function hit(bus,name,gain,pitch=1,pan=0,variant=0){
    if(!enabled(bus)||voices.size>=26||gain<.002)return;
    start(bus,name,gain,pitch,pan,false,variant);
  }
  function stop(slot){
    const v=loops.get(slot);
    if(!v)return;
    loops.delete(slot);
    if(slot==='horn'){
      // Down and up can arrive in one audio block. Preserve a short chirp
      // while freeing the slot immediately for the next press.
      const end=Math.max(ctx.currentTime,v.started+.025);
      v.level.gain.setTargetAtTime(0,end,.004);
      v.source.stop(end+.03);
      return;
    }
    glide(v.level.gain,0,.014);
    v.source.stop(ctx.currentTime+.09);
  }
  // A parallel path from the same recording keeps the exhaust locked
  // to the crank through every pitch change, even on a fast lift-off.
  const cutoffHz=300,shelfDb=13;
  function exhaustPath(source,level){
    const intake=ctx.createBiquadFilter(),pipe=ctx.createBiquadFilter();
    intake.type='highpass';
    intake.frequency.value=cutoffHz;
    intake.Q.value=-3;
    const bite=ctx.createBiquadFilter();
    bite.type='highshelf';
    bite.frequency.value=770;
    bite.gain.value=shelfDb;
    // Saturate the two halves unequally to bring out even harmonics.
    // Invert the return so the filtered low mids reinforce the dry motor.
    const drive=ctx.createWaveShaper();
    exhaustCurve??=Float32Array.from({length:1025},(_,i)=>-Math.tanh((i<512?6:13)*(i/512-1)));
    drive.curve=exhaustCurve;
    pipe.type='bandpass';
    pipe.frequency.value=410;
    pipe.Q.value=.24;
    const wet=ctx.createGain();
    wet.gain.value=0;
    source.connect(intake).connect(bite).connect(drive).connect(pipe).connect(wet).connect(level);
    return {wet:wet.gain,shelf:bite.gain,cutoff:intake.frequency};
  }
  // Only smooth changes to the live sources. Do not create new oscillators
  // or enqueue constant parameter values on each physics substep.
  function loop(slot,bus,name,gain,pitch=1,{pan=0,variant=0,exhaust=0,bite=0}={}){
    if(!enabled(bus)||gain<.001){stop(slot);return}
    let v=loops.get(slot);
    if(v?.name!==name){
      stop(slot);
      if(voices.size>=26)return;
      v=start(bus,name,gain,pitch,pan,true,variant);
      if(slot==='horn')v.started=ctx.currentTime;
      loops.set(slot,v);
    }
    const engine=slot==='rival'||((slot==='motor'||slot.endsWith(':motor'))&&name!=='electric');
    if(exhaust&&!v.pipe)v.pipe=exhaustPath(v.source,v.level);
    if(v.pipe){
      if(v.exhaust!==exhaust)glide(v.pipe.wet,exhaust,exhaust<v.exhaust ? .039 : .03);
      if((v.bite??0)!==bite){
        // Open the upper harmonics while easing bass out of the drive.
        // The direct signal keeps the low engine note steady underneath.
        glide(v.pipe.shelf,shelfDb+bite,.04);
        glide(v.pipe.cutoff,cutoffHz+7*bite,.065);
      }
      v.bite=bite;
    }
    v.exhaust=exhaust;
    if(v.gain!==gain){
      const response=engine&&gain<v.gain ? .17 : .05;
      glide(v.level.gain,gain,slot==='horn' ? .003 : response);
    }
    if(v.pitch!==pitch){
      const response=exhaust ? (pitch<v.pitch ? .045 : .072) : (engine ? .115 : .044);
      glide(v.source.playbackRate,pitch,response);
    }
    if(v.stereo&&v.pan!==pan)glide(v.stereo.pan,pan,.055);
    v.gain=gain;v.pitch=pitch;v.pan=pan;
  }
  return {sync,resume,enabled,hit,loop,stop,get running(){return running}};
}
