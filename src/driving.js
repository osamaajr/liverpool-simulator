import {bodyLift} from './relief.js';
import {rideViews} from './vehicle-views.js';
import {streetPoint} from './landmarks/pleasant-road.js';
import {hill} from './landmarks/brownlow-east.js';
import {inside,overlapsBox} from './geom.js';
import {MathUtils} from 'three';
import {crossBump} from './landmarks/speed-bumps.js';

const {clamp,damp}=MathUtils;
const half=Math.PI/2;
const toward=(x,y,amount)=>x+clamp(y-x,-amount,amount);
const angle=d=>Math.atan2(Math.sin(d),Math.cos(d));

// The sole stays planted for the first 40 cm of each backward stroke.
// Advance only by the distance the wheels actually rolled, including coasting.
function backstep(foot,distance,turn,dt){
  const stride=.68,stance=.40;
  // The right shoe traces a slightly longer or shorter arc in a turn.
  const travel=Math.max(0,-distance-.314*turn);
  foot.travel=foot.amount ? (foot.travel+travel)%stride : 0;
  const recovery=Math.max(0,(foot.travel-stance)/(stride-stance));
  foot.reach=recovery ? stance*.5*Math.cos(Math.PI*recovery) : foot.travel-stance*.5;
  foot.lift=travel ? Math.sin(Math.PI*recovery)**2 : toward(foot.lift,0,dt*7);
}

// Intersect every nearby footprint edge with the oriented rectangle.
// This also catches a post entirely inside it and corners swept in a turn.
function hits(rings,x,z,c,s,w,l){
  if(inside(rings,x,z))return true;
  for(const ring of rings){
    const last=ring.at(-1);
    let u=(last[0]-x)*c-(last[1]-z)*s,v=(last[0]-x)*s+(last[1]-z)*c;
    for(const point of ring){
      const dx=point[0]-x,dz=point[1]-z;
      const a=dx*c-dz*s,b=dx*s+dz*c;
      if(Math.min(a,u)<w&&Math.max(a,u)>-w&&Math.min(b,v)<l&&Math.max(b,v)>-l&&
         Math.abs(a*v-b*u)<=w*Math.abs(v-b)+l*Math.abs(u-a))return true;
      u=a;v=b;
    }
  }
  return false;
}

export function chaseDistance(ride){
  if(ride.kind==='bike')return 4.55;
  if(ride.motorcycle)return 4.95;
  return Math.max(6.9,ride.length*1.65+(ride.height??1.62)*1.95);
}
const chasePitch=ride=>ride.height>1.85?-.3:-.24;

