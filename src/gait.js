// Phase is distance along a full stride. 0 and .5 are right and left contact.
// At the game's brisk speeds a walk still needs double support, while a run
// needs a flight interval between toe-off and the next landing.
import {MathUtils} from 'three';

const {lerp,damp,smoothstep,clamp}=MathUtils;
const tau=2*Math.PI, sole=.092, heel=-.093, toe=.205;
export const walkStride=1.92, runStride=4.05;

function floorHeight(angle){
  return sole*Math.cos(angle)-(angle>0?heel:toe)*Math.sin(angle);
}

// Keep the loaded edge fixed in the world as the shoe rolls heel to toe.
// The target is the ankle, measured forward from the root and up from ground.
function contact(gait,p,out){
  const {land,flat,push,rollEnd,release,reach,stride}=gait;
  const angle=land*(1-smoothstep(p,0,flat))-release*smoothstep(p,push,rollEnd);
  out.forward=reach-stride*p+(angle>0?heel:toe)*(1-Math.cos(angle))-sole*Math.sin(angle);
  out.up=floorHeight(angle);
  out.pitch=angle;
  return out;
}

// Cubic Hermite keys (phase, forward, velocity, height, velocity, pitch,
// angular velocity). Match ground speed at both ends of the free swing.
function cycle(gait,keys){
  // The heel is still rising at toe-off. Carry the velocity of that pivot
  // into the recovery, so the knee doesn't snap straight behind the body.
  const {lift,stride,release,push,rollEnd}=gait;
  const a=contact(gait,lift,{}),b=contact(gait,0,{});
  const t=(lift-push)/(rollEnd-push),spin=-6*release*t*(1-t)/(rollEnd-push);
  const {pitch}=a;
  const forward=-stride+spin*(toe*Math.sin(pitch)-sole*Math.cos(pitch));
  const vertical=-spin*(sole*Math.sin(pitch)+toe*Math.cos(pitch));
  gait.swing=[[lift,a.forward,forward,a.up,vertical,pitch,spin],...keys,[1,b.forward,-stride,b.up,0,b.pitch,0]];
  return gait;
}
const walk=cycle({stride:walkStride,reach:.428,land:.288,flat:.087,push:.333,lift:.545,rollEnd:.627,release:.91},[
  [.59,-.531,0, .246,.91, -.824,0],
  [.67,-.326,4.15, .264,-.41, -.62,4.9],
  [.755,.024,3.89, .185,-.8, -.18,4.8],
  [.855,.347,2.28, .151,.04, .131,1.93],
  [.94,.443,0, .152,-.48, .287,0]
]);
const run=cycle({stride:runStride,reach:.26,land:.05,flat:.047,push:.105,lift:.226,rollEnd:.269,release:1.12},[
  [.295,-.627,0, .425,3.47, -1.252,-2.8],
  [.435,-.478,1.91, .651,.47, -1.41,0],
  [.52,-.30,2.29, .624,-.94, -1.29,2.47],
  [.671,.079,2.89, .462,-1.11, -.702,4.83],
  [.78,.373,2.08, .35,-1.28, -.202,3.79],
  [.878,.459,0, .224,-1.11, .052,1.01],
  [.944,.405,-2.04, .159,-1.13, .087,0]
]);

function cubic(a,b,k,t,span){
  const s=1-t;
  return lerp(a[k],b[k],t*t*(3-2*t))+span*s*t*(s*a[k+1]-t*b[k+1]);
}
function ankle(gait,p,out){
  if(p<=gait.lift)return contact(gait,p,out);
  const keys=gait.swing;
  let i=1;
  while(keys[i][0]<p)i++;
  const a=keys[i-1],b=keys[i],span=b[0]-a[0],t=(p-a[0])/span;
  out.forward=cubic(a,b,1,t,span);
  out.up=cubic(a,b,3,t,span);
  out.pitch=cubic(a,b,5,t,span);
  return out;
}

