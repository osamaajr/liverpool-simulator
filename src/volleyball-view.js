import * as T from 'three';
import {looks} from './appearance.js';
import {createAvatar} from './avatar.js';
import {reach} from './padel-avatar.js';
import {court,sandHeight} from './landmarks/beach-plan.js';
import {radius} from './volleyball-match.js';

const {clamp,lerp:mix,smoothstep:ease,damp}=T.MathUtils;
const tau=2*Math.PI;
export const beachKit=[[4,'#00a898'],[10,'#fb6047'],[6,'#ed4c35']].map(([n,top])=>({...looks[n].style,top,
  jacket:'Polo',bottom:'#142743',pants:'Shorts',shoes:'Runners',bag:'None',wrist:'Sport band'}));
const hand=new T.Vector3(),target=new T.Vector3(),knee=new T.Euler(0,0,0,'ZXY');

// Hands meet low on a dig, spread above the forehead for a set, then
// separate on the approach to a one-handed overhead strike.
export function pose(avatar,p,i,dt,{state:s,ball}){
  const {side,stroke}=p;
  const ready=s.phase==='ready'&&s.server===i;
  const next=s.receiver===i&&(s.phase==='live'||s.phase==='toss');
  const type=stroke?.type??s.action;
  const t=stroke?.t??(next?(s.phase==='toss'?s.elapsed-.68:-s.remaining):-1);
  const lift=type==='set',low=type==='dig';
  const jump=!low&&!lift;
  const speed=Math.min(1,Math.hypot(p.vx,p.vz)/5);
  p.stride=((p.stride??0)+dt*(1.1+speed*1.09))%1;
  const dx=side*(ball.x-p.x),dz=side*(ball.z-p.z);
  const swing=ease(t,-.36,-.13)-ease(t,.16,.46);
  const contact=swing*(1-ease(Math.abs(t),.015,.16));
  const finish=swing*ease(t,0,.15);
  const wind=swing*(1-ease(t,-.14,0));
  const won=s.phase==='over'&&s.winner===(i<2?0:1);
  avatar.pose(dt,p.stride,speed,speed>.67,0,body=>{
    const {height:h,hips,torso,pack,head,limbs}=body;
    pack.visible=false;
    const height=type==='serve'?2.37:2.72;
    const up=jump?Math.max(0,height-1.92*h-5.6*t*t)/h:0;
    const slide=clamp((stroke?side*(stroke.x-p.x):dx)*.53,-.36,.36)*contact;
    const bend=(low?.23:.09)*swing+(jump?.16:0)*(ease(t,-.53,-.35)-ease(t,-.35,-.18));
    hips.position.set(slide,.86+.011*Math.sin(4*s.time+i)+up-bend+(jump?.078*contact:0),-.095*contact);
    const lean=.16+(low?.42:.04)*swing-(jump?.3:0)*wind+.2*finish;
    torso.rotation.set(-lean,jump?-.53*wind+.34*finish:0,-slide*.77);
    head.rotation.set(lean+clamp(Math.atan2(ball.y-1.46*h,Math.hypot(dx,dz)),-.5,.55),
      clamp(Math.atan2(-dx,Math.max(.35,-dz)),-.94,.94),0);
    for(const limb of limbs){
      const {side:k,thigh,calf,shoe}=limb;
      const phase=tau*p.stride;
      const step=k*Math.cos(phase),rise=speed*Math.max(0,k*Math.sin(phase))**2;
      const out=k*(.13+.058*bend)-slide+step*p.vx*side*.029;
      const forward=hips.position.z-k*.08-step*p.vz*side*.049;
      const drop=hips.position.y-.092-.19*rise-up*(1.22+k*.16);
      const roll=Math.atan2(out,drop),pitch=Math.atan2(forward,Math.hypot(out,drop));
      const angle=Math.acos(Math.min(1,Math.hypot(drop,out,forward)/.87));
      thigh.quaternion.setFromEuler(knee.set(angle+pitch,0,roll));
      calf.rotation.x=-2*angle;
      shoe.rotation.set(angle-pitch-rise*.2,0,-roll);
      hand.set(.25*k,1.02*h,-.38+.16*step*speed);
      if(won)hand.set(k*.56,(1.91+.06*Math.sin(8*s.time+i))*h,-.06);
      else if(ready)hand.set(-.22+k*.084,1.075,-.45);
      else if(swing>0){
        const goal=stroke??ball;
        const x=side*(goal.x-p.x),z=side*(goal.z-p.z);
        if(low){
          hand.lerp(target.set(k*.065+slide,.63*h+.59*finish,-.67),swing);
          hand.lerp(target.set(x+k*.06,goal.y-.076,z+.038),contact);
        }else if(lift){
          hand.lerp(target.set(k*.17,(1.62+.29*finish)*h,-.31),swing);
          hand.lerp(target.set(x+k*.085,goal.y-.082,z+.02),contact);
        }else if(k>0){
          const follow=ease(t,-.09,.21);
          hand.lerp(target.set(mix(.49,-.22,follow),(mix(1.74,1.12,follow)+up)*h,
            mix(.18,-.48,follow)),swing);
          hand.lerp(target.set(x,goal.y-.072,z+.044),contact);
        }else hand.lerp(target.set(-.38,(1.09+.74*wind+up)*h,-.27),swing);
      }
      reach(limb,hand,body,jump?swing:0);
    }
  });
}

