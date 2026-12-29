import {MathUtils} from 'three';

// Gameplay targets for one continuous set at a strong tapping pace.
// The raised rail and foot support let the player outlast free-hanging work.
// Press stations assume a fairly heavy bench and a lighter chest machine.
const targets={rings:6,dips:9,bench:10,shoulder:11,chest:14,rows:13,triceps:17,pushUps:23,sitUps:26};

export function repSet(id,name,period){
  const key='liverpool-simulator.gym.v1.'+id;
  const first=id==='rings'||id==='dips'?5:4;
  const liftFirst=id==='chest'||id==='shoulder'||id==='rows'||id==='rings';
  const half=period*.31,low=liftFirst?0:.5;
  let best=0;
  try{
    const stored=Number(window.localStorage.getItem(key));
    if(Number.isSafeInteger(stored)&&stored>0)best=stored;
  }catch{} // The offline game also works with storage disabled.

  let phase=0,elapsed,windowTime,drive,extra,fallFrom,stall;
  const set={name,best,target:targets[id],reps:0,tap,update,retry};
  ready();
  return set;

  function ready(){
    const fatigue=set.reps/set.target;
    set.fatigue=fatigue;
    set.goal=first+(set.reps?1+Math.floor(7*fatigue**1.4):0);
    set.taps=0;
    set.remaining=1;
    set.failed='';
    elapsed=drive=0;
    stall=1;
    windowTime=Math.max(1,2.24-.54*fatigue**2);
    set.seconds=windowTime;
    // Tired muscles take longer through the middle of the lift. Eventually
    // the stroke itself takes longer than the window, even with instant input.
    extra=.21*fatigue**2+MathUtils.smoothstep(fatigue,.98,1.23);
  }

  function tap(){
    if(!set.failed&&set.taps<set.goal)set.taps++;
  }

  function retry(){
    if(!set.failed)return;
    set.best=Math.max(set.best,set.reps);
    set.reps=phase=0;
    ready();
  }

  function update(dt){
    if(set.failed){
      // Lower the weight or body to the supported position after a short stall.
      elapsed+=dt;
      const drop=MathUtils.smoothstep(elapsed,.17,.64);
      return MathUtils.lerp(fallFrom,low,drop);
    }
    // A return after a row/pull and the descent before a push are controlled.
    // Taps during that movement count, but never carry into a second rep.
    let step=set.taps?Math.min(dt,windowTime-elapsed):dt;
    if(set.taps)elapsed+=step;
    if(liftFirst&&phase>=.5){
      const back=(1-phase)*2*half;
      if(step<back)phase+=step/(2*half);
      else phase=0;
      step=Math.max(0,step-back);
    }
    if(!set.taps)return phase;
    if(!liftFirst&&phase<.5){
      const down=(.5-phase)*2*half;
      phase=Math.min(.5,phase+step/(2*half));
      step=Math.max(0,step-down);
    }
    if(step>0){
      const stroke=half+extra;
      drive=Math.min(drive+step,stroke*set.taps/set.goal);
      // Travel normally on either side of the sticking point. Spend the
      // extra time pushing through the middle third, with the hands on the kit.
      const mid=MathUtils.clamp(drive-half/3,0,half/3+extra);
      const rise=(drive-mid)/half+mid/(half+3*extra);
      // Maintain grip by varying the stroke itself. A spent athlete stalls
      // mid-lift and trembles instead of briefly showing a completed rep.
      if(stall===1&&stroke-drive>windowTime-elapsed+1e-9)stall=Math.max(.62,2*(phase-low));
      const reach=Math.min(rise,stall);
      const strain=MathUtils.smoothstep(set.fatigue,.58,1);
      const tremor=.012*strain*Math.sin(reach*Math.PI)*Math.sin(43*elapsed);
      phase=low+.5*reach+tremor;
      if(drive>=stroke-1e-9){
        phase=liftFirst?.5:0;
        set.reps++;
        if(set.reps>set.best){
          try{window.localStorage.setItem(key,String(set.reps))}catch{}
        }
        ready();
        return phase;
      }
    }
    set.seconds=Math.max(0,windowTime-elapsed);
    set.remaining=set.seconds/windowTime;
    if(set.seconds<1e-9){
      set.remaining=set.seconds=0;
      set.failed=set.taps===set.goal?'Muscle failure':'Out of time';
      fallFrom=phase;
      elapsed=0;
    }
    return phase;
  }
}
