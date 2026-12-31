import {rng} from './geom.js';
import {spatial} from './sound-map.js';
import {audioMixer} from './audio-mixer.js';
import {SUNRISE,SUNSET} from './time-of-day.js';

const clock={x:28.27,z:40.72}; // Jubilee clock, Victoria Building
const heavy=new Set(['bus','double-decker','lorry','loader','dumper','roller','excavator','pickup','camper van','off-roader']);
// Keep the deeper GT and sharper track car distinct even in the same gear.
const sport=(pitch,roar)=>({sample:'sport',pitch,gain:.97,roar});
const standard={sample:'engine',pitch:1,gain:1,roar:.36};
const luxury={sample:'engine',pitch:.94,gain:.72,roar:.18};
const diesel={sample:'diesel',pitch:.88,gain:1,roar:0};
const rival={sample:'sport',pitch:1.01,gain:.34,roar:.84};
const profiles=new Map([
  ['sports coupé',sport(1.12,1)],['roadster',sport(1.13,.76)],['rally hatch',sport(1.09,.87)],
  ['classic GT',sport(.96,1.04)],['track car',sport(1.16,1.14)],['speedster',sport(1.14,.93)],
  ['police car',sport(1.04,.63)],['luxury saloon',luxury],['luxury SUV',luxury]
]);
function profile(ride){
  if(ride.motorcycle)return {sample:'sport',pitch:ride.name==='motorbike'?1.84:1.35,gain:.83,roar:0};
  return heavy.has(ride.name)?diesel:profiles.get(ride.name)??standard;
}
const transport=new Set(['car','bike','scooter']);
const rideLoops=['motor','rival','rolling','drive','siren','skid'];
const clamp=x=>Math.max(0,Math.min(1,x));
const footLevel={stone:.018,step:.017,asphalt:.017,rubber:.014,grass:.014,sand:.013,gravel:.016,mulch:.015};
// Normalised road speeds. Separate downshift points prevent gear hunting
// when creeping over a bump or hovering just below a shift.
const up=[.36,.59,.82],down=[.27,.49,.71],ratios=[3.4,2.12,1.53,1.08];
const lastShift=up[up.length-1],cruiseSpeed=.96;
const smooth=t=>t*t*(3-2*t);

// Interpolate between seeded targets on the game clock. Sampling by time
// keeps the same engine movement across frame rates, even after a hitch.
function variation(seed,hz){
  const target=i=>2*rng(seed+i)()-1;
  let tick,from,to;
  return time=>{
    const phase=time*hz,i=Math.floor(phase);
    if(i!==tick){
      from=target(i);
      to=target(i+1);
      tick=i;
    }
    return from+(to-from)*smooth(phase-i);
  };
}