export function driving(buildings,edge,heightAt,pos,st,sound,contacts,motor){
  const grid=buildings.grid,near=new Set();
  let vehicle=null,orbit=0,axle=0,track=0;
  let chaseYaw=0,chaseTilt=0;
  function setView(index,target=vehicle){
    const view=rideViews(target)[index-1];
    if(!st.cabView){
      chaseYaw=st.camYaw-st.yaw;
      chaseTilt=st.camPitch;
    }
    st.cabView=view?index:0;
    st.camYaw=st.yaw+(view?0:chaseYaw);
    st.camPitch=view?.pitch??chaseTilt;
    orbit=0;
  }
  function clear(target,x,y,z,yaw,margin=0){
    // On a map switch the outgoing vehicle rejoins the grid after this
    // search. Leave space for it at the point where it will be parked.
    if((vehicle&&vehicle!==target)||st.activity==='scooter'){
      if((pos.x-x)**2+(pos.z-z)**2<(target.length+(vehicle?.length??.65)+.5)**2)return false;
    }
    const c=Math.cos(yaw),s=Math.sin(yaw),car=target.kind==='car';
    const l=target.length,w=car?target.width+margin:.25;
    const height=target.motorcycle?1.91:target.height??(car?1.62:1.89);
    // Race loans are non-contact and keep their validated starting lanes.
    if(contacts&&!target.temporary&&!contacts.canDrive(x,y,z,c,s,w,l,height,target===vehicle?pos:null,st.yaw))return false;
    const dx=Math.abs(c)*w+Math.abs(s)*l,dz=Math.abs(s)*w+Math.abs(c)*l;
    if(edge){
      for(const u of [-w,w])for(const v of [-l,l])
        if(!inside(edge,x+u*c+v*s,z-u*s+v*c))return false;
    }
    near.clear();
    for(let i=Math.floor((x-dx)/grid.cell);i<=Math.floor((x+dx)/grid.cell);i++)
      for(let j=Math.floor((z-dz)/grid.cell);j<=Math.floor((z+dz)/grid.cell);j++)
        for(const b of grid.at((i+.5)*grid.cell,(j+.5)*grid.cell)){
          if(b!==target.body&&overlapsBox(b.rings,x-dx,z-dz,x+dx,z+dz))near.add(b);
        }
    for(const b of near){
      const localY=y-bodyLift(buildings,b,x,z);
      if(b.base>localY+height||b.top<=localY+.12)continue;
      if(hits(b.rings,x,z,c,s,w,l))return false;
    }
    return true;
  }

  // Measure proximity to the doors and bumpers, not just the vehicle centre.
  function nearest(best,distance){
    for(const target of buildings.rides??[]){
      if(target.active||target.sharedDriver)continue;
      const dx=pos.x-target.point.x,dz=pos.z-target.point.z;
      const reach=target.length+target.width+1.25;
      if(Math.abs(dx)>reach||Math.abs(dz)>reach||Math.abs(pos.y-target.point.y)>1.05)continue;
      const car=target.kind==='car',c=Math.cos(target.yaw),s=Math.sin(target.yaw);
      const u=Math.max(0,Math.abs(dx*c-dz*s)-target.width);
      const v=Math.max(0,Math.abs(dx*s+dz*c)-target.length);
      const d=u*u+v*v;
      if(d>=distance||d>(car?1.12:1.24)**2)continue;
      // Don't reach through a building to a vehicle on the other side.
      if(grid.at(pos.x-dx*.5,pos.z-dz*.5).some(b=>b!==target.body&&b.id&&b.top+bodyLift(buildings,b,pos.x,pos.z)>pos.y+.9&&
        b.base+bodyLift(buildings,b,pos.x,pos.z)<pos.y+1.7&&inside(b.rings,pos.x-dx*.5,pos.z-dz*.5)))continue;
      best=target;distance=d;
    }
    return best;
  }

  function openRun(target,x,y,z,yaw,length){
    const dx=-Math.sin(yaw),dz=-Math.cos(yaw);
    for(let d=1;d<=length;d++){
      const X=x+dx*d,Z=z+dz*d,h=heightAt(X,Z,y);
      // Prefer a rally start with room for the rear to swing either way
      // once the driver has accelerated out of the parking bay.
      const margin=target.shiftAction==='drift'&&length>=16&&d>=7?1.35:0;
      if(Math.abs(h-y)>.3||!clear(target,X,h,Z,yaw,margin))return false;
      y=h;
    }
    return true;
  }
  function start(target,run=0){
    if(target.active||target.sharedDriver)return null;
    const {point,kind}=target,car=kind==='car';
    if(car){
      const y=heightAt(point.x,point.z,point.y);
      if(Math.abs(y-point.y)>.65||!clear(target,point.x,y,point.z,target.yaw))return null;
      if(run&&!openRun(target,point.x,y,point.z,target.yaw,run))return null;
      return {x:point.x,y,z:point.z,yaw:target.yaw};
    }
    // Wheel a cycle out of the rack before sitting down. This leaves the
    // steel hoop in place and gives the rider room to turn away from it.
    const dx=pos.x-point.x,dz=pos.z-point.z;
    const away=Math.atan2(-dx,-dz);
    const candidates=run?[]:[[point.x,point.z,target.yaw],[pos.x,pos.z,st.camYaw],[pos.x,pos.z,away]];
    for(const turn of [0,Math.PI,half,-half]){
      const a=target.yaw+turn;
      for(const d of [1.98,1.4]){
        const x=point.x-d*Math.sin(a),z=point.z-d*Math.cos(a);
        candidates.push([x,z,a],[x,z,a+half],[x,z,a-half]);
      }
    }
    for(const [x,z,yaw] of candidates){
      const y=heightAt(x,z,point.y);
      if(Math.abs(y-point.y)>.44||!clear(target,x,y,z,yaw))continue;
      if(run&&!openRun(target,x,y,z,yaw,run))continue;
      return {x,y,z,yaw};
    }
    return null;
  }
  function quickStart(kind){
    // Use the actual cab at its site, including any move since the last ride.
    if(kind!=='car'&&kind!=='bike'){
      const fleet=buildings.rides.filter(v=>!v.active&&!v.sharedDriver&&v.name===kind);
      // A car picked from the map should have room to accelerate. Work
      // vehicles still start in their yards, even when space is tight.
      const runs=fleet[0]?.shiftAction==='drift'?[24,16,12,7,4,1,0]:
        fleet[0]?.acceleration?[24,12,7,4,1,0]:[4,1,0];
      for(const run of runs)for(const target of fleet){
        const spawn=start(target,run);
        if(spawn)return {target,spawn};
      }
      return null;
    }
    // The map pulls out from the Alsop bays or Mount Pleasant cycle stands.
    // Street pickups still start where the player found the vehicle.
    const car=kind==='car',origin=car?hill.xy(10,5.1):streetPoint(54,-8.6);
    const lane=car?d=>hill.xy(10-d,1.96):d=>streetPoint(54+d,-2.55);
    const distance=v=>(v.point.x-origin[0])**2+(v.point.z-origin[1])**2;
    const choices=buildings.rides.filter(v=>v.kind===kind&&!v.name&&!v.active&&!v.sharedDriver).sort((a,b)=>distance(a)-distance(b));
    const target=choices[0];
    if(!target)return null;
    for(const d of [0,6,-6]){
      const [x,z]=lane(d),[u,v]=lane(d+1);
      const yaw=Math.atan2(x-u,z-v),y=heightAt(x,z);
      if(clear(target,x,y,z,yaw)&&openRun(target,x,y,z,yaw,26))
        return {target,spawn:{x,y,z,yaw}};
    }
    // If the player parked across the lane, use an unobstructed bay.
    for(const length of [26,10,4])for(const target of choices){
      const spawn=start(target,length);
      if(spawn)return {target,spawn};
    }
    return null;
  }

  function settle(){
    const car=vehicle.kind==='car';
    const c=Math.cos(st.yaw),s=Math.sin(st.yaw);
    const h=(u,v)=>heightAt(pos.x+c*u+s*v,pos.z-s*u+c*v,pos.y);
    // A cushion can support just one tyre, or pass between both tracks.
    const leftFront=h(-track,-axle),leftRear=h(-track,axle);
    const rightFront=car?h(track,-axle):leftFront,rightRear=car?h(track,axle):leftRear;
    const front=(leftFront+rightFront)*.5,back=(leftRear+rightRear)*.5;
    pos.y=(front+back)*.5;
    st.pitch=Math.atan2(front-back,2*axle);
    if(vehicle.motorcycle)st.bank=st.steer*clamp(st.speed*.038,0,.44);
    else st.bank=car?Math.atan2(rightFront+rightRear-leftFront-leftRear,4*track):st.steer*clamp(st.speed*.026,0,.24);
    if(st.backstep?.amount){
      // Account for crossfall beyond the line between the bike's wheels.
      const v=.174-.24-st.backstep.reach;
      st.backstep.ground=clamp(h(.314,v)-pos.y+v*Math.sin(st.pitch),-.035,.095);
    }
    vehicle.place(pos,st.yaw,st);
  }
  function enter(target,spawn){
    const keepView=vehicle===target&&st.cabView;
    vehicle=target;
    motor?.reset();
    axle=target.axle??(target.kind==='car'?target.length-.62:.533);
    track=target.kind==='car'&&!target.motorcycle?target.width*.88:0;
    orbit=0;
    target.pickup();
    pos.set(spawn.x,spawn.y,spawn.z);
    Object.assign(st,{activity:target.kind,cabView:0,yaw:spawn.yaw,camYaw:spawn.yaw,camPitch:chasePitch(target),
      camDist:chaseDistance(target),ground:true,speed:0,steer:0,slip:0,braking:false,phase:0,roll:0,vy:0});
    st.backstep=target.kind==='bike'?{amount:0,travel:0,lift:0,reach:0,ground:0}:null;
    settle();
    if(keepView)setView(keepView);
  }
  function park(){
    if(st.cabView)setView(0);
    st.speed=st.steer=st.slip=0;
    st.braking=false;
    settle();
    vehicle.park();
    vehicle=null;
    st.backstep=null;
    st.pitch=st.bank=0;
    st.camDist=4.15;
  }

  function update(dt,keys){
    const car=vehicle.kind==='car';
    if(vehicle.signals)vehicle.flashTime+=dt;
    const held=(key,other)=>keys.has(key)||keys.has(other);
    const forward=held('KeyW','ArrowUp'),reverse=held('KeyS','ArrowDown');
    const turn=Number(held('KeyA','ArrowLeft'))-Number(held('KeyD','ArrowRight'));
    const fast=held('ShiftLeft','ShiftRight');
    st.braking=keys.has('Space')||(forward&&reverse);
    let demand=0;
    if(car){
      const limit=vehicle.speed??15.6;
      if(!st.braking)demand=forward?limit:reverse?-(vehicle.motorcycle?1.45:Math.min(5,limit*.65)):0;
      if(demand*st.speed<0)st.braking=true;
    }else{
      // Brake to a complete stop, step off the saddle, then push. Space
      // always stops the bike, even when the reverse key is still held.
      if((reverse&&st.speed>0)||(!reverse&&st.speed<0))st.braking=true;
      const foot=st.backstep,backing=reverse&&!st.braking;
      foot.amount=toward(foot.amount,backing||st.speed<0?1:0,dt/.24);
      if(backing&&foot.amount===1)demand=-1.16+.42*foot.lift;
      if(forward&&!st.braking&&!foot.amount)demand=fast?10.4:6.9;
    }
    const acceleration=car?(vehicle.acceleration??Math.min(5.4,(vehicle.speed??15.6)*.5)):3.8;
    st.speed=toward(st.speed,demand,(st.braking?(car?13:7.4):demand?acceleration:car?2.1:1.55)*dt);
    st.steer=damp(st.steer,turn,turn?7:10,dt);
    // Slip is the angle between the nose and the direction of travel.
    // The rear steps out under steering load, then the tyres regain grip
    // progressively as the driver straightens up, lifts Shift or brakes.
    const beforeSlip=st.slip;
    if(vehicle.shiftAction==='drift'){
      const gripLoss=fast&&!st.braking&&!reverse?MathUtils.smoothstep(st.speed,4,10):0;
      const target=.59*st.steer*gripLoss;
      const next=damp(beforeSlip,target,gripLoss?6:5,dt);
      st.slip=st.speed<=1||Math.abs(next)<.0001?0:toward(beforeSlip,next,2.45*dt);
      // Tyre scrub bleeds speed even at full throttle.
      if(st.slip)st.speed=Math.max(0,st.speed-Math.abs(st.slip)*(.56*st.speed+1.5)*dt);
    }
    const distance=st.speed*dt;
    // Tracks counter-rotate to turn on the spot. Long vehicles describe
    // a wider arc, and their full swept corners must clear the kerbside.
    let delta=st.steer*(vehicle.tracked?(st.braking?0:dt*.93):
      vehicle.motorcycle?clamp(distance/vehicle.turnRadius,-1.7*dt,1.7*dt):
      car?clamp(distance/(vehicle.turnRadius??Math.max(4.45,vehicle.length*2)),-1.28*dt,1.28*dt):
      st.backstep.amount ? distance*.64 : clamp(dt*1.25+distance*.22,0,2.35*dt));
    let heading=st.yaw+delta*.5;
    if(st.speed>1&&(beforeSlip||st.slip)){
      const change=st.slip-beforeSlip;
      // On recovery the car's line and its nose meet partway. Sweep the
      // actual rotated body through the same collision checks as any car.
      const catchUp=change*beforeSlip<0?-.55*change:0;
      const arc=delta*(1+.58*Math.abs(st.slip))+catchUp;
      heading=st.yaw-beforeSlip+arc*.5;
      delta=arc+change;
    }
    const yaw=st.yaw+delta;
    const x=pos.x-Math.sin(heading)*distance,z=pos.z-Math.cos(heading)*distance;
    const y=heightAt(x,z,pos.y);
    st.atEdge=false;
    if(Math.abs(y-pos.y)<.31&&clear(vehicle,x,y,z,yaw)){
      const before=st.speed;
      st.speed=crossBump(st.speed,pos.x,pos.z,st.yaw,x,z,yaw,axle,track);
      if(before!==st.speed){
        sound?.bump(Math.abs(before));
        motor?.bump(Math.abs(before));
      }
      if(st.cabView)st.camYaw+=delta;
      st.yaw=yaw;
      pos.set(x,y,z);
      st.roll=(st.roll+distance/(vehicle.radius??(car?.334:.343)))%(2*Math.PI);
      if(!car&&demand>0)st.phase=(st.phase+distance/5.6)%1;
    }else{
      sound?.impact(Math.abs(st.speed));
      motor?.impact(Math.abs(st.speed));
      st.speed=st.slip=0;
      const push=contacts?.separate(vehicle,pos,st.yaw,dt);
      if(push){
        const u=pos.x+push.x,v=pos.z+push.z,h=heightAt(u,v,pos.y);
        if(Math.abs(h-pos.y)<.31&&clear(vehicle,u,h,v,st.yaw))pos.set(u,h,v);
      }
      st.atEdge=!!edge&&!inside(edge,x-Math.sign(distance)*Math.sin(yaw)*vehicle.length,z-Math.sign(distance)*Math.cos(yaw)*vehicle.length);
    }
    if(!car)backstep(st.backstep,st.speed*dt,st.speed<0?delta:0,dt);
    st.sprint=!car&&fast&&st.speed>6.9;
    settle();
    if(st.cabView)return;
    if(held('KeyQ','KeyX'))orbit=1;
    orbit=Math.max(0,orbit-dt);
    if(!orbit&&(Math.abs(st.speed)>.1||turn)){
      st.camYaw+=angle(st.yaw-.76*st.slip-st.camYaw)*(1-Math.exp(-5.8*dt));
      st.camPitch=damp(st.camPitch,chasePitch(vehicle),2.6,dt);
    }
  }
  function canPlace(target,{x,z,yaw}){
    return clear(target,x,heightAt(x,z),z,yaw);
  }
  return {start,quickStart,nearest,enter,park,update,canPlace,
    cycleView(target){setView(st.cabView+1,target)},orbit(){orbit=1.55}};
}
