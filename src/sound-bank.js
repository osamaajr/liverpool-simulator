// Short mono buffers built once on demand. Web Audio resamples and
// pans them during play. A private seed keeps audio out of the game's RNG.
import {rng,hash} from './geom.js';
import {trainers,cabin,door,starter,chain,freehub,stand,ambulance} from './foley.js';

export const rate=24000;
const tau=2*Math.PI;
const steps={stone:.21,asphalt:.23,grass:.275,gravel:.264,sand:.29,step:.19,rubber:.174,mulch:.255};
const lengths={
  ...steps,
  cloth:.36,seat:.43,
  unlock:.28,bump:.24,impact:.45,backfire:.17,
  bell:1.12,checkpoint:.3,
  dribble:.31,swish:.35,rim:.5,squeak:.19,throw:.18,punch:.33,plates:.46,grip:.21,strap:.35,
  strike:.135,floor:.155,glass:.21,mesh:.26,net:.18,
  bat:.089,table:.112,volley:.185,
  call:.93,warble:1.28,cricket:1.42,clock:4.8
};
const loops={electric:.86,wheels:1.73,tracks:1,siren:2.4,horn:1,screech:1.91};
const clips={door,chain,freehub,stand,ambulance};
const engines=['engine','sport','diesel'];
export const cueNames=[...Object.keys(lengths),...Object.keys(loops),...engines,...Object.keys(clips),'starter'];

// Bring the embedded mono recordings up to the mixer rate. Interpolate
// through the wrap point too, so sustained sounds have no edge click.
function recording(encoded){
  const bytes=atob(encoded),pcm=new Float32Array(bytes.length);
  for(let i=0;i<bytes.length;i+=2){
    const word=bytes.charCodeAt(i)|(bytes.charCodeAt(i+1)<<8);
    pcm[i]=(word>=32768?word-65536:word)/32768;
  }
  for(let i=1;i<pcm.length;i+=2)pcm[i]=(pcm[i-1]+pcm[(i+1)%pcm.length])*.5;
  return pcm;
}

function motor(name){
  const pcm=recording(cabin);
  if(name==='engine')return pcm;
  // Use the same firing pattern across the fleet. Lift the upper engine
  // harmonics on sports cars and favour the low end on heavy vehicles.
  const sport=name==='sport';
  let low=0;
  for(let i=-512;i<pcm.length;i++){
    const x=pcm[i<0?pcm.length+i:i];
    low+=.031*(x-low);
    if(i>=0)pcm[i]=sport?Math.tanh(1.36*x+.65*(x-low)):Math.tanh(.72*x+.85*low);
  }
  return pcm;
}