export function campusSound(settings,map,mix=audioMixer(settings)){
  const random=rng(2107);
  const afterDark=()=>settings.time<SUNRISE||settings.time>=SUNSET;
  let listener,yaw=0,time=0,nextCall=2,night=afterDark(),quarter;
  let lastFoot=0,nextContact=0,rollingSurface;
  let lastRide,hornRide,previousSpeed=0,nextBell=0,nextImpact=0,nextBump=0;
  let motor,opponent;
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
    const gain=footLevel[surface]*Math.min(weight,1.25)*(sprint?1.09:1)*(.94+.12*random());
    mix.hit('actions',surface,gain,(sprint?1.025:1)*(.95+.09*random()),side*.06,lastFoot);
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

  function releaseHorn(){
    if(!hornRide)return;
    hornRide=undefined;
    mix.stop('horn');
  }
  function hornPitch(ride){
    return ride.motorcycle?1.42:ride.electric?1.23:heavy.has(ride.name)?.69:1;
  }
  function horn(ride){
    if(ride.kind==='car'){
      if(hornRide===ride||!mix.enabled('vehicles'))return;
      releaseHorn();
      hornRide=ride;
      mix.loop('horn','vehicles','horn',.235,hornPitch(ride));
    }else if(time>=nextBell){
      hit('vehicles','bell',.18,ride.kind==='bike'?1:1.26);
      nextBell=time+.55;
    }
  }
  function playImpact(speed,gain,pan){
    hit('vehicles','impact',(.25+.48*clamp(speed/13))*gain,.88+.22*random(),pan);
  }
  function playBump(speed,gain,pan){
    hit('vehicles','bump',(.085+.25*clamp((speed-2.5)/10))*gain,.94+random()*.16,pan);
  }
  function impact(speed){
    if(speed<2||time<nextImpact)return;
    playImpact(speed,1,0);
    nextImpact=time+.5;
  }
  function bump(speed){
    if(time<nextBump)return;
    playBump(speed,1,0);
    nextBump=time+.19;
  }
  function scooter(speed,dt,powered){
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
    // The hub still drives the wheels at constant speed. Acceleration adds a little load.
    if(powered)
      mix.loop('motor','vehicles','electric',(.032+.012*clamp(acceleration/14))*clamp(speed/2),.8+.035*speed);
    else mix.stop('motor');
  }
  function bicycle(state,throttle){
    // Backing up is done on foot. A rolling bike either drives the chain
    // or freewheels, with no motor or continuous road noise underneath.
    if(state.braking||state.speed<=.2||state.ground===false){
      mix.stop('drive');
      return;
    }
    const speed=state.speed,pace=clamp(speed/10.4);
    const gain=clamp((speed-.2)/2.6);
    if(throttle){
      // Two gentle increases in chain tension per turn of the cranks.
      const stroke=1-.09*Math.cos(4*Math.PI*(state.phase??0));
      mix.loop('drive','vehicles','chain',.019*gain*stroke,.7+.38*pace);
    }else{
      mix.loop('drive','vehicles','freehub',.01*gain,.62+.46*pace);
    }
  }
  // Each car needs its own shift history, even while the rival is out of earshot.
  function engine(slot,tune){
    let gear=0,shiftUntil=0;
    const seed=slot==='motor'?4177:8251;
    const torque=variation(seed,1.1),pulse=variation(seed+1201,3.7),texture=variation(seed+2311,11);
    return ({speed,steer=0,pitch=0},limit,powered,pan=0,distanceGain=1)=>{
      const rev=clamp(Math.abs(speed)/limit);
      const single=limit<7||speed<0;
      if(single)gear=0;
      else{
        const previous=gear;
        while(gear<up.length&&speed>=limit*up[gear])gear++;
        while(gear>0&&speed<limit*down[gear-1])gear--;
        if(gear>previous&&powered)shiftUntil=time+.095;
      }
      // Rise from idle immediately on launch. A shift briefly unloads
      // the exhaust before the next gear picks up.
      const launch=gear===0&&tune.roar>0;
      const pull=single ? .6+.42*rev : launch ? .6+rev*1.72 : Math.max(.6,rev*ratios[gear]);
      const rpm=clamp((pull-.6)/.62),engaged=1-clamp((shiftUntil-time)/.045);
      // Fade from acceleration to sustained throttle in the last gear.
      // Ignore small speed fluctuations over bumps near the limiter.
      const top=smooth(clamp((rev-lastShift)/(cruiseSpeed-lastShift)));
      const acceleration=powered ? 1-top : 0;
      const pace=Math.min(rev,cruiseSpeed),coast=.6+.45*pace;
      let rate=coast+(pull+.075-coast)*acceleration;
      let gain=powered ? .11+(.014+.025*rev)*acceleration : .067+.008*pace;
      let exhaust=powered&&!single ? tune.roar*clamp(rev*13)*(.25+engaged*acceleration*(.30+.59*rpm)) : 0;
      let bite=0;
      if(powered&&top&&!single&&(tune.roar||tune===diesel)){
        // Keep crank speed close to the top gear ratio. Cornering and
        // climbing load the motor. The fastest pulses stay out of the pitch.
        const strain=clamp(.65*Math.abs(steer)+6*pitch);
        const slow=torque(time),beat=pulse(time),grain=texture(time);
        const pressure=.38*slow+.36*beat+.26*grain;
        rate+=top*(.062+.022*slow+.010*beat-.009*strain);
        gain+=top*(.004+.006*pressure);
        if(tune.roar){
          exhaust+=engaged*top*tune.roar*(.36+.31*pressure+.12*strain);
          bite=top*(3+9*pressure+2.5*grain+3*strain);
        }
      }
      mix.loop(slot,'vehicles',tune.sample,gain*tune.gain*distanceGain,rate*tune.pitch,{pan,exhaust,bite});
    };
  }
  // Drivers, passengers and bystanders hear the same vehicle profile. A
  // distinct slot per driver keeps a nearby car from replacing our own motor.
  function carAudio(ride,prefix=''){
    const motorSlot=prefix+'motor',sirenSlot=prefix+'siren',skidSlot=prefix+'skid';
    const trackSlot=prefix+'drive',hornSlot=prefix+'horn';
    const play=engine(motorSlot,profile(ride)),limit=ride.speed??15.6;
    let hornUntil=0,bumpAfter=0,impactAfter=0;
    function update(state,powered,signals,cabView,pan=0,gain=1){
      const rev=clamp(Math.abs(state.speed)/limit);
      if(ride.response){
        if(signals!==2)mix.stop(sirenSlot);
        else if(ride.name==='paramedic SUV'){
          // The siren is outside the cab. Keep its pitch independent of the motor.
          mix.loop(sirenSlot,'vehicles','ambulance',(cabView?.046:.073)*gain,1,{pan});
        }else mix.loop(sirenSlot,'vehicles','siren',.073*gain,1,{pan});
      }
      if(ride.electric){
        mix.loop(motorSlot,'vehicles','electric',clamp(rev*7)*(powered?.092:.05)*gain,.65+.92*rev,{pan});
      }else if(ride.name==='moped'){
        const pace=Math.sqrt(rev);
        mix.loop(motorSlot,'vehicles','engine',(powered?.087:.057)*gain,1.07+.85*pace+(powered?.13:0),{pan});
      }else play(state,limit,powered,pan,gain);
      if(ride.shiftAction==='drift'){
        const load=state.skid;
        if(load>0)mix.loop(skidSlot,'vehicles','screech',.092*load*gain,.75+.22*load+.14*rev,{pan});
        else mix.stop(skidSlot);
      }
      if(ride.tracked||ride.name==='roller'){
        const track=clamp(rev+(ride.tracked?Math.abs(state.steer)*.6:0));
        mix.loop(trackSlot,'vehicles','tracks',track*.27*gain,.53+track*1.15,{pan});
      }
    }
    function remote(car,riding,cabView){
      const {state,point,signals}=car;
      const spatialMix=riding?null:spatial(listener,yaw,point,10);
      const pan=spatialMix?.pan??0,gain=riding?1:.62*spatialMix.gain;
      // Old clients only publish motion. Still play their coasting engine.
      update(state,state.powered??false,signals,riding&&cabView,pan,gain);
      if(state.tap)hornUntil=time+.09;
      if(state.horn||time<hornUntil)mix.loop(hornSlot,'vehicles','horn',.235*gain,hornPitch(ride),{pan});
      else mix.stop(hornSlot);
      if(state.backfire){
        const shot=state.backfire;
        hit('vehicles','backfire',shot.gain*gain,shot.pitch,riding?shot.pan:pan);
      }
      if(state.bump&&time>=bumpAfter){
        playBump(state.bump,gain,pan);
        bumpAfter=time+.19;
      }
      if(state.impact&&time>=impactAfter){
        playImpact(state.impact,gain,pan);
        impactAfter=time+.5;
      }
    }
    function stop(){
      for(const slot of [motorSlot,sirenSlot,skidSlot,trackSlot,hornSlot])mix.stop(slot);
    }
    return {update,remote,stop};
  }

  const nearby=new Map(),audible=[];
  let aboard;
  function silenceTraffic(){
    for(const voice of nearby.values())voice.stop();
    nearby.clear();
    audible.length=0;
  }
  function trafficAudio(traffic,driver,cabView){
    if(aboard!==driver){
      hit('vehicles','door',.16,driver?1:.92);
      aboard=driver;
    }
    if(!traffic?.size){
      if(nearby.size)silenceTraffic();
      return;
    }
    // A crowded campus has at most three audible remote powertrains.
    // Always reserve the first one for the passenger's own driver. Give
    // active voices a small margin so passing cars don't swap every frame.
    audible.length=0;
    if(mix.enabled('vehicles'))for(const car of traffic.values()){
      const {point,id}=car;
      const d2=(point.x-listener.x)**2+(point.z-listener.z)**2+(point.y-listener.y)**2;
      if(driver!==id&&d2>48**2)continue;
      car.priority=driver===id?-1:d2*(nearby.has(car)?.85:1);
      let i=audible.length;
      while(i&&car.priority<audible[i-1].priority)i--;
      if(i>=3)continue;
      for(let j=Math.min(2,audible.length);j>i;j--)audible[j]=audible[j-1];
      audible[i]=car;
    }
    for(const [car,voice] of nearby)if(!audible.includes(car)){
      voice.stop();
      nearby.delete(car);
    }
    for(const car of audible){
      let voice=nearby.get(car);
      if(!voice)nearby.set(car,voice=carAudio(car.source,car.id+':'));
      voice.remote(car,driver===car.id,cabView);
    }
    clearShots(traffic);
  }
  function clearShots(traffic){
    for(const {state} of traffic.values()){
      state.tap=false;
      state.backfire=null;
      state.bump=state.impact=0;
    }
  }
  function rideAudio(ride,state,scooterSpeed,keys,dt,race){
    const car=ride?.kind==='car',bike=ride?.kind==='bike';
    // H can go down immediately after mounting, before the first drive frame.
    if(hornRide&&hornRide!==ride)releaseHorn();
    if(ride!==lastRide){
      for(const slot of rideLoops)mix.stop(slot);
      if(ride){
        if(ride.electric)hit('vehicles','unlock',.22);
        else if(car){
          if(ride.motorcycle)hit('vehicles','stand',.058);
          else hit('vehicles','door',.16);
          hit('vehicles','starter',.105,ride.motorcycle?1.31:heavy.has(ride.name) ? .83 : 1);
        }else if(bike)hit('vehicles','stand',.058);
        else hit('vehicles','unlock',.36);
      }else if(lastRide){
        if(lastRide.kind==='car'&&!lastRide.motorcycle&&!lastRide.electric)hit('vehicles','door',.16,.92);
        else hit('vehicles','stand',.054,.92);
      }
      lastRide=ride;
      motor=car?carAudio(ride):null;
      opponent=null;
      previousSpeed=0;nextContact=0;
    }
    if(!ride||!mix.enabled('vehicles'))return;
    const throttle=keys.has('KeyW')||keys.has('ArrowUp');
    if(bike)return bicycle(state,throttle);
    const reverse=keys.has('KeyS')||keys.has('ArrowDown');
    if(ride.kind==='scooter'){
      // A scooter drives in any movement direction, including sideways turns.
      const left=keys.has('KeyA')||keys.has('ArrowLeft'),right=keys.has('KeyD')||keys.has('ArrowRight');
      const powered=!state.braking&&(throttle!==reverse||left!==right);
      return scooter(state.ground===false?0:scooterSpeed,dt,powered);
    }
    if(car){
      motor.update(state,!state.braking&&(throttle||reverse),ride.signals,state.cabView);
      if(race&&!race.pace?.online&&race.cpu.speed>0&&race.cpu.finish===null){
        const {cpu,pace}=race;
        const {pan,gain}=spatial(listener,yaw,cpu.pose,7);
        opponent??=engine('rival',rival);
        opponent(cpu,pace.speed,!cpu.braking,pan,gain);
      }else if(opponent){
        mix.stop('rival');
        opponent=null;
      }
    }
  }
  function reset(){
    releaseHorn();
    silenceTraffic();
    aboard=undefined;
    lastRide=undefined;
    nextBump=nextBell=nextImpact=0;
    quarter=undefined;
    nextCall=time+1.6+random()*2;
    for(const slot of rideLoops)mix.stop(slot);
  }
  function update(dt,p,state,current,speed,keys,race,traffic){
    if(!mix.running){
      if(traffic?.size)clearShots(traffic);
      return;
    }
    time+=dt;
    listener=p;yaw=state.camYaw;
    surroundings(state.flying);
    rideAudio(transport.has(state.activity)?current:undefined,state,speed,keys,dt,race);
    if(traffic?.size||nearby.size||aboard)trafficAudio(traffic,current?.journey?.driver,state.cabView);
  }
  function sync(active,tail){
    quarter=undefined;
    mix.sync(active,tail);
    if(nearby.size&&!mix.enabled('vehicles'))silenceTraffic();
    if(hornRide&&!mix.enabled('vehicles'))releaseHorn();
  }
  return {update,reset,hit,at,step,horn,releaseHorn,impact,bump,sync,resume:mix.resume};
}
