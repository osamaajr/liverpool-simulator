import {MathUtils,Vector3} from 'three';

// Local -Z points towards the padded ankle bar. The deck drops 12 mm/m.
const deck=z=>.489-.012*(z+.03);
const {lerp:mix,smoothstep:ease}=MathUtils;
const depths=new WeakMap(),recline=1.445;

// Project the shirt onto the sloping board once per outfit so the lower
// back lands in the same place in a thin T-shirt and a padded coat.
function backDepth(shirt,height){
  if(depths.has(shirt))return depths.get(shirt);
  const p=shirt.children.find(child=>child.isMesh).geometry.attributes.position;
  const z=(Math.sin(recline)-.012/height*Math.cos(recline))*shirt.scale.z;
  const y=Math.cos(recline)+.012/height*Math.sin(recline);
  let depth=0;
  for(let i=0;i<p.count;i++)depth=Math.max(depth,z*p.getZ(i)-y*p.getY(i));
  depths.set(shirt,depth);
  return depth;
}

export function sitUps({hips,torso,head,limbs,height,pack,tail},phase,reach){
  // Lower under control, pause on the board and lead the curl with the chin.
  const reclining=ease(phase,.025,.505)-ease(phase,.55,.95);
  const tuck=ease(phase,.46,.64)-ease(phase,.64,.93);
  const tilt=mix(-.1,recline,reclining);
  const support=mix(.104,backDepth(pack.parent,height)+.001,Math.max(0,Math.sin(tilt)));
  hips.position.z=-.104;
  hips.position.y=deck(hips.position.z)/height+support;
  torso.rotation.set(tilt,0,0);
  head.rotation.set(-.18-.18*tuck-.09*reclining,0,0);
  if(tail)tail.rotation.set(.49*reclining,0,.8*reclining);

  // Fit the toes beneath the upper roller and keep both soles on the slope
  // as the pelvis rolls from the seat of the trousers onto the lower back.
  const ankle=-.668+.165*(height-1);
  const drop=hips.position.y-deck(ankle)/height-.092;
  const forward=hips.position.z-ankle;
  const bend=Math.acos(Math.hypot(drop,forward)/.87);
  for(const limb of limbs){
    const {side,thigh,calf,shoe}=limb;
    thigh.position.x=side*.125;
    thigh.rotation.x=Math.atan2(forward,drop)+bend;
    calf.rotation.x=-2*bend;
    shoe.rotation.x=.012/height-thigh.rotation.x-calf.rotation.x;

    // Fingertips travel with the temples. Bring the elbows in on the way up.
    const palm=new Vector3(side*.169,.142,-.055)
      .multiply(head.scale).applyQuaternion(head.quaternion).add(head.position);
    reach(limb,palm,new Vector3(side,.04,-1.34+.78*reclining));
  }
}
