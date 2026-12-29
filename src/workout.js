import * as T from 'three';
import {batch,group,loft} from './avatar-geometry.js';
import {sitUps} from './sit-ups.js';
import {inclinePushUps,tricepDips,invertedRows} from './gym-rails.js';
import {parallelDips} from './parallel-dips.js';
import {gymRings} from './gym-rings.js';
import {monkeyBars} from './monkey-bars.js';

const {smoothstep:ease,lerp:mix,clamp}=T.MathUtils;
const pi=Math.PI;
// Movement timing and camera focus in the station's local frame.
const bodyweight={
  sitUps:    {name:'Sit-ups',pose:sitUps,period:2.35,y:.84,z:-.08,view:2.2,pitch:-.28},
  pushUps:   {name:'Incline push-ups',pose:inclinePushUps,period:1.9,y:.72,z:.29,view:-2.18,pitch:-.34},
  triceps:   {name:'Triceps dips',pose:tricepDips,period:1.95,y:.86,z:-.26,view:-2.2,pitch:-.29},
  rows:      {name:'Inverted rows',pose:invertedRows,period:2.1,y:.74,z:-.35,view:2.4,pitch:-.31},
  dips:      {name:'Parallel bar dips',pose:parallelDips,period:2,y:1.4,z:0,view:1.17},
  rings:     {name:'Ring pull-ups',pose:gymRings,period:2.35,y:1.06,z:-.12,view:2.4},
  monkeyBars:{name:'Monkey bars',pose:monkeyBars,period:7.84,y:1.53,z:0,view:1.38}
};
export const exerciseNames={bench:'Bench press',chest:'Chest press',shoulder:'Shoulder press',boxing:'Box',
  ...Object.fromEntries(Object.entries(bodyweight).map(([id,r])=>[id,r.name]))};

// Solve the two arm segments in torso space. The pole is the preferred
// direction of the elbow, so the forearm can fold back into a high guard.
function reach({arm,forearm},target,pole){
  const a=-forearm.position.y,b=.333;
  const dir=target.sub(arm.position);
  const d=clamp(dir.length(),Math.abs(a-b)+.001,a+b-.0001);
  dir.normalize();
  pole.addScaledVector(dir,-pole.dot(dir)).normalize();
  const along=(a*a-b*b+d*d)/(2*d);
  const upper=dir.clone().multiplyScalar(along).addScaledVector(pole,Math.sqrt(Math.max(0,a*a-along*along)));
  const x=upper.clone().cross(dir).normalize(),y=upper.normalize().negate();
  const z=new T.Vector3().crossVectors(x,y);
  arm.scale.setScalar(1);
  arm.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z));
  forearm.rotation.x=Math.acos(clamp((d*d-a*a-b*b)/(2*a*b),-1,1));
}

function plant({thigh,calf,shoe},drop,forward){
  const knee=Math.acos(Math.min(1,Math.hypot(drop,forward)/.87));
  thigh.rotation.x=Math.atan2(forward,drop)+knee;
  calf.rotation.x=-2*knee;
  shoe.rotation.x=-thigh.rotation.x-calf.rotation.x;
}

function glove(limb){
  if(!limb.glove){
    const g=group(limb.forearm,0,0,0);
    g.name='Boxing glove';
    batch(g,(add,box,oval)=>{
      add(loft([[-.303,.081,.081],[-.201,.073,.074]],.7),0x181f2c);
      add(loft([[-.237,.078,.079],[-.222,.077,.078]],.7),0xf9e9d3);
      oval(0xca263b,0,-.355,0,.099,.11,.098);
      oval(0x982035,-limb.side*.074,-.328,-.036,.041,.069,.048);
    });
    limb.glove=g;
  }
  limb.glove.visible=true;
}

// Impact time, hand, contact height adjustment and lateral hook.
const combo=[[.48,-1,.035,0],[.84,1,.012,0],[1.32,-1,-.09,1],
  [1.77,1,.03,0],[2.47,-1,.015,0],[2.86,1,-.14,1]];
const round=3.55;

