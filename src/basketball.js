import * as T from 'three';
import {baskets,freeThrowLine,rim,sportsFront} from './landmarks/sports-plan.js';
import {basketballKit,radius} from './basketball-effects.js';

const {lerp:mix,smoothstep:ease,clamp}=T.MathUtils;
const gravity=9.81;
const courts=baskets.map(b=>{
  const [x,z]=sportsFront.xy(b.x,b.z),yaw=sportsFront.angle+b.angle;
  const c=Math.cos(yaw),s=Math.sin(yaw);
  return {...b,kind:'basketball',x,z,yaw,
    across:p=>c*(p.x-x)-s*(p.z-z),down:p=>s*(p.x-x)+c*(p.z-z)};
});

export function courtAt(p,datum=0){
  if(Math.abs(p.y-datum)>.2)return;
  return courts.find(b=>Math.abs(b.across(p))<=b.width/2 && b.down(p)>=0 && b.down(p)<=b.length);
}

const shots=[
  {name:'Dunk',rate:.82},
  {name:'Layup',rate:.72},
  {name:'Free throw',rate:.68},
  {name:'Jump shot',rate:.56}
];

function turn(a,b,t){
  return a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*t;
}

// A new attempt borrows the same meshes. Roll only on a press, never per frame.
export function basketball(avatar,pos,st,heightAt,roll=()=>Math.random(),shift=()=>0){
  let kit,previous;
  return function shoot(court){
    const options=shots.filter(s=>s!==previous);
    const shot=options[Math.floor(roll()*options.length)];
    previous=shot;
    const scored=roll()<shot.rate;
    const side=roll()<.5?-1:1;
    kit??=basketballKit();
    const {root,ball,burst}=kit;
    // The surveyed court slopes a little. Anchor the target at the ring,
    // while the feet and the dribble follow the ground beneath the player.
    const datum=shift(court.x+Math.sin(court.yaw)*rim.depth,court.z+Math.cos(court.yaw)*rim.depth);
    root.position.set(court.x,datum,court.z);
    root.rotation.y=court.yaw;
    avatar.rig.parent.add(root);
    ball.visible=true;
    burst.visible=false;

    const dunk=shot.name==='Dunk',layup=shot.name==='Layup',free=shot.name==='Free throw';
    const drive=dunk||layup;
    const startX=court.across(pos),startZ=court.down(pos);
    const x=dunk?-.22:layup?.86:free?0:clamp(startX,-2.55,2.55);
    const z=dunk?3.26:layup?3.92:free?freeThrowLine+.18:clamp(startZ,4.4,court.length-.4);
    const distance=Math.hypot(x-startX,z-startZ);
    const run=distance>.08?.16+distance/5.45:0;
    const yaw=st.yaw-court.yaw,runYaw=Math.atan2(startX-x,startZ-z);
    const aim=dunk?0:Math.atan2(x,z-rim.depth);
    let floor=pos.y;
    // Taller avatars need less elevation to reach the same basket.
    const finish=root.localToWorld(new T.Vector3(x,0,1.95));
    const jump=dunk ? datum+rim.height+.25-heightAt(finish.x,finish.z)-(avatar.eyeHeight+.42)
      : layup ? .59 : free ? 0 : .41;
    const up=Math.sqrt(2*jump/gravity);
    const set=run+(free?.55:.34),release=set+(free?.19:up*(dunk?1:.82)),land=set+2*up;
    const take=new T.Vector3(),hand=new T.Vector3(),target=new T.Vector3(0,rim.height,rim.depth);
    if(!scored)target.add(new T.Vector3(side*rim.radius*.8,radius,rim.radius*.6));
    const flight=dunk?.135:layup?.68:1.02+.053*(z-4.4);
    const hit=release+flight;
    const pop=hit+(scored?(dunk?.19:.128):.39);
    const end=pop+1.05;
    const bounce=new T.Vector3(side*2.85,1.66,2.7);
    const origin=target.clone();
    if(scored)origin.y-=.55;
    else origin.addScaledVector(bounce,pop-hit).y-=.5*gravity*(pop-hit)**2;
    let time=0,localYaw=yaw;

    function gesture({hips,torso,head,limbs}){
      const plant=ease(time,run-.13,run+.13);
      const grip=ease(time,run-.12,run+.14);
      const lift=ease(time,set-.21,release-.1);
      const reach=ease(time,release-(dunk?.29:.21),release);
      const relax=ease(time,release+.13,Math.max(land+.16,release+.58));
      const air=up?clamp((time-set)/(2*up),0,1):0;
      const tuck=Math.sin(Math.PI*air);
      const load=ease(time,run-.04,set-.16)*(1-ease(time,set-.16,set+.04));
      const landing=up?Math.sin(Math.PI*clamp((time-land+.04)/.31,0,1)):0;
      const bend=.15+(free?.39:.58)*load+.44*landing;
      hips.position.y=mix(hips.position.y,.95-.87*(1-Math.cos(bend)),plant);
      torso.rotation.x=mix(torso.rotation.x,-.03-.23*load-.15*landing+.05*tuck,plant);
      head.rotation.x=-torso.rotation.x+.24*plant;
      const cycle=(time*1.95)%1,dribble=(2*Math.min(cycle,1-cycle))**2;
      for(const {side:s,arm,forearm,thigh,calf,shoe} of limbs){
        const right=s>0;
        const knee=drive?(right?1.37:.18):.46;
        thigh.rotation.x=mix(thigh.rotation.x,mix(bend,knee,tuck),plant);
        calf.rotation.x=mix(calf.rotation.x,mix(-2*bend,drive&&right?-1.48:-.97,tuck),plant);
        shoe.rotation.x=mix(shoe.rotation.x,(drive&&right?.02:-.32)*tuck,plant);

        // Gather between the palms, raise to the brow, extend, then follow through.
        const extension=drive&&right?2.63:right?2.19:1.94;
        let a=mix(mix(.31,1.16,lift),extension,reach);
        let elbow=mix(1.68,.28,reach);
        const offset=clamp((.142-Math.abs(arm.position.x))/(.30+.333*Math.cos(elbow)),-.8,.2);
        let spread=s*Math.asin(offset);
        if(drive){
          const split=ease(time,set-.06,release-.04);
          spread=mix(spread,right?0:-.64,split);
          if(!right){
            a=mix(a,-.56,split);
            elbow=mix(elbow,.48,split);
          }
        }
        if(dunk&&right)spread+=.62*ease(time,release,release+.14);
        const weight=right?grip:grip*(1-relax);
        arm.rotation.set(mix(right?.34:arm.rotation.x,a,weight),0,
          mix(right?.24:arm.rotation.z,spread,weight));
        forearm.rotation.x=mix(right?1.02-.77*dribble:forearm.rotation.x,elbow,weight);
        if(right){
          if(relax){
            arm.rotation.x=mix(arm.rotation.x,-.12,relax);
            arm.rotation.z=mix(arm.rotation.z,.11,relax);
            forearm.rotation.x=mix(forearm.rotation.x,.23,relax);
          }
          // The actual hand transform includes the selected build and height.
          root.worldToLocal(forearm.localToWorld(hand.set(0,-.333,0)));
        }
      }
      const oneHand=drive?ease(time,set-.06,release-.04):0;
      const across=.142*grip*(1-oneHand),forward=.09*oneHand+.045;
      hand.x-=across*Math.cos(localYaw)+forward*Math.sin(localYaw);
      hand.z+=across*Math.sin(localYaw)-forward*Math.cos(localYaw);
      hand.y=mix(mix(hand.y-.137,floor-datum+radius,dribble),hand.y+.116*oneHand+.04*reach,grip);
    }

    function animate(t,dt){
      time=t;
      const travel=run?ease(t,0,run):1;
      const air=up?clamp((t-set)/(2*up),0,1):0;
      const glide=1-(1-air)**2;
      const u=mix(startX,x,travel)-(layup?.59*glide:0);
      // Clear the front lip on the way up and land outside the net.
      const d=mix(startZ,z,travel)-(dunk?1.36*ease(air,.12,.55):layup?1.49*glide:0);
      const moved=Math.hypot(u-court.across(pos),d-court.down(pos));
      root.localToWorld(pos.set(u,0,d));
      const lift=4*jump*air*(1-air);
      floor=heightAt(pos.x,pos.z);
      pos.y=floor+lift;
      localYaw=turn(yaw,run>.34?runYaw:aim,ease(t,0,.22));
      localYaw=turn(localYaw,aim,ease(t,run-.19,run+.14));
      st.yaw=court.yaw+localYaw;
      st.ground=lift===0;
      st.phase=(st.phase+moved/3.15)%1;
      avatar.rig.position.copy(pos);
      avatar.rig.rotation.y=st.yaw;
      avatar.pose(dt,st.phase,Math.min(1,moved/Math.max(dt*4,.001)),t<run,0,gesture);
    }

    function update(dt){
      const next=time+dt;
      // Sample the exact release even when a slow frame straddles it.
      if(time<release && next>=release){
        animate(release,release-time);
        take.copy(hand);
      }
      animate(next,next-time);
      const arc=time-release,after=time-hit;
      ball.rotation.set(arc*10,.4+localYaw,.3);
      if(time<release)ball.position.copy(hand);
      else if(time<hit){
        ball.position.lerpVectors(take,target,arc/flight);
        ball.position.y+=.5*gravity*arc*(flight-arc);
      }else if(time<pop){
        if(scored)ball.position.lerpVectors(target,origin,after/(pop-hit));
        else{
          ball.position.copy(target).addScaledVector(bounce,after);
          ball.position.y-=.5*gravity*after*after;
        }
      }else kit.pop(origin,scored,time-pop);

      return time>=end;
    }
    return {
      kind:'basketball',update,
      get pivot(){return mix(floor,pos.y,.32)},
      stop(){
        root.removeFromParent();
        pos.y=heightAt(pos.x,pos.z);
        st.ground=true;
      }
    };
  };
}
