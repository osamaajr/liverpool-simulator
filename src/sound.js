import {rng} from './geom.js';
import {spatial} from './sound-map.js';
import {audioMixer} from './audio-mixer.js';
import {SUNRISE,SUNSET} from './time-of-day.js';

const clock={x:28.27,z:40.72}; // Jubilee clock, Victoria Building
const heavy=new Set(['bus','lorry','loader','dumper','roller','excavator']);
const sportsCars=new Set(['sports coupé','roadster']);
const luxuryCars=new Set(['luxury saloon','luxury SUV']);
const transport=new Set(['car','bike','scooter']);
const clamp=x=>Math.max(0,Math.min(1,x));
const footLevel={stone:.17,step:.165,asphalt:.16,rubber:.144,grass:.14,sand:.132,gravel:.15,mulch:.147};

export function campusSound(settings,map,mix=audioMixer(settings)){
  const random=rng(2107);
  const afterDark=()=>settings.time<SUNRISE||settings.time>=SUNSET;
  let listener,yaw=0,time=0,nextCall=2,night=afterDark(),quarter;
  let lastFoot=0,nextContact=0,rollingSurface;
  let lastRide,previousSpeed=0,braking=false,nextHorn=0,nextImpact=0,nextBump=0;
  function hit(bus,name,gain,pitch=1,pan=0){
    mix.hit(bus,name,gain,pitch,pan);
  }
  function at(bus,name,point,gain,pitch=1,range=10){
    if(!listener||!mix.enabled(bus))return;
    const s=spatial(listener,yaw,point,range);
    hit(bus,name,s.gain*gain,pitch,s.pan);
  }
  function step(p,sprint,side,rise,weight=1){
    if(!mix.enabled('actions'))return;
    const finish=map.surface(p.x,p.z);
    const stair=(finish==='stone'||finish==='asphalt')&&Math.abs(rise)>.115;
    const surface=stair?'step':finish;
    lastFoot=(lastFoot+1+Math.floor(random()*5))%6;
    const gain=footLevel[surface]*weight*(sprint?1.29:1)*(.9+.19*random());
    mix.hit('actions',surface,gain,(sprint?1.055:1)*(.93+.135*random()),side*.095,lastFoot);
  }
  function surroundings(flying){
    if(!mix.enabled('ambience'))return;
    if(night!==afterDark()){
      night=afterDark();
      // Let the last call finish during the lighting fade.
      nextCall=time+1.85+random()*.86;
    }
    const {x,y,z}=listener;
    // Follow the Jubilee dial, including the last quarter before midnight.
    // Menu changes reset the previous quarter, and time jumps skip catch-up.
    const current=Math.floor(settings.time/15);
    if(current===(quarter+1)%96&&Math.hypot(x-clock.x,z-clock.z)<132)
      at('ambience','clock',clock,.21,1,58);
    quarter=current;
    // Discrete calls leave actual silence between them, even at the kerb.
    if(time<nextCall)return;
    nextCall=time+2;
    const altitude=flying?1/(1+(Math.max(0,y)/24)**2):1;
    if(altitude<.22)return;
    const source=map.tree(x,z,random)??(night&&map.surface(x,z)==='grass'?listener:null);
    if(!source)return;
    const s=spatial(listener,yaw,source,15);
    const street=map.road(x,z);
    const gain=s.gain*altitude*(street?.distance < 6 ? .62 : 1);
    const name=night?'cricket':random()<.5?'call':'warble';
    mix.hit('ambience',name,gain*(night ? .047 : .075),
      night ? .91+.15*random() : .81+random()*.34,s.pan,Math.floor(random()*4));
    nextCall=time+(night?3.5+random()*6:5+random()*10);
  }

  function horn(ride){
    if(time<nextHorn)return;
    if(ride.kind==='car'){
      hit('vehicles','horn',.235,heavy.has(ride.name)?.69:1);
      nextHorn=time+.44;
    }else{
      hit('vehicles','bell',.18,ride.kind==='bike'?1:1.26);
      nextHorn=time+.55;
    }
  }
  function impact(speed){
    if(speed<2||time<nextImpact)return;
    hit('vehicles','impact',.25+.48*clamp(speed/13),.88+.22*random());
    nextImpact=time+.5;
  }
  function bump(speed){
    if(time<nextBump)return;
    hit('vehicles','bump',.085+.25*clamp((speed-2.5)/10),.94+random()*.16);
    nextBump=time+.19;
  }
  function scooter(speed,dt){
    const acceleration=(speed-previousSpeed)/Math.max(dt,.001);
    previousSpeed=speed;
    if(speed<.22){
      mix.stop('rolling');mix.stop('motor');
      return;
    }
    if(time>=nextContact){
      rollingSurface=map.surface(listener.x,listener.z);
      nextContact=time+.075;
    }
    const soft=rollingSurface==='grass'||rollingSurface==='sand'||rollingSurface==='rubber';
    const rough=rollingSurface==='gravel'||rollingSurface==='mulch';
    const roll=clamp(speed/11);
    mix.loop('rolling','vehicles','wheels',roll*(soft ? .029 : rough ? .085 : .054),
      (soft ? .55 : rough ? .91 : .7)+.035*speed);
    // The hub falls silent at steady speed and on release. Coasting
    // doesn't trigger the car's brake squeal.
    if(acceleration>.6)
      mix.loop('motor','vehicles','electric',.044*clamp(acceleration/14)*clamp(speed/2),.8+.035*speed);
    else mix.stop('motor');
  }
  function rideAudio(ride,state,scooterSpeed,keys,dt){
    const car=ride?.kind==='car',bike=ride?.kind==='bike';
    if(ride!==lastRide){
      for(const slot of ['motor','rolling','drive'])mix.stop(slot);
      if(ride){
        hit('vehicles',car?'door':bike?'stand':'unlock',.36);
        if(car)hit('vehicles','starter',.28,heavy.has(ride.name)?.83:1);
      }else if(lastRide)hit('vehicles',lastRide.kind==='car'?'door':'stand',.32,.92);
      lastRide=ride;
      previousSpeed=0; braking=false; nextContact=0;
    }
    if(!ride||!mix.enabled('vehicles'))return;
    if(ride.kind==='scooter')return scooter(state.ground===false?0:scooterSpeed,dt);
    const throttle=keys.has('KeyW')||keys.has('ArrowUp');
    const speed=Math.abs(state.speed),brake=state.braking;
    if(brake&&!braking&&speed>2.1)hit('vehicles','brake',.08+.2*clamp(speed/10),car?.76:1.14);
    braking=brake;
    mix.loop('rolling','vehicles','tyres',clamp(speed/12)*(car?.34:.21),.55+speed*.052);
    if(car){
      const diesel=heavy.has(ride.name),sport=sportsCars.has(ride.name),quiet=luxuryCars.has(ride.name);
      const limit=ride.speed??15.6;
      const load=!brake&&(throttle||keys.has('KeyS')||keys.has('ArrowDown'));
      // Automatic upshifts ease the pitch back as road speed increases.
      const rev=clamp(speed/limit),gear=limit<7?1:rev<.34?1:rev<.66?.66:.51;
      const range=limit<7?1.36:sport?5.7:quiet?3.35:3.95;
      const idle=ride.name==='roadster'?1.16:ride.name==='luxury SUV'?.82:.94;
      const rpm=idle+rev*gear*range+(load?.265:0);
      const volume=(.166+(load?.11:.018)+.065*rev)*(quiet?.73:sport?1.13:1);
      mix.loop('motor','vehicles',diesel?'diesel':sport?'sport':'engine',volume,rpm);
      if(ride.tracked||ride.name==='roller'){
        const track=clamp(rev+(ride.tracked?Math.abs(state.steer)*.6:0));
        mix.loop('drive','vehicles','tracks',track*.27,.53+track*1.15);
      }
    }else{
      const pedalling=throttle&&!brake&&state.speed>0;
      mix.loop('drive','vehicles',pedalling?'chain':'ratchet',.155*clamp(speed/3),.36+speed*.105);
    }
  }
  function reset(){
    lastRide=undefined;
    nextBump=nextHorn=nextImpact=0;
    quarter=undefined;
    nextCall=time+1.6+random()*2;
    for(const slot of ['motor','rolling','drive'])mix.stop(slot);
  }
  function update(dt,p,state,current,speed,keys){
    if(!mix.running)return;
    time+=dt;
    listener=p;yaw=state.camYaw;
    surroundings(state.flying);
    rideAudio(transport.has(state.activity)?current:undefined,state,speed,keys,dt);
  }
  function sync(active){
    quarter=undefined;
    mix.sync(active);
  }
  return {update,reset,hit,at,step,horn,impact,bump,sync,resume:mix.resume};
}