export function workout(station,avatar,pos,st,sound){
  const {id,point,yaw,equipment,grip}=station;
  const bench=id==='bench',chest=id==='chest',boxing=id==='boxing';
  const seated=bench||chest;
  const routine=bodyweight[id];
  const setup=bench?1.25:routine?0:.44,period=routine?.period??(bench?2.04:1.72);
  const rest=equipment?.position.clone(),startYaw=st.camYaw,startPitch=st.camPitch;
  const out=new T.Vector3(Math.sin(yaw),0,Math.cos(yaw));
  pos.copy(point);
  st.yaw=yaw+(seated?pi:0);
  st.camYaw=yaw+(routine?routine.view*(station.viewSide??1):bench?-1.02:chest?-.91:1.3);
  st.camPitch=routine?(routine.pitch??-.23):bench?-.34:-.17;
  const focus=point.clone().addScaledVector(out,routine?.z??(bench?-.12:chest?.18:boxing?-.39:-.26));
  focus.y+=routine?.y??(bench?.35:chest?.4:1.03);
  let time=0,count=0,phase=0,slipIn=0;
  const bars=id==='monkeyBars';
  const effort=boxing||bars?null:{
    name:exerciseNames[id],taps:0,goal:(id==='sitUps'||id==='pushUps')?3:4,
    get reps(){return count}
  };
  // A press from the rack, dip, push-up or sit-up starts by lowering.
  // Rows, ring pull-ups and the two machines start with the effort itself.
  const liftFirst=chest||id==='shoulder'||id==='rows'||id==='rings';
  const peak=liftFirst?.5:1;

  function tap(){
    if(!effort||effort.taps===effort.goal)return;
    effort.taps++;
    slipIn=Math.max(.36,.78-.04*count);
  }

  function advanceRep(dt){
    // Pausing between taps lets an unfinished lift slip. Once the meter
    // fills, finish the stroke even if the last tap came during setup.
    if(effort.taps>0&&effort.taps<effort.goal){
      slipIn-=dt;
      while(effort.taps&&slipIn<=0){
        effort.taps--;
        slipIn+=.28;
      }
    }
    // Limit the speed even if several key presses arrive in a single frame.
    const step=dt/(period*.62);
    if(liftFirst&&phase>=.5){
      // Return under control. Taps here already feed the next rep.
      phase+=step;
      if(phase>=1)phase=0;
      return;
    }
    if(!phase&&!effort.taps)return;
    const target=peak-.5+.5*effort.taps/effort.goal;
    phase+=clamp(target-phase,-step,step);
    if(phase===peak){
      count++;
      effort.taps=0;
      effort.goal=Math.min(12,effort.goal+1);
      if(!liftFirst)phase=0;
    }
  }

  function press({hips,torso,head,limbs,height}){
    const stroke=ease(phase,0,.46)-ease(phase,.51,.96);
    if(bench){
      const recline=ease(time,0,.62),lift=ease(time,.83,1.04),unrack=ease(time,.93,setup);
      hips.position.y=mix(.1,.137,recline)/height;
      // Slide under the racked bar only once the head has cleared it.
      hips.position.z=-.16*Math.sin(recline*pi);
      torso.rotation.set(1.56*recline,0,0);
      head.rotation.set(-.13*recline,0,0);
      // Clear the hooks first, then lower towards the sternum on a slight arc.
      equipment.position.copy(rest).addScaledVector(out,(.255+.088*stroke)*unrack);
      equipment.position.y=mix(rest.y,point.y+.137+height*.552,lift)-.34*height*stroke;
    }else if(chest){
      hips.position.y=.103/height;
      torso.rotation.set(-.04-.134*stroke,0,0);
      head.rotation.set(-torso.rotation.x*.8,0,0);
      equipment.rotation.x=.246*stroke;
    }else{
      hips.position.y=.872+.069*stroke;
      torso.rotation.set(-.18+.043*stroke,0,0);
      head.rotation.set(.17+.14*stroke,0,0);
      equipment.rotation.x=-(.83+1.05*(height-1))*stroke;
    }
    for(const limb of limbs){
      const s=limb.side;
      if(seated){
        limb.thigh.position.x=s*(bench?.135:.129);
        const drop=bench?.4865-.023:.678-.228;
        plant(limb,hips.position.y+drop/height-.092,bench?.552+hips.position.z:.462);
      }else{
        limb.thigh.position.x=s*.15;
        plant(limb,hips.position.y-.092,s*.087);
      }
      const hand=grip.clone();
      hand.x*=seated?-s:s;
      torso.worldToLocal(equipment.localToWorld(hand));
      const take=ease(time,bench?.36:0,bench?.83:setup);
      hand.lerp(new T.Vector3(limb.arm.position.x,.13,-.3),1-take);
      reach(limb,hand,new T.Vector3(s*(bench?.96:.52),bench?-.6:-1,.15));
    }
  }

  function box({hips,torso,head,limbs,height}){
    const t=time%round;
    count=Math.floor(time/round)*combo.length;
    let pitch=0,sway=0,twist=0,drive=0,step=0;
    // Sum damped impulses around the fixed hanger. Include the previous
    // round's tail so the bag keeps its momentum through the recovery.
    for(const [hit,side,,hook] of combo){
      if(t>=hit)count++;
      const age=t-hit;
      for(const elapsed of [age,age+round])if(elapsed>=0&&elapsed<=time){
        const swing=Math.exp(-1.92*elapsed)*Math.sin(4.65*elapsed);
        pitch+=(hook?.098:.16)*swing;
        sway-=side*(hook?.115:.025)*swing;
      }
      const push=ease(age,-.21,0)-ease(age,0,.23);
      twist+=side*push*(hook?.53:.32);
      drive+=push;
      step+=push*(hook?.112:.022);
    }
    equipment.rotation.set(pitch,yaw,sway,'YXZ');
    const bob=Math.sin(t*6*pi/round);
    // Follow the swinging target with a weight shift, keeping both soles fixed.
    const lean=step+1.15*pitch*drive;
    hips.position.set(0,.853+.014*bob+.017*drive-.21*lean,-lean);
    torso.rotation.set(-.094-.036*drive,twist,.04*bob);
    head.rotation.set(.04,-twist*.84,-.03*bob);
    for(const limb of limbs){
      glove(limb);
      const s=limb.side;
      limb.thigh.position.x=s*.147;
      plant(limb,hips.position.y-.092,-s*.223+hips.position.z);
      const hand=new T.Vector3(s*.153,.568,-.242);
      let flare=0;
      for(const [hit,side,level,hook] of combo){
        const age=t-hit;
        if(side!==s||age<-.19||age>.215)continue;
        const amount=ease(age,-.19,0)-ease(age,0,.215);
        const target=grip.clone();
        target.x=s*(hook?.14:.054);
        target.y+=level+1.16*(height-1);
        target.z+=hook?.084:.116;
        torso.worldToLocal(equipment.localToWorld(target));
        hand.lerp(target,amount);
        flare=hook*amount;
        hand.x+=s*.17*hook*Math.sin(amount*pi);
      }
      reach(limb,hand,new T.Vector3(s*(.42+flare),-1+flare*.68,.05));
    }
  }

  function pose(body){
    body.pack.visible=false;
    if(routine)routine.pose(body,phase,reach);
    else if(boxing)box(body);
    else press(body);
  }
  return {
    kind:'workout',focus,effort,tap,
    get label(){
      const unit=boxing?'hit':bars?'crossing':'rep';
      return 'Stop · '+count+' '+unit+(count===1?'':'s');
    },
    update(dt){
      const prev=time,last=count,before=phase;
      time+=dt;
      if(bars){
        phase=(time/period)%1;
        count=Math.floor(2*time/period);
      }else if(effort&&time>setup)advanceRep(Math.min(dt,time-setup));
      avatar.rig.position.copy(point);
      avatar.rig.rotation.set(0,st.yaw,0);
      avatar.pose(dt,0,0,false,0,pose);
      if(boxing&&count>last){
        const [,side,,hook]=combo[(count-1)%combo.length];
        sound?.hit('sports','punch',hook?.54:.41,hook?.84:1+.04*side,side*.13);
      }else if(bars){
        if(Math.floor(time*14/period+.08)!==Math.floor(prev*14/period+.08))
          sound?.hit('sports','grip',.24,1+.08*Math.sin(time*5));
      }else if(effort){
        const midpoint=before<.5&&phase>=.5,returned=before>=.5&&phase===0;
        if(routine){
          if(midpoint||returned)sound?.hit('sports',id==='rings'?'strap':'cloth',.155,1+.09*Math.cos(time*3));
          return;
        }
        if(bench&&prev<.92&&time>=.92)sound?.hit('sports','plates',.28);
        if(returned)sound?.hit('sports','plates',bench?.23:.28,bench?1.15:.88);
        if(midpoint)sound?.hit('sports','strap',.16,bench?.88:1.2);
      }
    },
    stop(){
      if(equipment){
        equipment.position.copy(rest);
        equipment.rotation.set(0,yaw,0,'YXZ');
      }
      st.camYaw=startYaw;
      st.camPitch=startPitch;
      avatar.pose(0,0,0,false);
    }
  };
}
