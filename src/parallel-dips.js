import {MathUtils,Vector3} from 'three';

const {smoothstep:ease,lerp:mix}=MathUtils;
const lateral=new Vector3(1,0,0);

// Origin is midway between two rails, with the uprights ahead of the athlete.
export function parallelDips({hips,torso,head,limbs,height},phase,reach){
  const dip=ease(phase,.02,.49)-ease(phase,.54,.95);
  const sway=Math.sin(phase*2*Math.PI);
  const lean=.11+.38*dip;
  hips.position.z=.024-.081*dip+.011*sway;
  torso.rotation.set(-lean,0,0);
  head.rotation.set(.74*lean-.12,0,0);

  // At lockout a narrow build reaches farther sideways. Solve the shoulder
  // height from that reach, then sink until upper arms are level with the mat.
  const across=.32-Math.abs(limbs[0].arm.position.x);
  const forward=.44*Math.sin(lean)-hips.position.z;
  const extended=Math.sqrt(.628**2-across**2-forward**2);
  const drop=mix(extended,.322,dip)-.44*Math.cos(lean);
  hips.position.y=1.23/height+drop;
  for(const limb of limbs){
    const {side,thigh,calf,shoe}=limb;
    thigh.rotation.x=.13+.18*dip;
    calf.rotation.x=-.91-.37*dip+.08*sway;
    shoe.rotation.x=.16+.07*dip;
    const hand=new Vector3(side*.32,-drop,-hips.position.z)
      .applyAxisAngle(lateral,lean).divide(torso.scale);
    reach(limb,hand,new Vector3(side*.26,0,1));
  }
}
