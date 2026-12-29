import * as T from 'three';

// Car axes are +X forward and +Z right. The student's axes are -Z
// forward and +X right. Use the same tilted rim for the mesh and hands.
export const tilt=.318,grip=.163;
export const steeringAngle=steer=>steer*.73;
// The two travel levers move in opposite directions to pivot the tracks.
export const leverShift=(side,steer)=>side*.06*steer;
export const pedal={offset:.112,rise:.076,pitch:.25};
const soleRise=.092/Math.cos(pedal.pitch)-pedal.offset*Math.tan(pedal.pitch);

export function createDriver({hips,trousers,torso,head,tail,limbs,pack,height}){
  const down=new T.Vector3(0,-1,0),right=new T.Vector3(1,0,0);
  const target=new T.Vector3(),elbow=new T.Vector3(),axis=new T.Vector3();
  const inverse=new T.Quaternion(),lean=.14;
  // Measure hair and headwear once, before the avatar joins the scene.
  head.updateWorldMatrix(true,true);
  const crown=new T.Box3().setFromObject(head,true).max.y-(hips.position.y+head.position.y)*height;
  const clearance=head.position.y*height*Math.cos(lean)+crown+.034;
  return (cab,steer,speed=0)=>{
    const {hip,top,wheelX,wheelY}=cab;
    const bike=cab.motorcycle,angle=bike?steer:steeringAngle(steer);
    const tiltBody=bike?-cab.lean:lean;
    const {lerp,smoothstep}=T.MathUtils;
    const downFoot=bike?1-smoothstep(Math.abs(speed),.22,1.8):0;
    // Limit compression of the seat cushion. A tall driver in a low
    // saloon needs a shorter seated posture to keep legs above the floor.
    const seat=bike?cab.seat[1]+.09:Math.max(hip-.033,Math.min(hip,top-clearance));
    hips.position.set(0,seat/height,bike?-cab.seat[0]:0);
    const stance=bike?Math.min(.17,cab.peg[2]):0;
    let plant=0,lower=0,tip=0,tiltHip=0;
    if(downFoot){
      // Sweep the boot outside the peg before lowering it. Short riders
      // shift onto the left edge of the saddle and rise onto their toes.
      const [x,z]=cab.support;
      lower=smoothstep(downFoot,.32,1);
      const ground=-(cab.lift??.046)/height;
      const legY=shift=>Math.sqrt(.868**2-(x-cab.seat[0])**2-(z-.17-shift)**2);
      const gap=Math.max(0,hips.position.y-ground-.092-legY(0));
      const sink=.45*gap,shift=.76*sink;
      hips.position.x=-shift*lower;
      hips.position.y-=.25*sink*lower;
      tiltHip=.75*sink*lower;
      trousers.rotation.z=Math.asin(tiltHip/stance);
      // Solve the last few centimetres around the front of the sole.
      // This keeps the two 43.5 cm leg segments at their original length.
      const sole=Math.max(.092,seat/height-ground-sink-legY(shift));
      tip=lower*(Math.asin(sole/Math.hypot(.092,.204))-Math.atan2(.092,.204));
      plant=ground+sole;
    }
    torso.scale.y=bike?1:Math.min(1,(top-seat-.034)/(clearance-.034));
    pack.visible=!!bike;
    torso.rotation.set(tiltBody,0,0);
    head.rotation.set(-tiltBody,steer*(bike?.52:.16),0);
    if(tail)tail.rotation.set(-.23,0,0);
    for(const {side,arm,forearm,thigh,calf,shoe} of limbs){
      let ankle=(cab.ankle??.45)/height,reach=cab.reach??.758,out=0;
      // Rest the sole on the sloping pedal, with the heel above the cab floor.
      if(cab.floor!=null)ankle=(cab.floor+pedal.rise)/height+soleRise;
      if(bike){
        thigh.position.set(side*stance,side*tiltHip,0);
        ankle=cab.peg[1]/height+.092;
        reach=cab.peg[0]-.065-cab.seat[0];
        let width=cab.peg[2];
        if(side<0&&downFoot){
          thigh.position.x=-lerp(stance,.17,lower);
          width=lerp(width,cab.support[1],smoothstep(downFoot,0,.45));
          ankle=lerp(ankle,plant,lower)+.065*Math.sin(Math.PI*downFoot);
          reach=lerp(reach,cab.support[0]-cab.seat[0],lower);
        }
        out=side*width-hips.position.x-thigh.position.x;
      }
      // Some car footwells sit above the low seat. Keep the signed drop
      // in that plane so the knee bends up instead of inverting the leg.
      const drop=hips.position.y+thigh.position.y-ankle,roll=bike?Math.atan2(out,drop):0;
      const bend=Math.acos(Math.min(1,Math.hypot(drop,out,reach)/.87));
      const leg=Math.atan2(reach,bike?Math.hypot(drop,out):drop);
      thigh.rotation.set(leg+bend,0,roll,'ZXY');
      calf.rotation.set(-2*bend,0,0);
      shoe.rotation.set(bend-leg+(bike?0:cab.floor!=null?pedal.pitch:-.27),0,-roll);
      if(side<0&&tip)shoe.rotateX(-tip);

      // Convert the turning grip to shoulder space, then solve the
      // two arm segments in the vertical plane through the grip.
      if(bike){
        // Follow the same steering pivot as the fork and brake levers.
        const [x,y,z]=cab.grip,u=x-cab.forkX;
        target.set(side*z*Math.cos(angle)-u*Math.sin(angle)-hips.position.x,y/height-hips.position.y,
          cab.seat[0]-cab.forkX-u*Math.cos(angle)-side*z*Math.sin(angle));
      }else if(cab.levers){
        target.set(side*cab.levers,(wheelY-seat)/height,-wheelX-leverShift(side,steer));
      }else{
        const lift=side*grip*Math.sin(angle);
        target.set(side*grip*Math.cos(angle),(wheelY+lift*Math.cos(tilt)-seat)/height,
          -wheelX-lift*Math.sin(tilt));
      }
      target.applyAxisAngle(right,-tiltBody);
      target.y/=torso.scale.y;
      target.sub(arm.position);
      const scale=Math.max(1,target.length()/.633);
      arm.scale.setScalar(scale);
      target.divideScalar(scale);
      const d=target.length(),along=(d*d+.30**2-.333**2)/(2*d);
      axis.copy(target).normalize();
      elbow.copy(down).addScaledVector(axis,-down.dot(axis)).normalize()
        .multiplyScalar(Math.sqrt(Math.max(0,.30**2-along**2))).addScaledVector(axis,along);
      target.sub(elbow).normalize();
      arm.quaternion.setFromUnitVectors(down,elbow.normalize());
      inverse.copy(arm.quaternion).invert();
      forearm.quaternion.setFromUnitVectors(down,target.applyQuaternion(inverse));
    }
  };
}
