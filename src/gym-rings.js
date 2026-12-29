import {MathUtils,Vector3} from 'three';

const {smoothstep:ease,lerp:mix}=MathUtils;
const hand=new Vector3(),pole=new Vector3();

// L-sit pull-ups keep the legs clear of the pad under these low rings.
export function gymRings({hips,torso,head,limbs,height},phase,reach){
  // Keep pulling through the final tap, then lower on the return stroke.
  const pull=ease(phase,0,.5)-ease(phase,.5,1);
  const lean=.045+.12*pull,back=.186+.066*pull;
  // At full extension the shoulder drop depends on the student's span.
  const offset=.335-Math.abs(limbs[0].arm.position.x);
  const hang=Math.sqrt(.624**2-offset**2-.186**2);
  const shoulderY=1.4/height-mix(hang,.032,pull);
  const spine=.44*torso.scale.y;
  hips.position.set(0,shoulderY-spine*Math.cos(lean),back-spine*Math.sin(lean));
  torso.rotation.set(lean,0,0);
  head.rotation.set(.1-.12*pull,0,0);
  for(const limb of limbs){
    const {side,thigh,calf,shoe}=limb;
    thigh.rotation.x=1.72+.085*pull;
    calf.rotation.x=-.24-.09*pull;
    shoe.rotation.x=-.25;
    // The bottom of each hoop stays fixed through the pull and descent.
    hand.set(.335*side,1.4/height,0);
    torso.worldToLocal(hips.parent.localToWorld(hand));
    reach(limb,hand,pole.set(side*.58,-1,.33));
  }
}
