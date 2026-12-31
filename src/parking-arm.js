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

  function approaching(pos,speed,heading,size){
    // Open early for a fast approach from either side. Only speed towards
    // the arm counts so traffic across the mouth of the drive won't trip it.
    const gap=laneDistance(pos);
    // The front overhang of a bus reaches the gate well before its centre.
    const extra=Math.max(0,(size??0)-2.21);
    if(Math.abs(gap)<=7+extra)return true;
    if(Math.abs(gap)>=20+extra)return false;
    const closing=Math.sign(gap)*speed*Math.cos(heading-yaw);
    return Math.abs(gap)<=5+extra+.95*closing;
  }

  return function update(dt,pos,state,ride,traffic){
    const driving=state.activity==='car';
    if(!driving&&!progress&&!traffic?.size)return;
    let approach=driving&&approaching(pos,state.speed,state.yaw,ride?.length);
    // Follow a dismounted driver's parked footprint, not the player's
    // position as they walk away. Discard the old footprint on a new claim.
    if(occupant?.source&&traffic?.get(occupant.id)!==occupant){
      occupant=occupant.source.point?occupant.source:null;
    }
    if(occupant&&(occupant.sharedDriver||!underArm(occupant)))occupant=null;
    if(!occupant&&(progress||approach)&&driving&&ride&&underArm(ride))occupant=ride;
    if(traffic?.size&&!occupant)for(const guest of traffic.values()){
      // Most cars are several streets away. Avoid trigonometry and footprint
      // tests unless the chassis is within an approach lane's reach.
      const reach=20+length+guest.length;
      if(Math.abs(guest.point.x-x)>reach||Math.abs(guest.point.z-z)>reach)continue;
      if(approaching(guest.point,guest.state.speed,guest.yaw,guest.length))approach=true;
      if((progress||approach)&&underArm(guest)){
        occupant=guest;
        break;
      }
    }
    const crossing=progress && !state.flying && Math.abs(laneDistance(pos,.4))<=1.2;
    hold=approach||occupant||crossing ? .55 : Math.max(0,hold-dt);
    const next=hold ? Math.min(1,progress+dt/.85) : Math.max(0,progress-dt/1.15);
    if(next===progress)return;
    progress=next;
    const angle=progress*progress*(3-2*progress)*Math.PI/2;
    arm.rotation.z=angle;
    const reach=Math.max(.05,length*Math.cos(angle));
    b[0]=a[0]+reach*dx;b[1]=a[1]+reach*dz;
    c[0]=d[0]+reach*dx;c[1]=d[1]+reach*dz;
  };
}
