import * as T from 'three';
import {batch,group,loft} from './avatar-geometry.js';

const {smoothstep:ease,lerp:mix,clamp,damp}=T.MathUtils;
const padelSpot=.257;

// One draw call per pala. The open throat and the drilled face are through
// holes so the court is visible through them from either side of the net.
function racket(rig,colour,sweetSpot,table){
  // The character picker wraps the selected avatar in an unscaled group.
  // Directly controlled NPCs have a height scale on the rig itself. Undo
  // this before rotating the bat so it never stretches as the wrist turns.
  const frame=group(rig,0,0,0);
  frame.scale.y=1/rig.scale.y;
  const grip=group(frame,0,0,0);
  grip.name=table?'Table tennis bat':'Padel racket';
  const carbon=0x192431,wrap=0xf4f1e3;
  batch(grip,(add,box)=>{
    if(table){
      // Thin wood blade sandwiched between the two rubber faces.
      const blade=depth=>new T.CylinderGeometry(.075,.075,depth,32)
        .rotateX(Math.PI/2).scale(1,1.12,1);
      add(blade(.007),0xe9bd88,0,sweetSpot,0);
      for(const side of [-1,1])add(blade(.003),side<0?0xda2335:0x192331,0,sweetSpot,side*.005);
      add(loft([[-.056,.017,.013],[-.014,.013,.011],[.045,.014,.011],[.068,.027,.008]],.8,10),0xc48853);
      for(const s of [-1,1])box(colour,0,0,s*.012,.008,.102,.002);
      return;
    }
    const face=new T.Shape();
    for(let i=0;i<=32;i++){
      const a=i*Math.PI/16;
      const x=.118*Math.sin(a),y=sweetSpot+.118*Math.cos(a);
      if(i)face.lineTo(x,y);
      else face.moveTo(x,y);
    }
    for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++){
      if(i*i+j*j>19)continue;
      const hole=new T.Path();
      hole.absarc(.023*i,sweetSpot+.023*j,.0064,0,2*Math.PI,true);
      face.holes.push(hole);
    }
    add(new T.ExtrudeGeometry(face,{depth:.036,curveSegments:3,bevelEnabled:false}),carbon,0,0,-.018);
    add(new T.TorusGeometry(.119,.011,8,32),colour,0,sweetSpot,0);
    for(const s of [-1,1]){
      box(colour,.045*s,.119,0,.021,.134,.032,-.57*s);
      box(wrap,.043*s,.118,0,.019,.016,.033,-.57*s);
      add(new T.RingGeometry(.107,.118,32).rotateY(s>0?0:Math.PI),colour,0,sweetSpot,s*.0182);
    }
    add(loft([[-.069,.021,.02],[-.06,.018,.017],[.061,.018,.017],[.086,.031,.019]],.8,8),wrap);
    for(let i=0;i<=7;i++){
      const y=i*.017-.059;
      add(new T.CylinderGeometry(.019,.019,.003,8).rotateZ(.14),0x9ca8b2,0,y,0);
    }
    add(new T.CylinderGeometry(.023,.023,.009,8),colour,0,-.065,0);
  });
  return grip;
}

// Aim the shoulder and elbow at a palm target without stretching either
// segment. The bend plane follows the elbow outwards on a high take-back.
const pole=new T.Vector3(),axis=new T.Vector3(),upper=new T.Vector3(),basis=new T.Matrix4();
const normal=new T.Vector3(),point=new T.Vector3();
export function reach({arm,forearm,side},p,body,high){
  p.y/=body.height;
  body.torso.worldToLocal(body.hips.parent.localToWorld(p));
  const a=-forearm.position.y,b=.333;
  p.sub(arm.position);
  const d=clamp(p.length(),b-a+.001,a+b-.0001);
  p.normalize();
  pole.set(side*(.57+.34*high),-1+.86*high,.34+.54*high);
  pole.addScaledVector(p,-pole.dot(p)).normalize();
  const projection=(a*a-b*b+d*d)/(2*d);
  upper.copy(p).multiplyScalar(projection).addScaledVector(pole,Math.sqrt(a*a-projection**2));
  axis.crossVectors(upper,p).normalize();
  upper.normalize().negate();
  normal.crossVectors(axis,upper);
  arm.scale.setScalar(1);
  arm.quaternion.setFromRotationMatrix(basis.makeBasis(axis,upper,normal));
  forearm.rotation.x=Math.acos(clamp((d*d-a*a-b*b)/(2*a*b),-1,1));
}

