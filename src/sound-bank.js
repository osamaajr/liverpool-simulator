// Short mono buffers synthesised once on demand. Web Audio resamples and
// pans them during play. A private seed keeps audio out of the game's RNG.
import {rng,hash} from './geom.js';

export const rate=24000;
const tau=2*Math.PI;
const steps={stone:.21,asphalt:.23,grass:.275,gravel:.264,sand:.29,step:.19,rubber:.174,mulch:.255};
const lengths={
  ...steps,
  cloth:.36,seat:.43,
  door:.42,starter:.65,stand:.32,unlock:.28,brake:.41,bump:.24,impact:.45,
  horn:.39,bell:1.12,servo:.88,latch:.17,
  dribble:.31,swish:.35,rim:.5,squeak:.19,throw:.18,punch:.33,plates:.46,grip:.21,strap:.35,
  strike:.135,floor:.155,glass:.21,mesh:.26,net:.18,
  call:.93,warble:1.28,cricket:1.42,clock:4.8
};
const loops={engine:1.5,sport:1.5,diesel:2,tyres:1.5,electric:.86,wheels:1.73,chain:1,ratchet:1,tracks:1};
export const cueNames=[...Object.keys(lengths),...Object.keys(loops)];

export function renderCue(name,variant=0){
  const random=rng(Math.floor(hash(name+variant)*2**32));
  const duration=lengths[name]??loops[name];
  if(!duration)throw Error('Unknown sound '+name);
  const frames=Math.round(rate*duration);
  const overlap=loops[name]?1920:0;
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
    const soft=['grass','mulch','sand'].includes(name);
    const heel=.01+random()*.012,toe=heel+.047+random()*.032;
    const cut=(soft?175:name==='rubber'?213:265)*(.85+random()*.3);
    // A short brush before contact, weight on the heel and a softer,
    // independent roll onto the ball of the foot. Avoid resonant tones.
    rub(0,heel+.032,380,1850,.12,heel*.74,2.8);
    rub(heel,.106,54,cut,.78,soft?.016:.008,4.5);
    rub(toe,.109,77,cut*1.31,.31+.25*random(),.009,4.4);
    rub(toe+.008,.104,340,1620,.09+.08*random(),.023,3.3);
    switch(name){
      case 'stone':case 'step':{
        const stair=name==='step';
        rub(heel,stair?.04:.068,220,stair?1270:926,.34,.004,4.3);
        rub(toe,.06,330,1320,stair?.29:.2,.004,5);
        rub(toe+.01,.099,700,2840,stair?.041:.072,.02,3.1);
        break;
      }
      case 'asphalt':
        rub(heel,.106,190,700,.29,.01,4.5);
        rub(heel,.13,520,2260,.14,.013,3.9);
        scatter(toe,16,.094,.057,710,3250);
        break;
      case 'rubber':
        rub(heel,.095,130,540,.32,.01,5);
        break;
      case 'grass':
        rub(.002,.152,480,2550,.16,.033,3.3);
        rub(toe,.167,880,3510,.106,.042,3.2);
        scatter(heel,25,.149,.053,1070,4160);
        break;
      case 'sand':
        rub(.004,.202,120,710,.37,.041,3);
        rub(toe,.192,425,1970,.145,.06,2.85);
        scatter(toe,44,.16,.023,980,3400);
        break;
      case 'mulch':case 'gravel':{
        const chips=name==='mulch';
        rub(.008,.16,210,chips?900:1610,.22,.018,3.3);
        // Loose grains crunch in two clusters, with a few settling late.
        for(const t of [heel,toe]){
          scatter(t,chips?9:19,.089,chips?.135:.153,chips?390:660,chips?1850:3720);
          rub(t+random()*.02,.047,240,1150,.23,.003,4.7);
        }
        scatter(.132,7,.089,.058,630,chips?1800:3350);
        break;
      }
    }
  }
  if(loops[name]){
    const span=samples.length/rate;
    if(name==='engine'||name==='diesel'||name==='sport'){
      // Uneven combustion pulses, intake rasp and the slower crankshaft.
      const heavy=name==='diesel',sport=name==='sport',hz=heavy?23:sport?40:32;
      let hiss=0;
      for(let i=0;i<samples.length;i++){
        const t=i/rate,p=tau*hz*t+.1*Math.sin(4*t)+.04*Math.sin(16*t);
        const pulse=Math.pow(.5+.5*Math.cos(p),6);
        hiss+=.25*(random()*2-1-hiss);
        samples[i]=.55*Math.sin(p)+.48*Math.sin(2*p+.74)+.25*Math.sin(3*p)+
          .31*Math.sin(1.5*p)+.23*Math.sin(4*p+.45)+.12*Math.sin(5.5*p)+
          pulse*(.2*Math.sin(8*p)+hiss*(heavy?2.8:1.35))+.21*hiss;
        if(sport)samples[i]+=.45*Math.sin(3*p+.43)+.27*Math.sin(4.5*p)+.16*Math.sin(6*p+.3);
      }
    }else if(name==='wheels'||name==='electric'){
      // Small rubber tyres over imperfections. The short, low hub vibration
      // is mixed separately and only under acceleration.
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
    }else if(name==='chain'||name==='ratchet'||name==='tracks'){
      const heavy=name==='tracks',n=heavy?9:name==='chain'?26:17;
      for(let j=0;j<=n+1;j++){
        const at=(j+.03*random())/n,amp=.28+random()*.44;
        noise(at,heavy?.095:.021,heavy?140:1700,heavy?2700:7700,amp);
        tone(at,heavy?.117:.018,heavy?179:name==='chain'?825:2900,amp*.22);
      }
    }else if(name==='tyres'){
      noise(0,span,48,410,1,0);
      noise(0,span,260,2900,.38,0);
      noise(0,span,2200,6000,.036,0);
    }
    // Equal-power splice across the seam of every sustained sound.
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
    case 'starter':
      for(let i=0;i<6;i++){tap(i*.061,117,.36);noise(i*.061,.068,55,940,.91)}
      tone(.06,.55,67,.2,132,1,6,.1);noise(.32,.32,50,280,1.24,3,.067);break;
    case 'door':
      tap(0,610,.4);tap(.072,320,.31);noise(.061,.24,49,1250,1.6);
      tone(.066,.31,103,.8,61);tone(.076,.23,180,.3,149);tap(.147,535,.24);break;
    case 'stand':
      tap(.008,430,.54);tap(.072,800,.49);tone(.072,.24,1350,.11);break;
    case 'unlock':
      tap(0,660,.33);tone(.022,.19,1280,.38,1510,3,0,.01);break;
    case 'brake':
      noise(0,.38,610,4100,.56,3,.04);tone(.014,.34,1420,.1,780,2.8,43,.06);break;
    case 'impact':
      noise(.025,.38,55,1900,1.44);scatter(.04,24,.21,.38,350,5900);tap(.059,210,.44);
      // fall through
    case 'bump':
      tone(0,.2,94,.77,44);noise(0,.154,65,670,1.26);tap(.032,155,.39);break;
    case 'horn':
      for(const f of [395,492])for(let i=1;i<=6;i++)
        tone(0,.335,f*i,1/i,(f-2)*i,.24,1.1,.014);
      break;
    case 'bell':
      for(const t of [0,.109]){
        tap(t,870,.21);
        for(const [f,a] of [[1760,.44],[1773,.21],[4358,.17],[6514,.089]])tone(t,1,f,a);
      }
      break;
    case 'servo':
      tone(.01,.81,294,.18,325,.34,3,.075);tone(.01,.81,567,.09,630,.76,3,.06);
      noise(.005,.81,180,1660,.48,.38,.056);tap(0,184,.42);break;
    case 'latch':tap(0,330,.49);tap(.029,189,.48);break;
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
    if(!overlap)samples[i]*=Math.min(1,i/12,(frames-i)/384);
    peak=Math.max(peak,Math.abs(samples[i]));
    energy+=samples[i]*samples[i];
  }
  // Match the weight of successive steps. Peak normalisation alone
  // makes a broad, soft scuff louder than a short heel contact.
  const gain=steps[name]?Math.min(.92/peak,.115/Math.sqrt(energy/frames)):.92/peak;
  const result=samples.subarray(0,frames);
  for(let i=0;i<frames;i++)result[i]*=gain;
  return result;
}
