import {rng} from './geom.js';
import {spatial} from './sound-map.js';
import {audioMixer} from './audio-mixer.js';
import {SUNRISE,SUNSET} from './time-of-day.js';

const clock={x:28.27,z:40.72}; // Jubilee clock, Victoria Building
const heavy=new Set(['bus','double-decker','lorry','loader','dumper','roller','excavator','pickup','camper van','off-roader']);
const sportsCars=new Set(['sports coupé','roadster','rally hatch','classic GT','track car','speedster','police car']);
const luxuryCars=new Set(['luxury saloon','luxury SUV']);
const transport=new Set(['car','bike','scooter']);
const clamp=x=>Math.max(0,Math.min(1,x));
const footLevel={stone:.018,step:.017,asphalt:.017,rubber:.014,grass:.014,sand:.013,gravel:.016,mulch:.015};
// Normalised road speeds. Separate downshift points prevent gear hunting
// when creeping over a bump or hovering just below a shift.
const up=[.36,.59,.82],down=[.27,.49,.71],ratios=[3.4,2.12,1.53,1.08];
const lastShift=up[up.length-1],cruiseSpeed=.96;

export function campusSound(settings,map,mix=audioMixer(settings)){
  const random=rng(2107);
  const afterDark=()=>settings.time<SUNRISE||settings.time>=SUNSET;
  let listener,yaw=0,time=0,nextCall=2,night=afterDark(),quarter;
  let lastFoot=0,nextContact=0,rollingSurface;
  let lastRide,previousSpeed=0,gear=0,nextHorn=0,nextImpact=0,nextBump=0;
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

  function horn(ride){
    if(time<nextHorn)return;
    if(ride.kind==='car'){
      hit('vehicles','horn',.235,ride.motorcycle?1.42:ride.electric?1.23:heavy.has(ride.name)?.69:1);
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
  function rideAudio(ride,state,scooterSpeed,keys,dt){
    const car=ride?.kind==='car',bike=ride?.kind==='bike';
    if(ride!==lastRide){
      for(const slot of ['motor','rolling','drive','siren'])mix.stop(slot);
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
      previousSpeed=0; gear=0; nextContact=0;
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
      const diesel=heavy.has(ride.name),sport=sportsCars.has(ride.name),quiet=luxuryCars.has(ride.name);
      const limit=ride.speed??15.6;
      const powered=!state.braking&&(throttle||reverse);
      const rev=clamp(Math.abs(state.speed)/limit);
      if(ride.response){
        if(ride.signals===2)mix.loop('siren','vehicles','siren',.073,ride.name==='paramedic SUV'?1.14:1);
        else mix.stop('siren');
      }
      if(ride.electric){
        mix.loop('motor','vehicles','electric',clamp(rev*7)*(powered?.092:.05),.65+.92*rev);
        return;
      }
      if(ride.name==='moped'){
        // A small twist-and-go engine holds its revs as the belt changes ratio.
        const pace=Math.sqrt(rev);
        mix.loop('motor','vehicles','engine',powered?.087:.057,1.07+.85*pace+(powered?.13:0));
        return;
      }
      // Machinery and reverse stay in one low gear.
      const single=limit<7||state.speed<0;
      if(single)gear=0;
      else{
        while(gear<up.length&&rev>=up[gear])gear++;
        while(gear>0&&rev<down[gear-1])gear--;
      }
      // Settle onto a steady engine note near the limiter. Only the extra
      // pull fades away, so holding the accelerator keeps the motor audible.
      const t=clamp((rev-lastShift)/(cruiseSpeed-lastShift));
      const load=powered ? 1-t*t*(3-2*t) : 0;
      const pull=single ? .6+.42*rev : Math.max(.6,rev*ratios[gear]);
      const pace=Math.min(rev,cruiseSpeed);
      const coast=.6+.45*pace;
      const rate=coast+(pull+.075-coast)*load;
      const gain=powered ? .11+(.014+.025*rev)*load : .067+.008*pace;
      const pitch=rate*(ride.motorcycle?(ride.name==='motorbike'?1.84:1.35):sport?1.12:diesel?.88:quiet?.94:1);
      const volume=gain*(ride.motorcycle?.83:quiet?.72:sport?.97:1);
      mix.loop('motor','vehicles',diesel?'diesel':sport||ride.motorcycle?'sport':'engine',volume,pitch);
      if(ride.tracked||ride.name==='roller'){
        const track=clamp(rev+(ride.tracked?Math.abs(state.steer)*.6:0));
        mix.loop('drive','vehicles','tracks',track*.27,.53+track*1.15);
      }
    }
  }
  function reset(){
    lastRide=undefined;
    nextBump=nextHorn=nextImpact=0;
    quarter=undefined;
    nextCall=time+1.6+random()*2;
    for(const slot of ['motor','rolling','drive','siren'])mix.stop(slot);
  }
  function update(dt,p,state,current,speed,keys){
    if(!mix.running)return;
    time+=dt;
    listener=p;yaw=state.camYaw;
    surroundings(state.flying);
    rideAudio(transport.has(state.activity)?current:undefined,state,speed,keys,dt);
  }
  function sync(active,tail){
    quarter=undefined;
    mix.sync(active,tail);
  }
  return {update,reset,hit,at,step,horn,impact,bump,sync,resume:mix.resume};
}
