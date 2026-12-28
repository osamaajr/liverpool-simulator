// Short mono buffers synthesised once on demand. Web Audio resamples and
// pans them during play. A private seed keeps audio out of the game's RNG.
import {rng,hash} from './geom.js';

export const rate=24000;
const tau=2*Math.PI;
const lengths={
  stone:.225,grass:.29,gravel:.27,sand:.28,step:.24,cloth:.36,seat:.43,
  door:.42,starter:.65,stand:.32,unlock:.28,brake:.41,bump:.24,impact:.45,
  horn:.39,bell:1.12,servo:.88,latch:.17,
  dribble:.31,swish:.35,rim:.5,squeak:.19,throw:.18,punch:.33,plates:.46,grip:.21,strap:.35,
  strike:.135,floor:.155,glass:.21,mesh:.26,net:.18,
  call:.93,warble:1.28,clock:4.8
};
const loops={engine:1.5,sport:1.5,diesel:2,tyres:1.5,electric:1,chain:1,ratchet:1,tracks:1,traffic:5};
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
    }else if(name==='electric'){
      for(let i=0;i<samples.length;i++){
        const t=i/rate,p=tau*242*t+.044*Math.sin(tau*16*t);
        samples[i]=Math.sin(p)+.26*Math.sin(2*p)+.19*Math.sin(4*p);
      }
      noise(0,span,190,2300,1.9,0);
    }else if(name==='chain'||name==='ratchet'||name==='tracks'){
      const heavy=name==='tracks',n=heavy?9:name==='chain'?26:17;
      for(let j=0;j<=n+1;j++){
        const at=(j+.03*random())/n,amp=.28+random()*.44;
        noise(at,heavy?.095:.021,heavy?140:1700,heavy?2700:7700,amp);
        tone(at,heavy?.117:.018,heavy?179:name==='chain'?825:2900,amp*.22);
      }
    }else{
      const city=name==='traffic';
      noise(0,span,48,city?210:410,1,0);
      noise(0,span,260,city?1350:2900,city?.21:.38,0);
      noise(0,span,2200,6000,.036,0);
      if(city)for(let i=0;i<samples.length;i++){
        const t=i/rate;
        samples[i]*=.78+.16*Math.sin(t*2.4)+.055*Math.sin(t*6);
        samples[i]+=.013*Math.sin(tau*93*t+24*Math.sin(t))+.005*Math.sin(tau*171*t+58*Math.sin(t));
      }
    }
    // Equal-power splice across the seam of every sustained sound.
    for(let i=0;i<overlap;i++){
      const t=i/overlap*Math.PI/2;
      samples[i]=samples[i]*Math.sin(t)+samples[frames+i]*Math.cos(t);
    }
  }else switch(name){
    case 'stone':case 'step':case 'grass':case 'sand':case 'gravel':{
      const soft=name==='grass'||name==='sand',toe=.041+random()*.023;
      tone(0,.105,soft?98:132,.65,68);
      noise(0,.11,48,soft?480:1040,1.7);
      noise(toe,.118,76,660,1.5);
      noise(toe+.003,.1,1100,5500,.22);
      if(name==='gravel')scatter(.002,54,.194,.82,600,5200);
      else if(soft){
        noise(.014,.24,320,3500,.9,3,.038);
        scatter(.002,32,.2,.5,name==='sand'?710:1800,6400);
      }else{
        tap(.002,390,.23);tap(toe,264,.16);
        noise(.003,.077,1600,7300,.44);
        if(name==='step')tone(.012,.212,246,.23,217);
      }
      break;
    }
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
  let peak=.001;
  for(let i=0;i<frames;i++){
    if(!overlap)samples[i]*=Math.min(1,i/12,(frames-i)/384);
    peak=Math.max(peak,Math.abs(samples[i]));
  }
  const result=samples.subarray(0,frames);
  for(let i=0;i<frames;i++)result[i]*=.92/peak;
  return result;
}