export function padelPlayer(avatar,colour=0xffb83c,table=false){
  const sweetSpot=table?.139:padelSpot;
  const bat=racket(avatar.rig,colour,sweetSpot,table);
  const hand=new T.Vector3(),free=new T.Vector3(),shaft=new T.Vector3();
  const kneePose=new T.Euler(0,0,0,'ZXY');
  let previous,phase=0,look=0,pitch=0,contact,lastSwing=-1,offer=0;

  function release(){
    if(!previous)return;
    previous.hips.position.x=0;
    previous.pack.visible=true;
    previous=null;
  }

  function pose({dt,time,speed,vx=0,vz=-speed,dx,dz,ball,serve,swing}){
    const pace=clamp(speed/4.8,0,1);
    phase=(phase+dt*(1.15+pace*.83))%1;
    avatar.pose(dt,phase,pace,speed>3.2,0,body=>{
      const {hips,torso,head,limbs,height:h,pack}=body;
      if(previous?.hips!==hips)release();
      previous=body;
      pack.visible=false;
      // A moving player can run past the impact point. Keep the same
      // handedness through the follow-through instead of flipping mid-swing.
      const t=swing?.time??-1;
      if(t<=0||t<lastSwing)contact=null;
      if(t>=0)contact??={...swing};
      lastSwing=t;
      const {kind,x,y,z}=contact??swing??{x:.48,y:1,z:-.44};
      const service=kind==='serve',volley=kind==='volley',cut=kind==='slice';
      const overhead=kind==='smash'||kind==='bandeja';
      const s=x<-.06&&!overhead?-1:1;
      const half=volley?.075:.135;
      // Load, accelerate into the ball and decelerate across the body.
      // Keep a non-zero racket speed as the ball leaves the face.
      const ready=ease(t,-.25,-half)-ease(t,.18,.49);
      const take=clamp(-t/half,0,1),past=clamp(t/(volley?.11:.17),0,1);
      const wind=ready*take*(2-take),finish=ready*past*(2-past);
      const hit=ready-wind-finish;
      const drop=clamp((.88-y/h)*.86,0,.48),lift=ease(y/h,1.36,1.96);
      const wide=ease(Math.abs(x),.38,.97);
      const load=wind+.65*hit+.23*finish;
      const lean=(table?.29:.18)+.45*drop*load-.26*wind*lift+.13*finish;
      const twist=(s<0?.97:-.69)*wind+(s<0?.83:.08)*hit+s*.68*finish;
      const backhand=s<0?drop*hit:0;
      const shift=s*(.055+.144*wide)*(hit+.44*wind)-.19*backhand;
      // Only leave the floor for balls beyond standing reach. Bend the
      // knees in flight and let gravity settle the feet after the smash.
      const jump=clamp(y-1.955*h-sweetSpot,0,.5);
      const air=Math.max(0,jump-(t<0?Math.max(4.905,jump/.04):4.905)*t*t)/h;
      hips.position.set(shift,(table?.795:.841)+.012*Math.sin(time*4)-.24*drop*load-.42*backhand
        +.087*lift*hit-.04*wind+.024*pace*Math.sin(phase*2*Math.PI)**2+air,-.086*hit);
      torso.rotation.set(-lean,twist,-s*(.1+.29*wide+.24*drop)*hit-.11*s*wind);
      look=damp(look,serve?0:clamp(Math.atan2(-dx,Math.max(.32,-dz)),-1.21,1.21),14,dt);
      pitch=damp(pitch,serve?-.25:clamp(Math.atan2(ball.y-1.5*h,Math.hypot(dx,dz)),-.55,.65),13,dt);
      head.rotation.set(lean+pitch,clamp(look-twist,-1.28,1.28),-.7*torso.rotation.z);

      // Split step and lateral shuffle. On a standing stroke the weight
      // travels over planted shoes, even when reaching low for a backhand.
      for(const {side,thigh,calf,shoe} of limbs){
        const stride=2*Math.PI*phase*side;
        const step=Math.cos(stride)*side,up=Math.max(0,Math.sin(stride))**2;
        const out=side*(.156-.05*pace)-shift+step*vx*.026;
        const forward=hips.position.z-side*.055-step*vz*.049;
        const down=hips.position.y-.092-.176*pace*up-air*(1.21+.13*side);
        const roll=Math.atan2(out,down),bend=Math.atan2(forward,Math.hypot(down,out));
        const knee=Math.acos(Math.min(1,Math.hypot(down,out,forward)/.87));
        thigh.quaternion.setFromEuler(kneePose.set(bend+knee,0,roll));
        calf.rotation.x=-2*knee;
        shoe.rotation.set(knee-bend-.22*pace*up,0,-roll);
      }

      // Interpolate the handle and the long axis separately. At impact
      // solve backwards from the sweet spot to the gripping hand.
      offer=serve?1:damp(offer,0,8,dt);
      hand.set(mix(.16,.445,offer),mix(1.02,.88,offer)*h,mix(-.44,-.04,offer));
      shaft.set(mix(-.46,.84,offer),mix(.85,.38,offer),mix(-.28,.38,offer));
      free.set(mix(-.02,table?.23:.08,offer),mix(1.17,1.12,offer)*h,mix(-.44,-.45,offer));
      if(ready){
        const tall=overhead||y>1.58;
        if(t<0){
          const drive=kind==='lob'||kind==='topspin'||service;
          const height=tall?1.56:drive?.76:cut?1.34:1.1;
          hand.lerp(point.set(s*(s<0?.32:.51),height*h,s<0?-.29:volley?-.27:.055),ready);
          shaft.lerp(point.set(tall?.21:.71*s,tall?.79:drive?-.36:.42,volley?.15:.61),ready);
          free.lerp(point.set(s<0?-.47:-.27,(tall?1.68:1.19)*h,-.4),ready);
        }else{
          const follow=kind==='smash'?.78:cut?.9:volley?1.12:1.42;
          hand.lerp(point.set(volley?s*.31:-s*.32,follow*h,-.44),ready);
          shaft.lerp(point.set(-s*.71,follow-1.12,volley?-.77:-.32),ready);
          free.lerp(point.set(-.58,.92*h,.06),ready);
        }
        const lateral=tall?clamp((x-.22)*1.6,-.75,.75):s;
        const raised=tall?1.15:clamp((y/h-1.16)*2,-1.32,1.1);
        point.set(lateral,raised,tall?-.18:-.31).normalize();
        shaft.lerp(point,hit);
        point.multiplyScalar(-sweetSpot);
        point.x+=x;point.y+=y;point.z+=z+(table?.026:.05);
        hand.lerp(point,hit);
        free.lerp(point.set(-.59,(s<0?.95:1.13)*h,.02),hit);
      }
      reach(limbs[0],free,body,wind*lift);
      reach(limbs[1],hand,body,lift*(wind+hit));
      limbs[1].forearm.localToWorld(bat.position.set(0,-.333,0));
      bat.parent.worldToLocal(bat.position);
      shaft.normalize();
      normal.set(.44*(1-ready),hit*(kind==='lob'?-.7:cut?-.29:overhead?.26:0),1);
      axis.crossVectors(shaft,normal).normalize();
      normal.crossVectors(axis,shaft);
      bat.quaternion.setFromRotationMatrix(basis.makeBasis(axis,shaft,normal));
    });
  }

  function leftHand(target){
    const arm=previous?.limbs[0].forearm;
    if(!arm)return avatar.rig.getWorldPosition(target);
    arm.localToWorld(target.set(0,-.333,0));
    target.y+=.054;
    return target;
  }
  function dispose(){
    release();
    bat.parent.removeFromParent();
    bat.children[0].geometry.dispose();
    avatar.pose(0,0,0,false);
  }
  return {pose,leftHand,dispose};
}
