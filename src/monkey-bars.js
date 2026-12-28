import {MathUtils,Vector3} from 'three';

// The ladder runs along local -Z. Each pass takes six rungs and a seventh
// reach to bring both hands together before changing direction.
const spacing=.329,barHeight=2.48;
export function monkeyBars({hips,torso,head,limbs,height},phase,reach){
  const beat=14*(phase%1),step=Math.floor(beat),t=beat-step;
  const k=step%7,dir=step<7?1:-1,moving=step%2?-1:1;
  const support=dir*(3-k)*spacing;
  const transfer=MathUtils.smoothstep(t,.08,.92);
  const arc=Math.sin(Math.PI*transfer);
  const offset=MathUtils.lerp(k===0?0:1,k===6?0:-1,transfer);

  // Pass under the planted hand at mid-swing. Ease to rest at the two
  // ends, leaving the body moving continuously through the other grips.
  const travel=k===0?-.5*t*t:k===6?.5*(1-t)**2:.5-t;
  const sway=Math.sin(Math.PI*beat);
  const end=k===0?1-t:k===6?t:0;
  hips.position.z=support+dir*spacing*travel;
  hips.position.y=barHeight/height-1.01-.033*sway*sway-Math.max(0,1-height)*(.17+.31*end*end);
  torso.rotation.set(.032*Math.sin(2*Math.PI*phase),-.16*moving*dir*offset,-.06*moving*arc);
  head.rotation.set(.41,-torso.rotation.y*.65,-torso.rotation.z*.8);

  const inverse=torso.quaternion.clone().invert();
  for(const limb of limbs){
    const {side,thigh,calf,shoe,arm}=limb;
    const free=side===moving;
    const width=MathUtils.clamp(Math.abs(arm.position.x),.207,.31);
    // Duck the travelling hand below the intermediate rung. Solve from
    // the fixed rail height in the avatar's scaled, turning torso frame.
    const palm=new Vector3(side*(width+(free?.036*arc:0)),
      (barHeight-(free?.158*arc:0))/height-hips.position.y,
      support+(free?dir*spacing*offset:0)-hips.position.z);
    palm.applyQuaternion(inverse).divide(torso.scale);
    reach(limb,palm,new Vector3(side*.79,-.35,-.65));

    const kick=side*Math.cos(Math.PI*beat-.36);
    thigh.rotation.x=.46+.23*kick;
    calf.rotation.x=-1.34+.12*kick;
    shoe.rotation.x=.39-.1*kick;
  }
}