export function renderCue(name,variant=0){
  if(engines.includes(name))return motor(name);
  if(Object.hasOwn(clips,name))return recording(clips[name]);
  if(name==='starter'){
    // Leave room for the door closing before the ignition catches.
    const turn=recording(starter),delay=Math.round(.18*rate);
    const pcm=new Float32Array(delay+turn.length);
    pcm.set(turn,delay);
    return pcm;
  }
  const random=rng(Math.floor(hash(name+variant)*2**32));
  const duration=lengths[name]??loops[name];
  if(!duration)throw Error('Unknown sound '+name);
  const frames=Math.round(rate*duration);
  const overlap=loops[name]&&name!=='horn'?1920:0;
  const samples=new Float32Array(frames+overlap);

  // Short resonances, with an optional pitch sweep and vibrato. Frequency
  // is integrated so even a very fast attack starts without a discontinuity.
  function tone(at,len,hz,amp,end=hz,decay=6,vibrato=0,attack=.002){
    const start=Math.round(at*rate),n=Math.round(len*rate);
    let phase=0;
    for(let i=0;i<n&&start+i<samples.length;i++){
      const u=i/n,t=i/rate;
      phase+=tau*(hz+(end-hz)*u+vibrato*Math.sin(39*t))/rate;
      const env=Math.min(1,t/attack,(len-t)/.009)*Math.exp(-decay*u);
      samples[start+i]+=amp*env*Math.sin(phase);
    }
  }
  // Band-limited noise for scrapes, soft impacts and air in a resonator.
  function noise(at,len,low,high,amp,decay=5,attack=.001){
    const a=1-Math.exp(-tau*high/rate),b=1-Math.exp(-tau*low/rate);
    const start=Math.round(at*rate),n=Math.round(len*rate);
    let l=0,h=0;
    for(let i=0;i<n&&start+i<samples.length;i++){
      const v=random()*2-1;
      h+=a*(v-h);l+=b*(v-l);
      samples[start+i]+=amp*(h-l)*Math.min(1,i/(rate*attack))*Math.exp(-decay*i/n);
    }
  }
  function tap(at,hz,amp){
    tone(at,.109,hz,amp,hz*.69);
    noise(at,.046,370,6500,amp*.85);
  }
  function scatter(at,n,len,amp,low,high){
    for(let i=0;i<n;i++){
      const t=random();
      noise(at+t*len,.005+.031*random(),low,high,amp*(1-t*.72)*(.3+random()));
    }
  }
  // Dead, yielding contact. Three low-pass stages keep the heel and the
  // little wheels out of the bright hiss band, even at higher playback rates.
  function rub(at,len,low,high,amp,attack,decay){
    const start=Math.round(at*rate),n=Math.round(len*rate);
    const a=1-Math.exp(-tau*high/rate),b=1-Math.exp(-tau*low/rate);
    const gain=amp/Math.sqrt(a);
    let u=0,v=0,w=0,base=0;
    for(let i=0;i<n&&start+i<samples.length;i++){
      u+=a*(random()*2-1-u);v+=a*(u-v);w+=a*(v-w);base+=b*(w-base);
      const env=Math.min(1,i/(attack*rate))*Math.exp(-decay*i/n);
      samples[start+i]+=gain*(w-base)*env;
    }
  }
  function footfall(){
    const sole=recording(trainers[variant%trainers.length]);
    // Soft ground absorbs the leading tap. Keep the textures short and
    // behind the shoe, including on a flight of hard steps.
    const cutoff={stone:1840,step:1390,asphalt:1230,rubber:820,grass:540,sand:375,gravel:960,mulch:690}[name];
    const a=1-Math.exp(-tau*cutoff/rate);
    let tap=0;
    for(let i=0;i<sole.length;i++){
      tap+=a*(sole[i]-tap);
      samples[i]=tap;
    }
    if(name==='grass')rub(.009,.155,480,2180,.24,.025,3);
    if(name==='sand')rub(.012,.195,180,960,.28,.036,2.8);
    if(name==='asphalt')rub(.025,.087,420,1480,.105,.017,3);
    if(name==='mulch'||name==='gravel'){
      const gravel=name==='gravel';
      rub(.016,.145,245,gravel?1420:780,.23,.017,3);
      scatter(.02,gravel?21:12,.117,gravel?.13:.09,gravel?570:320,gravel?2750:1250);
    }
  }
  if(loops[name]){
    const span=samples.length/rate;
    if(name==='wheels'||name==='electric'){
      // Mix the low hub vibration separately from the sound of the tyres
      // so the wheels can keep rolling after the rider releases the controls.
      const hub=name==='electric';
      rub(0,span,hub?76:96,hub?196:356,hub?1:.59,.012,0);
      rub(0,span,230,hub?410:1060,hub?.15:.12,.015,0);
      for(let i=0;i<samples.length;i++){
        const t=i/rate;
        samples[i]*=.8+.14*Math.sin(tau*11*t)+.07*Math.sin(tau*3.1*t);
      }
      if(!hub)for(let t=.03;t<span;t+=.066+.25*random()){
        const level=.28+random()*.51;
        rub(t,.046,117,740,level,.003,3.6);
        rub(t+.087,.053,99,640,level*.71,.004,4);
      }
    }else if(name==='screech'){
      // Sliding rubber alternately catches and lets go. Two independently
      // wandering resonances sit above the lower, rough contact sound.
      rub(0,span,180,1850,.91,.003,0);
      for(const base of [937,1216]){
        let phase=0,drift=0,flutter=0,grain=0;
        for(let i=0;i<samples.length;i++){
          drift=.998*drift+.002*(2*random()-1);
          flutter=.96*flutter+.04*(2*random()-1);
          grain=.67*grain+.33*(2*random()-1);
          const t=i/rate;
          phase+=tau*base/rate*(1+1.8*drift+.37*flutter+.023*Math.sin(37*t));
          const pressure=.29+.13*Math.sin(29*t+base)+.15*flutter;
          samples[i]+=pressure*((1+.54*grain)*Math.sin(phase)+.21*Math.sin(2*phase));
        }
      }
    }else if(name==='horn'){
      // Both reeds and their slight pitch movement finish whole cycles in
      // one second. The mixer shapes each press, so a hold has no seam.
      for(let i=0;i<frames;i++){
        const t=tau*i/rate;
        const low=395*t+.17*Math.sin(6*t),high=492*t+.14*Math.sin(7*t);
        for(let h=1;h<=6;h++)samples[i]+=(Math.sin(h*low)+Math.sin(h*high))/h;
      }
    }else if(name==='siren'){
      // A continuous up/down wail, with the oscillator in phase each lap.
      for(let i=0;i<samples.length;i++){
        const t=i/rate,w=tau*840*t-240*duration*Math.sin(tau*t/duration);
        samples[i]=Math.sin(w)+.18*Math.sin(3*w);
      }
    }else if(name==='tracks'){
      const n=9;
      for(let j=0;j<=n+1;j++){
        const at=(j+.03*random())/n,amp=.28+random()*.44;
        noise(at,.095,140,2700,amp);
        tone(at,.117,179,amp*.22);
      }
    }
    // Equal-power splice for sounds with an overlap.
    for(let i=0;i<overlap;i++){
      const t=i/overlap*Math.PI/2;
      samples[i]=samples[i]*Math.sin(t)+samples[frames+i]*Math.cos(t);
    }
  }else if(steps[name])footfall();
  else switch(name){
    case 'seat':
      tone(.06,.31,235,.14,161,3,13,.02);tap(.04,118,.31);
      // fall through
    case 'cloth':
      noise(0,.29,380,4100,.55,3,.064);noise(.092,.22,780,6000,.36,4,.053);break;
    case 'unlock':
      tap(0,660,.33);tone(.022,.19,1280,.38,1510,3,0,.01);break;
    case 'backfire':
      // A sharp pressure wave, a low, short-lived exhaust resonance and
      // a much quieter ragged tail. No change to the sustained engine loop.
      noise(0,.016,620,7200,1.45,4,.0003);
      rub(.001,.078,85,1350,1.18,.0006,4.8);
      tone(.001,.061,161,.85,61,3.8,0,.0008);
      tone(.003,.113,91,.55,58,4.6);
      noise(.012,.045,340,4600,.57,5);
      rub(.024,.14,65,770,.45,.003,4.6);
      break;
    case 'impact':
      noise(.025,.38,55,1900,1.44);scatter(.04,24,.21,.38,350,5900);tap(.059,210,.44);
      // fall through
    case 'bump':
      tone(0,.2,94,.77,44);noise(0,.154,65,670,1.26);tap(.032,155,.39);break;
    case 'checkpoint':
      // A soft glass ping with a brief upward attack and a clean tail.
      tone(0,.047,545,.22,841,3.3,0,.004);
      tone(.009,.29,834,.64,848,4.6,0,.006);
      tone(.009,.17,1670,.115,1696,5,0,.005);
      break;
    case 'bell':
      for(const t of [0,.109]){
        tap(t,870,.21);
        for(const [f,a] of [[1760,.44],[1773,.21],[4358,.17],[6514,.089]])tone(t,1,f,a);
      }
      break;
    case 'dribble':
      noise(0,.073,200,2800,1.5);tone(0,.24,182,.61,109);tone(.004,.21,331,.23,291);
      tone(.006,.15,693,.16,508);noise(.015,.22,100,840,.58);break;
    case 'rim':
      tap(0,232,.82);tone(.002,.458,646,.32);tone(.004,.27,1271,.25);tone(.004,.21,977,.22);break;
    case 'swish':
      noise(0,.29,1200,7300,.81,4,.066);scatter(.014,25,.21,.38,2200,6100);break;
    case 'squeak':
      tone(0,.084,1190,.37,1890,1.8,134,.012);tone(.06,.115,1490,.27,773,3,74,.02);
      noise(0,.146,880,4800,.34);break;
    case 'throw':noise(0,.166,300,3300,1,3,.049);tap(.004,200,.14);break;
    case 'punch':
      tone(0,.17,123,.85,56);noise(0,.145,68,1620,2);noise(.002,.083,600,6000,.53);
      scatter(.045,9,.151,.14,1700,5500);break;
    case 'plates':
      for(const t of [0,.024,.068]){
        tap(t,245,.44);tone(t,.31,1322,.12);tone(t,.28,829,.19);tone(t,.23,2796,.093);
      }
      break;
    case 'grip':noise(0,.112,280,2700,.91);tap(.013,196,.39);tone(.022,.17,827,.06);break;
    case 'strap':noise(0,.28,340,3200,.56,3,.067);tone(.035,.27,641,.063,318,3,57,.034);break;
    case 'volley':
      tone(0,.176,188,.8,119,5);
      tone(.002,.12,327,.29,245,6);
      noise(0,.063,470,4700,.77,5);
      noise(.008,.139,110,910,.42,4);break;
    case 'bat':case 'table':{
      const hz=(name==='bat'?1010:668)*(1+.035*random());
      noise(0,.017,920,8800,.9,6,.0003);
      tone(0,duration,hz,.64,hz*.94,7,0,.00055);
      tone(0,.045,hz*2.3,.28);
      tone(0,duration,3010,.19);
      break;
    }
    case 'strike':case 'floor':case 'glass':case 'mesh':case 'net':{
      const hz={strike:204,floor:354,glass:192,mesh:768,net:270}[name];
      tone(0,duration,hz,.56,hz*.83);tone(0,duration,hz*2.61,.22);
      noise(0,duration,260,6200,name==='net'?1.35:.78);
      if(name==='mesh')scatter(0,21,.16,.65,950,5400);
      if(name==='glass')tone(.005,.191,1010,.14);
      break;
    }
    case 'clock':
      for(const [f,a,len] of [[195,.3,4.72],[390,.65,4.3],[468,.37,3.6],[795,.29,3],[1177,.14,2.3],[1731,.11,1.5]])
        tone(0,len,f,a,f,5,.47,.008);
      break;
    case 'cricket':{
      const pitch=3700+random()*780,period=.31+.07*random(),count=2+variant%3;
      for(let j=0;j<count;j++){
        const at=j*period+.021*random(),pulses=random()<.5?3:4;
        for(let i=0;i<pulses;i++){
          const t=at+i*.029,f=pitch*(.99+.022*random());
          const level=Math.sin(Math.PI*(i+.7)/(pulses+.4));
          tone(t,.019,f,level,f*.967,.56,21,.005);
          noise(t,.018,3200,5400,.12*level,2,.004);
        }
      }
      break;
    }
    case 'call':case 'warble':{
      const base=1830+random()*800;
      for(const t of name==='call'?[0,.18,.55]:[0,.237,.385,.514,.93]){
        const a=base+random()*530,b=a*(random()>.45?1.32:.72),len=.084+random()*.122;
        tone(t,len,a,.33,b,2.3,75,.025);
        tone(t,len,a*2,.045,b*2,2.7,121,.021);
      }
      break;
    }
  }
  let peak=.001,energy=0;
  for(let i=0;i<frames;i++){
    if(!loops[name])samples[i]*=Math.min(1,i/12,(frames-i)/384);
    peak=Math.max(peak,Math.abs(samples[i]));
    energy+=samples[i]*samples[i];
  }
  // Match the weight of successive steps. Peak normalisation alone
  // makes a broad, soft scuff louder than a short heel contact.
  const gain=steps[name]?Math.min(.9/peak,.084/Math.sqrt(energy/frames)):.92/peak;
  const result=samples.subarray(0,frames);
  for(let i=0;i<frames;i++)result[i]*=gain;
  return result;
}