export function createGait({hips,trousers,torso,head,tail,pack,limbs,stanceWidth,height}){
  let speed=0,sprint=0,air=0,bank=0;
  const legs=limbs.map(limb=>({limb,reach:0,out:0,up:0,pitch:0,level:0}));
  const walkFoot={},runFoot={};
  function reset(){
    speed=sprint=air=bank=0;
    for(const leg of legs)leg.level=0;
  }
  function pose(dt,phase,effort,running,jump,gesture,footing,clock){
    // Ease into the stride from rest and finish a stop in the current
    // gait. Releasing Shift and the movement key together shouldn't play
    // a walking pose halfway through planting a raised running foot.
    if(!speed)sprint=running?1:0;
    speed+=clamp(effort-speed,-dt/.15,dt/.15);
    if(effort)sprint+=clamp((running?1:0)-sprint,-dt/.20,dt/.20);
    air=damp(air,jump,19,dt);
    bank=damp(bank,clamp(footing?.turn??0,-1,1),12,dt);
    const moving=smoothstep(speed,0,1),fast=smoothstep(sprint,0,1);
    const weight=gesture?0:moving*(1-air);
    const t=phase*tau,step=Math.sin(t),beat=Math.cos(2*t);
    const pelvis=weight*lerp(.125*Math.cos(t),.183*Math.cos(t+1.08),fast);
    const tip=weight*lerp(.033*step,.046*Math.sin(t+.83),fast);
    trousers.rotation.set(0,pelvis,tip);
    hips.position.x=weight*lerp(.031*step,.014*Math.sin(t+.86),fast);
    // Walk over the planted leg. At a run, load a bent knee then spring
    // into flight, with the low point just after touchdown.
    const rise=lerp(.913-.034*beat,.887-.055*Math.cos(2*t-1.36),fast);
    let hipY=lerp(.95,rise,moving);
    for(const leg of legs){
      const {side,thigh}=leg.limb;
      const p=(phase+(side<0?.5:0))%1;
      const a=ankle(walk,p,walkFoot),b=ankle(run,p,runFoot);
      thigh.position.y=side*stanceWidth*Math.sin(tip);
      thigh.position.z=-side*stanceWidth*Math.sin(pelvis);
      leg.reach=moving*lerp(a.forward,b.forward,fast)+thigh.position.z;
      leg.out=-hips.position.x-side*stanceWidth*weight*lerp(.10,.19,fast);
      leg.pitch=moving*lerp(a.pitch,b.pitch,fast);
      const clearance=moving*moving*Math.max(0,lerp(a.up-floorHeight(a.pitch),b.up-floorHeight(b.pitch),fast));
      // Follow small changes under each sole, fading the correction out
      // as the leg folds. Avoid pulling the pelvis off the edge of a step.
      if(footing&&!gesture&&!jump&&clearance<.2){
        const x=thigh.position.x+hips.position.x+leg.out;
        const floor=footing.rise(x,leg.reach-thigh.position.z)/height;
        leg.level=damp(leg.level,Math.max(-.085,floor),floor>leg.level?52:25,dt);
      }else leg.level=0;
      const terrain=leg.level*(1-smoothstep(clearance,.05,.2));
      leg.up=floorHeight(leg.pitch)+clearance+terrain-thigh.position.y;
      // Solve both legs against the same pelvis. Keep a little knee flex
      // even at full extension, instead of lifting an unreachable ankle.
      hipY=Math.min(hipY,leg.up+Math.sqrt(.867**2-leg.out**2-leg.reach**2));
    }
    hips.position.y=hipY-.075*air;
    const shoulder=lerp(Math.cos(t-.12),Math.cos(t+1.02),fast);
    const lean=weight*bank*lerp(.064,.154,fast);
    const twist=-moving*lerp(.119,.22,fast)*shoulder;
    const roll=lean-tip*.8;
    torso.rotation.set(-.026-.11*air-moving*lerp(.038,.208,fast),twist,roll);
    torso.scale.y=1+.003*Math.sin(clock*3.2);
    head.rotation.set(-.79*torso.rotation.x,-.84*twist+lean*.59,-.73*roll);
    pack.position.y=weight*lerp(-.004*Math.cos(2*t-.62),-.012*Math.cos(2*t-2),fast);
    if(tail){
      const swing=.12*moving*shoulder+.022*Math.sin(clock*2.2);
      const lift=.1*air+moving*lerp(.136-.066*beat,.31-.15*Math.cos(2*t-1.36),fast);
      tail.rotation.z=damp(tail.rotation.z,swing,14,dt);
      tail.rotation.x=damp(tail.rotation.x,-lift,16,dt);
    }
    for(const {limb,reach,out,up,pitch} of legs){
      const {side,arm,forearm,thigh,calf,shoe}=limb;
      const drop=hipY-up,down=Math.hypot(drop,out);
      const bend=Math.acos(Math.min(1,Math.hypot(down,reach)/.87));
      const angle=Math.atan2(reach,down),roll=Math.atan2(out,drop);
      thigh.rotation.set(angle+bend,0,roll,'ZXY');
      calf.rotation.x=-2*bend;
      shoe.rotation.set(bend-angle,0,-roll);
      shoe.rotateX(pitch);
      // The elbow trails the shoulder, folding as the hand comes forward.
      const sweep=-side*shoulder;
      const curl=-side*lerp(Math.cos(t-.41),Math.cos(t+.73),fast);
      arm.rotation.set(-.12+moving*lerp(.36*sweep-.013,.694*sweep-.035,fast),0,side*(.11+.049*moving));
      forearm.rotation.set(.23+moving*lerp(.16+.126*curl,1.16+.275*curl,fast),0,-side*weight*lerp(.08,.14+.077*sweep,fast));
      if(air>.001){
        thigh.rotation.x=lerp(thigh.rotation.x,side>0?1.13:.21,air);
        calf.rotation.x=lerp(calf.rotation.x,side>0?-1.33:-.99,air);
        shoe.rotation.x=lerp(shoe.rotation.x,.08,air);
        arm.rotation.x=lerp(arm.rotation.x,-.17-side*.87,air);
        arm.rotation.z+=side*.42*air;
        forearm.rotation.x=lerp(forearm.rotation.x,.92,air);
      }
    }
  }
  return {pose,reset};
}
