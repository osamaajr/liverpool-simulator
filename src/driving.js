import {bodyLift} from './relief.js';
import {streetPoint} from './landmarks/pleasant-road.js';
import {hill} from './landmarks/brownlow-east.js';
import {inside} from './geom.js';
import {MathUtils} from 'three';

const {clamp,damp}=MathUtils;
const half=Math.PI/2;
const toward=(x,y,amount)=>x+clamp(y-x,-amount,amount);
const angle=d=>Math.atan2(Math.sin(d),Math.cos(d));

// Intersect every nearby footprint edge with the oriented rectangle.
// This also catches a post entirely inside it and corners swept in a turn.
function hits(rings,x,z,c,s,w,l){
  if(inside(rings,x,z))return true;
  for(const ring of rings){
    const last=ring.at(-1);
    let u=(last[0]-x)*c-(last[1]-z)*s,v=(last[0]-x)*s+(last[1]-z)*c;
    for(const [X,Z] of ring){
      const a=(X-x)*c-(Z-z)*s,b=(X-x)*s+(Z-z)*c;
      if(Math.min(a,u)<w&&Math.max(a,u)>-w&&Math.min(b,v)<l&&Math.max(b,v)>-l&&
         Math.abs(a*v-b*u)<=w*Math.abs(v-b)+l*Math.abs(u-a))return true;
      u=a;v=b;
    }
  }
  return false;
}