// Curved alternating panels make the ball's spin readable against pale sand.
export function panels(){
  const geometry=new T.SphereGeometry(radius,54,22).toNonIndexed();
  const {position}=geometry.attributes,colours=[];
  const palette=[0xffcf24,0xfffbe4,0x126edb].map(c=>new T.Color(c));
  for(let i=0;i<position.count;i+=3){
    const angle=Math.atan2(position.getZ(i),position.getX(i))+1.08*position.getY(i)/radius;
    const band=palette[Math.floor((angle/tau+1)*9)%3];
    for(let j=0;j<3;j++)colours.push(band.r,band.g,band.b);
  }
  geometry.setAttribute('color',new T.Float32BufferAttribute(colours,3));
  return geometry;
}

export function volleyballView(pitch,avatar,camera,pos,st,buildings,match){
  const {players,state:s,ball}=match;
  const root=new T.Group();
  root.name='Beach volleyball match';
  avatar.rig.parent.add(root);
  const old={yaw:st.yaw,camYaw:st.camYaw,camPitch:st.camPitch,camDist:st.camDist};
  const fov=camera.fov,visible=avatar.rig.visible;
  const athletes=[avatar,...beachKit.map(style=>createAvatar(style))];
  for(const a of athletes.slice(1))root.add(a.rig);
  const marks=new T.Group();
  root.add(marks);
  const {yaw}=pitch,c=Math.cos(yaw),sin=Math.sin(yaw);
  const base=(x,z)=>buildings.shift?.(x,z)??0;
  function world(out,x,y,z){
    const X=pitch.x+c*x+sin*z,Z=pitch.z-sin*x+c*z;
    return out.set(X,base(X,Z)+y,Z);
  }
  function place(o,x,z,h=.051){
    world(o.position,x,sandHeight(x+court.x,z+court.z)+h,z);
  }
  function mark(geometry,color,options={}){
    const mesh=new T.Mesh(geometry,new T.MeshBasicMaterial({color,...options}));
    marks.add(mesh);
    return mesh;
  }
  const ring=(outer,width,col)=>mark(new T.RingGeometry(outer-width,outer,56).rotateX(-Math.PI/2),col);
  const disk=(r,opacity)=>mark(new T.CircleGeometry(r,24).rotateX(-Math.PI/2),0x1a2030,
    {transparent:true,opacity,depthWrite:false});
  const feet=players.slice(1).map(()=>disk(.35,.32));
  const player=ring(.48,.066,0xffcf33),cursor=ring(.47,.08,0x0a364e),dot=ring(.11,.11,0xffffff);
  const aim=ring(.4,.053,0xffffff),call=ring(.61,.062,0x08a7b5);
  const marker=mark(new T.ConeGeometry(.129,.19,4).rotateX(Math.PI),0xffd22d);
  const shadow=disk(.155,.55);
  const sphere=mark(panels(),0xffffff,{vertexColors:true});
  const edge=mark(new T.SphereGeometry(radius*1.09,20,14),0x182542,{side:T.BackSide});
  const trail=Array.from({length:6},(_,i)=>mark(new T.SphereGeometry(radius,8,6),0xfff5ae,
    {transparent:true,opacity:.47-i*.072,depthWrite:false}));
  let pan=0;
  function update(dt){
    avatar.rig.visible=true;
    for(const [i,p] of players.entries()){
      const a=athletes[i];
      place(a.rig,p.x,p.z,0);
      a.rig.rotation.set(0,yaw+(p.side<0?Math.PI:0),0);
      pose(a,p,i,dt,match);
      if(i)place(feet[i-1],p.x,p.z,.032);
      else{
        st.camYaw=st.yaw=yaw;
        pos.copy(a.rig.position);
        place(player,p.x,p.z);
        place(marker,p.x,p.z,a.eyeHeight+.54+.047*Math.sin(s.time*4));
        marker.visible=!p.stroke&&s.phase!=='toss'&&!(s.phase==='live'&&s.receiver===0);
      }
    }
    const live=s.phase==='live',yourBall=live&&s.receiver===0;
    call.visible=yourBall;
    if(yourBall){
      place(call,s.mark.x,s.mark.z,.063);
      call.scale.setScalar(1+clamp(s.remaining,0,1)*.52);
      call.material.color.setHex(s.canHit?0x00e6ac:0x008597);
    }
    const aiming=(s.phase==='ready'||s.phase==='toss')?s.server===0:live&&
      (s.receiver===0&&s.action==='attack'||s.receiver===1&&s.action==='set');
    for(const o of [cursor,aim,dot]){
      o.visible=aiming;
      if(aiming)place(o,s.aimX,s.queued==='tip'?Math.max(-2.75,s.aimZ):s.aimZ);
    }
    const ratio=Math.max(1,1.05/camera.aspect),distance=14.45+Math.min(4,(ratio-1)*3.45);
    const lens=2*Math.atan(.506*ratio)*180/Math.PI;
    if(Math.abs(camera.fov-lens)>.01){camera.fov=lens;camera.updateProjectionMatrix()}
    pan=damp(pan,players[0].x*.15+ball.x*.1,3.5,dt);
    world(camera.position,pan,8.5+(distance-14.45)*.55,distance);
    camera.rotation.set(-.603,yaw+.052*pan,0,'YXZ');
    world(sphere.position,ball.x,.085+ball.y,ball.z);
    sphere.rotation.z+=dt*(live?12:1);
    sphere.rotation.x+=dt*ball.vz*.5;
    edge.position.copy(sphere.position);
    const scale=Math.max(1,camera.position.distanceTo(sphere.position)*.062*ratio);
    edge.scale.setScalar(scale);sphere.scale.setScalar(scale);
    place(shadow,ball.x,ball.z,.039);
    shadow.scale.setScalar(1+ball.y*.12);
    shadow.material.opacity=.7/(1+ball.y*.43);
    for(const [i,bead] of trail.entries()){
      bead.visible=live;
      if(!live)continue;
      const t=Math.min(s.elapsed,(i+1)*.011);
      world(bead.position,ball.x-t*ball.vx,.085+ball.y-t*ball.vy-4.905*t*t,ball.z-t*ball.vz);
      bead.scale.setScalar(scale*(.87-.106*i));
    }
  }
  function dispose(){
    root.removeFromParent();
    for(const a of athletes.slice(1))a.dispose();
    for(const m of marks.children){m.geometry.dispose();m.material.dispose()}
    avatar.pose(0,0,0,false);
    Object.assign(st,old);
    avatar.rig.rotation.set(0,st.yaw,0);
    avatar.rig.visible=visible;
    camera.fov=fov;
    camera.updateProjectionMatrix();
  }
  return {update,dispose};
}
