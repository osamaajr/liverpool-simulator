import {rng} from './geom.js';
import {spatial} from './sound-map.js';
import {audioMixer} from './audio-mixer.js';

const clock={x:28.27,z:40.72}; // Jubilee clock, Victoria Building
const heavy=new Set(['bus','lorry','loader','dumper','roller','excavator']);
const sportsCars=new Set(['sports coupé','roadster']);
const luxuryCars=new Set(['luxury saloon','luxury SUV']);
const transport=new Set(['car','bike','scooter']);
const clamp=x=>Math.max(0,Math.min(1,x));

export function campusSound(settings,map,mix=audioMixer(settings)){
  const random=rng(2107);
  let listener,yaw=0,time=0,nextStreet=0,nextBird=2,nextMix=0,street,quarter;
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
    const surface=Math.abs(rise)>.045?'step':map.surface(p.x,p.z);
    mix.hit('actions',surface,(sprint?.47:.345)*weight*(.89+.17*random()),
      (sprint?1.1:1)*(.91+.16*random()),side*.14,Math.floor(random()*3));
  }
  function surroundings(flying){
    // The mixer interpolates these changes, even when the camera turns.
    if(!mix.enabled('ambience')||time<nextMix)return;
    nextMix=time+.08;
    const {x,y,z}=listener;
    const altitude=flying?1/(1+(Math.max(0,y)/24)**2):1;
    if(time>=nextStreet){
      nextStreet=time+.28;
      street=map.road(x,z);
      // Single toll on the quarter hour, with no catch-up on map travel.
      const current=Math.floor(Date.now()/900000);
      if(quarter!==undefined&&current===quarter+1&&Math.hypot(x-clock.x,z-clock.z)<132)
        at('ambience','clock',clock,.21,1,58);
      quarter=current;
    }
    const near=street?clamp(1-street.distance/56)**2*clamp(street.width/10):0;
    const pan=street?spatial(listener,yaw,street,20).pan:0;
    const swell=.86+.13*Math.sin(time*.61)+.08*Math.sin(time*1.19);
    // Two decorrelated layers. The closer tyre wash follows the street.
    mix.loop('city','ambience','traffic',(.057+near*.097)*altitude,.87,-.22);
    mix.loop('road','ambience','traffic',(.052+near*.235*swell)*altitude,1.17,.18+pan*.77,1);
    if(time>=nextBird){
      const tree=map.tree(x,z,random);
      nextBird=time+(tree?5+random()*10:2);
      if(tree&&altitude>.22){
        const s=spatial(listener,yaw,tree,15);
        mix.hit('ambience',random()<.5?'call':'warble',s.gain*.087*altitude,
          .81+random()*.34,s.pan,Math.floor(random()*4));
      }
    }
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
  function rideAudio(ride,state,scooterSpeed,keys){
    const car=ride?.kind==='car',bike=ride?.kind==='bike';
    if(ride!==lastRide){
      for(const slot of ['motor','rolling','drive'])mix.stop(slot);
      if(ride){
        hit('vehicles',car?'door':bike?'stand':'unlock',.36);
        if(car)hit('vehicles','starter',.28,heavy.has(ride.name)?.83:1);
      }else if(lastRide)hit('vehicles',lastRide.kind==='car'?'door':'stand',.32,.92);
      lastRide=ride;
      previousSpeed=0; braking=false;
    }
    if(!ride||!mix.enabled('vehicles'))return;
    const throttle=keys.has('KeyW')||keys.has('ArrowUp');
    const speed=car||bike?Math.abs(state.speed):scooterSpeed;
    const brake=car||bike?state.braking:speed<previousSpeed-.1;
    if(brake&&!braking&&speed>2.1)hit('vehicles','brake',.08+.2*clamp(speed/10),car?.76:1.14);
    braking=brake;previousSpeed=speed;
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
    }else if(bike){
      const pedalling=throttle&&!brake&&state.speed>0;
      mix.loop('drive','vehicles',pedalling?'chain':'ratchet',.155*clamp(speed/3),.36+speed*.105);
    }else mix.loop('motor','vehicles','electric',.103*clamp(speed/6),.48+speed*.116);
  }
  function reset(){
    lastRide=undefined;
    nextMix=nextStreet=nextBump=nextHorn=nextImpact=0;
    quarter=undefined;
    nextBird=time+1.6+random()*2;
    for(const slot of ['motor','rolling','drive'])mix.stop(slot);
  }
  function update(dt,p,state,current,speed,keys){
    if(!mix.running)return;
    time+=dt;
    listener=p;yaw=state.camYaw;
    surroundings(state.flying);
    rideAudio(transport.has(state.activity)?current:undefined,state,speed,keys);
  }
  function sync(active){
    nextMix=nextStreet=0;
    quarter=undefined;
    mix.sync(active);
  }
  return {update,reset,hit,at,step,horn,impact,bump,sync,resume:mix.resume};
}