export function driving(buildings,edge,heightAt,pos,st){
  const grid=buildings.grid,near=new Set();
  let vehicle=null,orbit=0;
  function clear(target,x,y,z,yaw){
    // On a map switch the outgoing vehicle rejoins the grid after this
    // search. Leave space for it at the point where it will be parked.
    if((vehicle&&vehicle!==target)||st.activity==='scooter'){
      if((pos.x-x)**2+(pos.z-z)**2<(target.length+(vehicle?.length??.65)+.5)**2)return false;
    }
    const c=Math.cos(yaw),s=Math.sin(yaw),car=target.kind==='car';
    const l=target.length,w=car?target.width:.25;
    const dx=Math.abs(c)*w+Math.abs(s)*l,dz=Math.abs(s)*w+Math.abs(c)*l;
    if(edge){
      for(const u of [-w,w])for(const v of [-l,l])
        if(!inside(edge,x+u*c+v*s,z-u*s+v*c))return false;
    }
    near.clear();
    for(let i=Math.floor((x-dx)/grid.cell);i<=Math.floor((x+dx)/grid.cell);i++)
      for(let j=Math.floor((z-dz)/grid.cell);j<=Math.floor((z+dz)/grid.cell);j++)
        for(const b of grid.at((i+.5)*grid.cell,(j+.5)*grid.cell))near.add(b);
    for(const b of near){
      const localY=y-bodyLift(buildings,b,x,z);
      if(b===target.body||b.base>localY+(car?1.62:1.89)||b.top<=localY+.12)continue;
      if(hits(b.rings,x,z,c,s,w,l))return false;
    }
    return true;
  }

  // Measure proximity to the doors and bumpers, not just the vehicle centre.
  function nearest(best,distance){
    for(const target of buildings.rides??[]){
      const dx=pos.x-target.point.x,dz=pos.z-target.point.z;
      if(Math.abs(dx)>3.5||Math.abs(dz)>3.5||Math.abs(pos.y-target.point.y)>1.05)continue;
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
      if(Math.abs(h-y)>.3||!clear(target,X,h,Z,yaw))return false;
      y=h;
    }
    return true;
  }
  function start(target,run=0){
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
    // The map pulls out from the Alsop bays or Mount Pleasant cycle stands.
    // Street pickups still start where the player found the vehicle.
    const car=kind==='car',origin=car?hill.xy(10,5.1):streetPoint(54,-8.6);
    const lane=car?d=>hill.xy(10-d,1.96):d=>streetPoint(54+d,-2.55);
    const distance=v=>(v.point.x-origin[0])**2+(v.point.z-origin[1])**2;
    const choices=buildings.rides.filter(v=>v.kind===kind&&!v.active).sort((a,b)=>distance(a)-distance(b));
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
    const car=vehicle.kind==='car',axle=car?vehicle.length-.62:.533;
    const c=Math.cos(st.yaw),s=Math.sin(st.yaw);
    const h=(u,v)=>heightAt(pos.x+c*u+s*v,pos.z-s*u+c*v,pos.y);
    const front=h(0,-axle),back=h(0,axle);
    pos.y=(front+back)*.5;
    st.pitch=Math.atan2(front-back,2*axle);
    st.bank=car?Math.atan2(h(.8,0)-h(-.8,0),1.6):st.steer*Math.min(.24,st.speed*.026);
    vehicle.place(pos,st.yaw,st);
  }
  function enter(target,spawn){
    vehicle=target;
    orbit=0;
    target.pickup();
    pos.set(spawn.x,spawn.y,spawn.z);
    Object.assign(st,{activity:target.kind,yaw:spawn.yaw,camYaw:spawn.yaw,camPitch:-.24,
      camDist:target.kind==='car'?6.9:4.55,ground:true,speed:0,steer:0,braking:false,phase:0,roll:0,vy:0});
    settle();
  }
  function park(){
    st.speed=st.steer=0;
    st.braking=false;
    settle();
    vehicle.park();
    vehicle=null;
    st.pitch=st.bank=0;
    st.camDist=4.15;
  }

  function update(dt,keys){
    const car=vehicle.kind==='car';
    const held=(key,other)=>keys.has(key)||keys.has(other);
    const forward=held('KeyW','ArrowUp'),reverse=held('KeyS','ArrowDown');
    const turn=Number(held('KeyA','ArrowLeft'))-Number(held('KeyD','ArrowRight'));
    const fast=held('ShiftLeft','ShiftRight');
    const braking=keys.has('Space')||(forward&&reverse)||(!car&&reverse);
    const demand=braking?0:forward?(car?15.6:fast?10.4:6.9):reverse?-5:0;
    st.braking=braking||demand*st.speed<0;
    st.speed=toward(st.speed,demand,(st.braking?(car?13:7.4):demand?(car?5.4:3.8):car?2.1:1.55)*dt);
    st.steer=damp(st.steer,turn,turn?7:10,dt);
    const distance=st.speed*dt;
    const delta=st.steer*(car?clamp(distance/4.45,-1.28*dt,1.28*dt):clamp(dt*1.25+distance*.22,0,2.35*dt));
    const yaw=st.yaw+delta;
    const x=pos.x-Math.sin(st.yaw+delta*.5)*distance,z=pos.z-Math.cos(st.yaw+delta*.5)*distance;
    const y=heightAt(x,z,pos.y);
    st.atEdge=false;
    if(Math.abs(y-pos.y)<.31&&clear(vehicle,x,y,z,yaw)){
      st.yaw=yaw;
      pos.set(x,y,z);
      st.roll=(st.roll+distance/(car?.334:.343))%(2*Math.PI);
      if(!car&&forward&&!braking)st.phase=(st.phase+distance/5.6)%1;
    }else{
      st.speed=0;
      st.atEdge=!!edge&&!inside(edge,x-Math.sign(distance)*Math.sin(yaw)*vehicle.length,z-Math.sign(distance)*Math.cos(yaw)*vehicle.length);
    }
    st.sprint=!car&&fast&&st.speed>6.9;
    settle();
    if(held('KeyQ','KeyX'))orbit=1;
    orbit=Math.max(0,orbit-dt);
    if(!orbit&&(Math.abs(st.speed)>.1||turn)){
      st.camYaw+=angle(st.yaw-st.camYaw)*(1-Math.exp(-5.8*dt));
      st.camPitch=damp(st.camPitch,-.24,2.6,dt);
    }
  }
  return {start,quickStart,nearest,enter,park,update,orbit(){orbit=1.55}};
}
