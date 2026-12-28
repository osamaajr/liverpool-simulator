import * as T from 'three';

// Car axes are +X forward and +Z right. The student's axes are -Z
// forward and +X right. Use the same tilted rim for the mesh and hands.
export const tilt=.318,grip=.163;
export const steeringAngle=steer=>steer*.73;

export function createDriver({hips,torso,head,tail,limbs,pack,height}){
  const down=new T.Vector3(0,-1,0),right=new T.Vector3(1,0,0);
  const target=new T.Vector3(),elbow=new T.Vector3(),axis=new T.Vector3();
  const inverse=new T.Quaternion(),lean=.14;
  // Measure hair and headwear once, before the avatar joins the scene.
  head.updateWorldMatrix(true,true);
  const crown=new T.Box3().setFromObject(head,true).max.y-(hips.position.y+head.position.y)*height;
  const clearance=head.position.y*height*Math.cos(lean)+crown+.034;
  return ({hip,top,wheelX,wheelY},steer)=>{
    // Limit compression of the seat cushion. A tall driver in a low
    // saloon needs a shorter seated posture to keep legs above the floor.
    const seat=Math.max(hip-.033,Math.min(hip,top-clearance));
    hips.position.set(0,seat/height,0);
    torso.scale.y=Math.min(1,(top-seat-.034)/(clearance-.034));
    pack.visible=false;
    torso.rotation.set(lean,0,0);
    head.rotation.set(-lean,steer*.16,0);
    if(tail)tail.rotation.set(-.23,0,0);
    const angle=steeringAngle(steer);
    // Bend the knees towards the footwell without scaling the legs.
    const drop=(seat-.45)/height,reach=.758;
    const bend=Math.acos(Math.min(1,Math.hypot(drop,reach)/.87));
    const leg=Math.atan2(reach,drop);
    for(const {side,arm,forearm,thigh,calf,shoe} of limbs){
      thigh.rotation.set(leg+bend,0,0);
      calf.rotation.set(-2*bend,0,0);
      shoe.rotation.set(bend-leg-.27,0,0);

      // Convert the turning grip to shoulder space, then solve the
      // two arm segments in the vertical plane through the grip.
      const lift=side*grip*Math.sin(angle);
      target.set(side*grip*Math.cos(angle),(wheelY+lift*Math.cos(tilt)-seat)/height,
        -wheelX-lift*Math.sin(tilt)).applyAxisAngle(right,-lean);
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
