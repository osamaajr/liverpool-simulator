// Motor controls are sampled at the pose cadence but sent only on changes.
// The low byte is persistent. Higher bits are momentary events for current
// listeners only, never a queue of old sounds to replay on a late join.
const power=1,brake=2,horn=4,slipShift=3;
const tap=256,burst=512,bumpShift=10,impactShift=14;
export const steadyMotor=bits=>bits&255;
export const validMotor=bits=>Number.isInteger(bits)&&bits>=0&&bits<(1<<(impactShift+4));

export function motorInput(keys){
  let pulses=0,bump=0,impact=0;
  const intensity=speed=>Math.min(15,Math.round(speed/1.5));
  return {
    tap(){pulses|=tap},
    burst(){pulses|=burst},
    bump(speed){bump=Math.max(bump,intensity(speed))},
    impact(speed){if(speed>=2)impact=Math.max(impact,intensity(speed))},
    sample(state){
      const powered=keys.has('KeyW')||keys.has('ArrowUp')||keys.has('KeyS')||keys.has('ArrowDown');
      const slip=Math.min(31,Math.round(Math.abs(state.slip??0)*50));
      return (powered&&!state.braking?power:0)|(state.braking?brake:0)|(keys.has('KeyH')?horn:0)|
        (slip<<slipShift)|pulses|(bump<<bumpShift)|(impact<<impactShift);
    },
    reset(){pulses=bump=impact=0}
  };
}

export function applyMotor(motion,bits){
  if(!motion||!validMotor(bits))return;
  const {source,state}=motion;
  state.powered=!!(bits&power);
  state.braking=!!(bits&brake);
  state.horn=!!(bits&horn);
  if(source.shiftAction==='drift')state.slip=((bits>>slipShift)&31)/50;
  if(source.shiftAction==='pops'&&(bits&burst))motion.burst=true;
  if(bits&tap)state.tap=true;
  state.bump=Math.max(state.bump??0,((bits>>bumpShift)&15)*1.5);
  state.impact=Math.max(state.impact??0,((bits>>impactShift)&15)*1.5);
}
