import {MathUtils,Vector3} from 'three';

const {smoothstep:ease,lerp:mix}=MathUtils;
const hand=new Vector3(),pole=new Vector3();
const halfGrip=.325;

function stroke(phase){
  return ease(phase,.025,.46)-ease(phase,.52,.96);
}

function grip({hips,torso,height},limb,reach,bar,x,y,z){
  hand.set(limb.side*halfGrip,bar/height,0);
  torso.worldToLocal(hips.parent.localToWorld(hand));
  reach(limb,hand,pole.set(limb.side*x,y,z));
}

// Pivot a nearly straight plank about fixed toes (push-up) or heels (row).
// Place the feet from the athlete's reach once at full arm extension.
function plank(body,phase,reach,row){
  const {hips,torso,head,limbs,height}=body;
  const bar=row?1.23:.51,sign=row?1:-1;
  const pitch=row?.76:-.91,soleZ=row?.093:-.204;
  const ankleY=.024/height+.092*Math.cos(pitch)+soleZ*Math.sin(pitch);
  const knee=.07,leg=.87*Math.cos(knee),span=leg+.44;
  const across=halfGrip-Math.abs(limbs[0].arm.position.x),back=row?.302:.098;
  const extension=Math.sqrt(.623**2-across**2-back**2);
  const rise=bar/height-ankleY;
  const ankleZ=back-sign*Math.sqrt(span**2-(rise-sign*extension)**2);
  const distance=mix(extension,row?.245:.336,stroke(phase));
  const tilt=sign*Math.acos((rise-sign*distance)/span);
  hips.position.set(0,ankleY+leg*Math.cos(tilt),ankleZ+leg*Math.sin(tilt));
  torso.rotation.set(tilt,0,0);
  head.rotation.set(-.24*tilt,0,0);
  for(const limb of limbs){
    limb.thigh.rotation.x=tilt+knee;
    limb.calf.rotation.x=-2*knee;
    limb.shoe.rotation.x=pitch-tilt+knee;
    grip(body,limb,reach,bar,.255,-1,row?.56:.12);
  }
}

export function inclinePushUps(body,phase,reach){
  plank(body,phase,reach,false);
}

export function invertedRows(body,phase,reach){
  plank(body,phase,reach,true);
}

export function tricepDips(body,phase,reach){
  const {hips,torso,head,limbs,height}=body;
  const dip=stroke(phase),lean=mix(-.19,-.035,dip);
  hips.position.set(0,.859/height-.237*dip,mix(-.342,-.24,dip));
  torso.rotation.set(lean,0,0);
  head.rotation.set(-.7*lean,0,0);
  // Solve the knees to keep the whole sole planted as the hips descend.
  const drop=hips.position.y-.092-.024/height,forward=hips.position.z+.52;
  const knee=Math.acos(Math.hypot(drop,forward)/.87);
  const angle=Math.atan2(forward,drop)+knee;
  for(const limb of limbs){
    limb.thigh.rotation.x=angle;
    limb.calf.rotation.x=-2*knee;
    limb.shoe.rotation.x=2*knee-angle;
    grip(body,limb,reach,.87,.18,.07,1);
  }
}
