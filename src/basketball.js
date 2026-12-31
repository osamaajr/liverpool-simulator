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
  {name:'Dunk',rate:.82,dunk:true},
  {name:'Layup',rate:.72},
  {name:'Free throw',rate:.68},
  {name:'Jump shot',rate:.56},
  {name:'Two-hand dunk',rate:.85,dunk:true},
  {name:'360 dunk',rate:.68,dunk:true},
  {name:'Windmill dunk',rate:.74,dunk:true},
  {name:'Floater',rate:.64}
];

function turn(a,b,t){
  return a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*t;
}

// Draw without replacement so all eight moves come up before a repeat.
export function basketball(avatar,pos,st,heightAt,roll=()=>Math.random(),shift=()=>0,sound){
  let kit,previous,remaining=[];
  return function shoot(court){
    if(!remaining.length)remaining=shots.slice();
    const options=remaining.filter(s=>s!==previous);
    const shot=options[Math.floor(roll()*options.length)];
    remaining.splice(remaining.indexOf(shot),1);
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

    const {dunk}=shot;
    const both=shot.name==='Two-hand dunk',spin=shot.name==='360 dunk',windmill=shot.name==='Windmill dunk';
    const layup=shot.name==='Layup',free=shot.name==='Free throw',floater=shot.name==='Floater';
    const drive=dunk||layup||floater;
    const startX=court.across(pos),startZ=court.down(pos);
    const x=both?0:dunk?-.22:layup?.86:floater?-1.15:free?0:clamp(startX,-2.55,2.55);
    const z=dunk?3.26:layup?3.92:floater?4.7:free?freeThrowLine+.18:clamp(startZ,4.4,court.length-.4);
    const distance=Math.hypot(x-startX,z-startZ);
    const run=distance>.08?.16+distance/5.45:0;
    const yaw=st.yaw-court.yaw,runYaw=Math.atan2(startX-x,startZ-z);
    const aim=dunk?0:Math.atan2(x,z-rim.depth);
    let floor=pos.y;
    // Taller avatars need less elevation to reach the same basket.
    const finish=root.localToWorld(new T.Vector3(x,0,1.95));
    const jump=dunk ? datum+rim.height+(both?.40:.30)-heightAt(finish.x,finish.z)-(avatar.eyeHeight+.42)
      : layup ? .59 : floater ? .48 : free ? 0 : .41;
    const up=Math.sqrt(2*jump/gravity);
    const set=run+(free?.55:.34),release=set+(free?.19:up*(dunk?1:.82)),land=free?release:set+2*up;
    const take=new T.Vector3(),hand=new T.Vector3(),target=new T.Vector3(0,rim.height,rim.depth);
    if(!scored)target.add(new T.Vector3(side*rim.radius*.8,radius,rim.radius*.6));
    const flight=dunk?.135:layup?.68:floater?1.06:1.02+.053*(z-4.4);
    const hit=release+flight;
    const basket=root.localToWorld(target.clone());
    const pop=hit+(scored?(dunk?.19:.128):.39);
    const end=pop+1.05;
    const bounce=new T.Vector3(side*2.85,1.66,2.7);
    const origin=target.clone();
    if(scored)origin.y-=.55;
    else origin.addScaledVector(bounce,pop-hit).y-=.5*gravity*(pop-hit)**2;
    let time=0,localYaw=yaw,body;

    function gesture(joints){
      body=joints;
      const {hips,torso,head,limbs}=joints;
      // Fade the follow-through onto the real walk cycle, even if the player
      // starts running while the ball is still on its way to the hoop.
      const plant=ease(time,run-.13,run+.13)*(1-ease(time,land,land+.2));
      const grip=ease(time,run-.12,run+.14);
      const lift=ease(time,set-.21,release-.1);
      const reach=ease(time,release-(dunk?.29:.21),release);
      const relax=ease(time,release+.08,release+.46);
      const split=drive&&!both?ease(time,windmill?set-.23:set-.06,windmill?set-.05:release-.04):0;
      const air=up?clamp((time-set)/(2*up),0,1):0;
      const tuck=Math.sin(Math.PI*air);
      const load=ease(time,run-.04,set-.16)*(1-ease(time,set-.16,set+.04));
      const landing=up?Math.sin(Math.PI*clamp((time-land+.04)/.31,0,1)):0;
      const bend=.15+(free?.39:.58)*load+.44*landing;
      hips.position.y=mix(hips.position.y,.95-.87*(1-Math.cos(bend)),plant);
      torso.rotation.x=mix(torso.rotation.x,-.03-.23*load-.15*landing+.05*tuck,plant);
      head.rotation.x=mix(head.rotation.x,-torso.rotation.x+.24,plant);
      const cycle=(time*1.95)%1,dribble=(2*Math.min(cycle,1-cycle))**2;
      for(const {side:s,arm,forearm,thigh,calf,shoe} of limbs){
        const right=s>0;
        const lead=drive&&!both&&right;
        const knee=both?.52:spin?.81:drive?(right?1.37:.18):.46;
        thigh.rotation.x=mix(thigh.rotation.x,mix(bend,knee,tuck),plant);
        calf.rotation.x=mix(calf.rotation.x,mix(-2*bend,spin||lead?-1.48:-.97,tuck),plant);
        shoe.rotation.x=mix(shoe.rotation.x,(lead?.02:-.32)*tuck,plant);

        // Gather between the palms, raise to the brow, extend, then follow through.
        const extension=both?2.58:lead?(floater?2.42:2.63):right?2.19:1.94;
        let a=mix(mix(.31,1.16,lift),extension,reach);
        let elbow=mix(1.68,.28,reach);
        const offset=clamp((.142-Math.abs(arm.position.x))/(.30+.333*Math.cos(elbow)),-.8,.2);
        let spread=s*Math.asin(offset);
        if(split){
          spread=mix(spread,right?0:-.64,split);
          if(!right){
            a=mix(a,-.56,split);
            elbow=mix(elbow,.48,split);
          }else if(windmill){
            // Sweep the straight arm past the right hip and up to the rim.
            const swing=ease(time,set-.08,release-.025);
            a=mix(a,mix(-.98,extension,swing),split);
            elbow=mix(elbow,.22,split);
            spread+=.86*split*(1-swing);
          }
        }
        if(dunk&&(right||both))spread+=s*.62*ease(time,release,release+.14);
        if(right&&time<release){
          arm.rotation.set(.34,0,.24);
          forearm.rotation.x=1.02-.77*dribble;
        }
        const weight=grip*(1-relax);
        arm.rotation.set(mix(arm.rotation.x,a,weight),0,mix(arm.rotation.z,spread,weight));
        forearm.rotation.x=mix(forearm.rotation.x,elbow,weight);
        if(right&&time<=release){
          // The actual hand transform includes the selected build and height.
          root.worldToLocal(forearm.localToWorld(hand.set(0,-.333,0)));
        }
      }
      if(time>release)return;
      const across=.142*grip*(1-split),forward=.075*split+.045;
      hand.x-=across*Math.cos(localYaw)+forward*Math.sin(localYaw);
      hand.z+=across*Math.sin(localYaw)-forward*Math.cos(localYaw);
      hand.y=mix(mix(hand.y-.137,floor-datum+radius,dribble),hand.y+.08*split+.04*reach,grip);
    }

    function animate(t,dt){
      time=t;
      const travel=run?ease(t,0,run):1;
      const air=up?clamp((t-set)/(2*up),0,1):0;
      const glide=1-(1-air)**2;
      const u=mix(startX,x,travel)+(layup?-.59:floater?.34:0)*glide;
      // Clear the front lip on the way up and land outside the net.
      const d=mix(startZ,z,travel)-(dunk?(both?1.47:1.36)*ease(air,.12,.55):layup?1.49*glide:floater?.92*glide:0);
      const moved=Math.hypot(u-court.across(pos),d-court.down(pos));
      root.localToWorld(pos.set(u,0,d));
      const lift=4*jump*air*(1-air);
      floor=heightAt(pos.x,pos.z);
      pos.y=floor+lift;
      localYaw=turn(yaw,run>.34?runYaw:aim,ease(t,0,.22));
      localYaw=turn(localYaw,aim,ease(t,run-.19,run+.14));
      if(spin){
        // Wind up on the plant, then turn the body and the held ball together.
        const rotate=ease(t,set-.09,release-.025);
        localYaw+=side*(2*Math.PI*rotate-.42*ease(t,run,set-.09)*(1-rotate));
      }
      st.yaw=court.yaw+localYaw;
      st.ground=lift===0;
      st.phase=(st.phase+moved/3.15)%1;
      avatar.rig.position.copy(pos);
      avatar.rig.rotation.y=st.yaw;
      avatar.pose(dt,st.phase,Math.min(1,moved/Math.max(dt*4,.001)),t<run,0,gesture);
    }

    function update(dt){
      const next=time+dt;
      // A dribble touches the floor at the midpoint of the arm cycle.
      // Crossing times keeps each contact audible once even on slow frames.
      if(time<run&&Math.floor(time*1.95+.5)<Math.floor(Math.min(next,run)*1.95+.5))
        sound?.hit('sports','dribble',.46,1+.05*Math.sin(next*7),.13);
      if(time<set&&next>=set&&!free)sound?.hit('sports','squeak',.13,drive?1:1.14);
      if(time<release&&next>=release)sound?.hit('sports','throw',.23,dunk?.84:1);
      if(time<hit&&next>=hit){
        if(!scored||dunk)sound?.at('sports','rim',basket,dunk?.48:.37,dunk?.86:1);
        if(scored)sound?.at('sports','swish',basket,.49,dunk?1.1:1);
      }
      // Stop driving the avatar at the exact release, including on slow frames.
      // The player integrates the rest of this frame and the landing.
      if(time<release){
        const t=Math.min(next,release);
        animate(t,t-time);
        if(t===release){
          take.copy(hand);
          st.vy=free?0:gravity*(set+up-release);
        }
      }
      time=next;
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
      get sinceRelease(){return time-release},
      get shot(){
        const point=(burst.visible?burst:ball).getWorldPosition(new T.Vector3());
        return {point,spin:ball.rotation.x,yaw:root.rotation.y+ball.rotation.y,
          burst:time-pop,scored,body:this.followThrough&&body};
      },
      gravity,
      get airborne(){return time<land},
      get followThrough(){return time<Math.max(land+.2,release+.46)?gesture:null},
      get pivot(){return mix(floor,pos.y,.32)},
      stop(){
        root.removeFromParent();
        if(time<release){
          pos.y=heightAt(pos.x,pos.z);
          st.ground=true;
          st.vy=0;
        }
      }
    };
  };
}
