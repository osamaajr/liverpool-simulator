// Local +X runs from the hinge across one lane. Keep the original grid
// cells as the arm lifts, since its projection only ever gets shorter.
export function liftingArm(arm,body,length){
  const {x,z}=arm.position;
  const yaw=arm.rotation.y,dx=Math.cos(yaw),dz=-Math.sin(yaw);
  const [a,b,c,d]=body.rings[0];
  let progress=0,hold=0,occupant=null;

  function laneDistance(p,margin=0){
    const X=p.x-x,Z=p.z-z;
    const across=X*dx+Z*dz;
    return across>=-margin && across<=length+margin ? Z*dx-X*dz : Infinity;
  }

  // A turning vehicle can still straddle the arm after its centre has
  // left the lane. Project the closed span onto the vehicle's two axes
  // and the vehicle footprint onto the lane, including a little clearance.
  function underArm(vehicle){
    const X=vehicle.point.x-x,Z=vehicle.point.z-z;
    const u=X*dx+Z*dz-length/2,v=Z*dx-X*dz;
    const angle=(vehicle.yaw??yaw)-yaw,c=Math.cos(angle),s=Math.sin(angle);
    const w=(vehicle.width??.4)+.1,l=(vehicle.length??2.21)+.55;
    return Math.abs(v)<=Math.abs(s)*w+Math.abs(c)*l &&
      Math.abs(u*c-v*s)<=w+length/2*Math.abs(c) &&
      Math.abs(u*s+v*c)<=l+length/2*Math.abs(s);
  }

  return function update(dt,pos,state,ride,sound){
    const driving=state.activity==='car';
    if(!driving && !progress)return;

    // Open early for a fast approach from either side. Only speed towards
    // the arm counts so traffic across the mouth of the drive won't trip it.
    const gap=driving ? laneDistance(pos) : Infinity;
    // The front overhang of a bus reaches the gate well before its centre.
    const extra=Math.max(0,(ride?.length??0)-2.21);
    let approach=Math.abs(gap)<=7+extra;
    if(!approach && Math.abs(gap)<20+extra){
      const closing=Math.sign(gap)*state.speed*Math.cos(state.yaw-yaw);
      approach=Math.abs(gap)<=5+extra+.95*closing;
    }
    // Track just the car under the arm, even if the driver gets out.
    if(occupant&&!underArm(occupant))occupant=null;
    if(!occupant && (progress||approach) && driving && ride && underArm(ride))occupant=ride;
    const crossing=progress && !state.flying && Math.abs(laneDistance(pos,.4))<=1.2;
    hold=approach||occupant||crossing ? .55 : Math.max(0,hold-dt);
    const next=hold ? Math.min(1,progress+dt/.85) : Math.max(0,progress-dt/1.15);
    if(next===progress)return;
    if(progress===0||progress===1)sound?.at('vehicles','servo',arm.position,.21,hold?1:.76,8);
    if(next===0||next===1)sound?.at('vehicles','latch',arm.position,.27,hold?1.15:.9,8);
    progress=next;
    const angle=progress*progress*(3-2*progress)*Math.PI/2;
    arm.rotation.z=angle;
    const reach=Math.max(.05,length*Math.cos(angle));
    b[0]=a[0]+reach*dx;b[1]=a[1]+reach*dz;
    c[0]=d[0]+reach*dx;c[1]=d[1]+reach*dz;
  };
}
