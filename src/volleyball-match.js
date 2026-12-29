import {beach,court,fromBeach,sandHeight} from './landmarks/beach-plan.js';

export const radius=.106;
const {side,end}=court,gravity=9.81;
const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
const team=i=>i<2?0:1;
const centre=beach.xy(court.x,court.z);
const pitch={kind:'volleyball',yaw:beach.angle,x:centre[0],z:centre[1]};

export function volleyballAt(pos,datum=0){
  if(Math.abs(pos.x-pitch.x)>14||Math.abs(pos.z-pitch.z)>14)return;
  const [u,v]=fromBeach(pos.x,pos.z);
  if(Math.abs(u-court.x)<=court.width/2&&Math.abs(v-court.z)<=court.length/2&&
    Math.abs(pos.y-datum-sandHeight(u,v))<.55)return pitch;
}

// Coordinates are metres from the playing net. The local team defends +z.
// Keep the same pair on each side and rotate servers on a change of service.
export function volleyballMatch(random=Math.random,sound=()=>{}){
  const players=Array.from({length:4},(_,i)=>({
    side:i<2?1:-1,lane:i%2?1:-1,x:0,z:0,vx:0,vz:0,stroke:null
  }));
  const ball={x:0,y:0,z:0,vx:0,vy:0,vz:0};
  const state={time:0,goal:7,aimX:-2.35,aimZ:-6.75};
  let servers,flight,quality;
  const at=(x,y,z)=>Object.assign(ball,{x,y,z,vx:0,vy:0,vz:0});

  function prepare(){
    Object.assign(state,{phase:'ready',elapsed:0,action:'serve',receiver:state.server,
      contacts:0,mark:null,queued:null,canHit:false,feedback:'',remaining:0});
    for(const [i,p] of players.entries()){
      p.x=p.lane*1.85;
      p.z=p.side*(i===state.server?end+.46:4.6);
      p.vx=p.vz=0;p.stroke=null;
    }
    const p=players[state.server];
    at(p.x-.22*p.side,1.15,p.z-.45*p.side);
    quality=1;
    flight=null;
  }
  function reset(){
    servers=[0,3];
    Object.assign(state,{score:[0,0],server:0,winner:null,reason:'',started:false});
    prepare();
  }
  reset();

  function aim(dx,dz){
    if(state.phase==='over')return;
    state.aimX=clamp(state.aimX+dx,-side+.05,side-.05);
    state.aimZ=clamp(state.aimZ+dz,-end+.05,-1);
  }
  function point(winner,reason){
    state.score[winner]++;
    Object.assign(state,{phase:'point',winner,reason,elapsed:0,mark:null,canHit:false,queued:null});
    sound(reason==='Net'?'mesh':'sand',ball);
    for(const p of players)p.vx=p.vz=0;
    ball.vx=ball.vz=ball.vy=0;
    flight=null;
  }
  function next(){
    const {winner,score,server,goal}=state;
    if(score[winner]>=goal&&score[winner]-score[1-winner]>=2){
      state.phase='over';
      state.elapsed=0;
      return;
    }
    if(team(server)!==winner)servers[winner]^=1;
    state.server=servers[winner];
    prepare();
  }
  function toss(shot){
    Object.assign(state,{started:true,phase:'toss',elapsed:0,queued:shot});
    const p=players[state.server];
    ball.vx=p.side*.88;ball.vy=5.15;ball.vz=0;
  }
  function hit(shot='normal'){
    if(state.phase==='over'){
      if(state.elapsed>.35)reset();
      return;
    }
    if(state.phase==='ready'&&state.server===0)return toss(shot);
    if(state.phase!=='live'||state.receiver!==0||state.queued)return;
    if(!state.canHit){
      if(state.remaining>.46){
        state.feedback='Too early';
        state.feedbackUntil=state.time+.22;
      }
      return;
    }
    state.queued=shot;
    state.timing=Math.abs(state.remaining-.14);
  }

  // Solve the descending intersection with the receiving player's hands.
  // A miss continues on that exact path to the sand.
  function descend(height){
    return (ball.vy+Math.sqrt(Math.max(0,ball.vy**2+2*gravity*(ball.y-height))))/gravity;
  }
  function closestReceiver(side,x,z){
    const a=side===1?0:2;
    const cost=p=>Math.hypot(p.x-x,p.z-z)+(x*p.lane<0?.38:0);
    return cost(players[a])<=cost(players[a+1])?a:a+1;
  }
  function send(from,action,x,y,z,duration,receiver){
    const p=players[from],over=action==='dig';
    ball.vx=(x-ball.x)/duration;
    ball.vy=(y-ball.y)/duration+gravity*duration/2;
    ball.vz=(z-ball.z)/duration;
    const contact=over?descend(.96):duration;
    const bx=ball.x+ball.vx*contact,bz=ball.z+ball.vz*contact;
    const sign=over?-p.side:p.side;
    const mark={x:bx,z:bz+sign*(action==='dig'?.59:action==='set'?.29:.36)};
    if(over)receiver=closestReceiver(sign,mark.x,mark.z);
    flight={from,contact,over,missed:false,
      reaction:over?.14+random()*.16:.05};
    // One defender shades the net, the other covers deep. Read the hitter
    // before contact so a change of direction can beat the defence.
    if(action==='attack'){
      const lane=random()<.66?players[receiver].lane:-players[receiver].lane;
      for(const d of players)if(d.side!==sign){
        d.guardX=d.lane*(1.18+random()*1.33);
        d.guardZ=d.side*(d.lane===lane?1.37+random()*1.38:4.48+random()*1.94);
      }
    }
    Object.assign(state,{phase:'live',action,receiver,mark,elapsed:0,queued:null,
      canHit:false,feedback:'',remaining:contact,contacts:state.contacts+1});
  }
  // Look for space between the defenders and behind a player who has
  // come forward. The rival also varies the depth of its attacks.
  function cpuTarget(p,shot){
    const defence=players.slice(p.side===1?2:0,p.side===1?4:2);
    let best=-Infinity,target;
    for(let i=0;i<4;i++){
      const x=(random()*2-1)*3.72;
      const depth=shot==='tip'?1.25+random()*2.5:4.1+random()*3.58;
      const z=-p.side*depth;
      const gap=Math.min(...defence.map(d=>Math.hypot(d.x-x,d.z-z)));
      const value=gap+random()*1.8;
      if(value>best){best=value;target={x,z}}
    }
    return target;
  }
  function attack(i,shot,serve){
    const p=players[i],hard=shot==='spike',tip=shot==='tip';
    const target=i===0?{x:state.aimX,z:tip?Math.max(-2.75,state.aimZ):state.aimZ}:cpuTarget(p,shot);
    const scatter=(hard?.31:.12)+(1-quality)*(hard?1.65:.76);
    const x=target.x+(2*random()-1)*scatter;
    const z=-p.side*Math.max(.55,Math.abs(target.z)+(2*random()-1)*scatter);
    // A high enough arc to get over the actual bowed tape. A rushed
    // power shot can clip it. Line calls depend on the final landing.
    const fraction=ball.z/(ball.z-z);
    const baseline=ball.y+(radius-ball.y)*fraction;
    const clearance=hard?2.64:tip?3.18:2.92;
    const minTime=Math.sqrt(Math.max(0,2*(clearance-baseline)/(gravity*fraction*(1-fraction))));
    const pace=serve?1.36:tip?1.12:hard?.72:.97;
    const duration=Math.max(minTime,pace)+(hard?-.44:.23)*(1-quality);
    send(i,'dig',x,radius,z,duration);
  }
  function strike(){
    const {receiver:i,action,queued,timing}=state,p=players[i],serve=action==='serve';
    const reach=Math.hypot(ball.x-p.x,ball.z-p.z);
    let shot=queued??'normal';
    if(i!==0&&action==='attack'){
      const r=random();
      shot=r<.19?'tip':r<.82?'spike':'normal';
    }
    if(serve)quality=1;
    else{
      const accuracy=i===0?clamp(1-1.38*timing,.55,1):.82+.18*random();
      const balance=clamp(1-Math.max(0,reach-.73)*.67,.48,1);
      quality=.22*quality+.78*accuracy*balance;
    }
    const type=serve?'serve':action==='attack'?shot==='tip'?'tip':'spike':action;
    p.stroke={type,t:0,x:ball.x,y:ball.y,z:ball.z};
    sound(type,ball);
    if(serve||action==='attack')attack(i,shot,serve);
    else{
      // The passer approaches the net while their teammate sets back.
      const mate=i^1,pass=action==='dig';
      const x=players[mate].lane*(pass?1.12:2.02)+(random()-.5)*(1.1-quality);
      const z=p.side*(pass?2.25:1.21);
      send(i,pass?'set':'attack',x,pass?1.93:2.72,z,(pass?1.19:1.09)-.25*(1-quality),mate);
    }
  }
  function move(dt,keys){
    const {mark,receiver,action,elapsed}=state;
    for(const [i,p] of players.entries()){
      const taking=i===receiver,partner=i===(receiver^1);
      let x=p.lane*1.88,z=p.side*4.58;
      let speed=i===0?5.1:i===1?5.28:4.76;
      if(taking){
        if(elapsed>=flight.reaction){x=mark.x;z=mark.z}
        else{x=p.x;z=p.z}
      }else if(action==='attack'&&!partner){
        x=p.guardX;z=p.guardZ;
      }else if(partner){
        x=p.lane*(action==='dig'?1.42:2);
        z=p.side*(action==='set'?1.75:3.12);
      }
      let dx=x-p.x,dz=z-p.z;
      if(i===0){
        const a=Number(keys.has('KeyD'))-Number(keys.has('KeyA'));
        const b=Number(keys.has('KeyS'))-Number(keys.has('KeyW'));
        if(a||b){
          dx=a;dz=b;
          speed=keys.has('ShiftLeft')||keys.has('ShiftRight')?6.65:5.58;
        }
      }
      const dist=Math.hypot(dx,dz);
      // Finish the swing before accelerating back into coverage.
      const recovery=p.stroke?clamp((p.stroke.t-.08)/.19,0,1):1;
      const k=Math.min(speed/Math.max(.001,dist),10)*recovery;
      const t=1-Math.exp(-dt*17);
      p.vx+=t*(dx*k-p.vx);p.vz+=t*(dz*k-p.vz);
      p.x=clamp(p.x+dt*p.vx,-side-1.12,side+1.12);
      p.z=p.side*clamp(p.side*(p.z+dt*p.vz),.56,end+.55);
    }
  }
  function step(dt,keys){
    state.elapsed+=dt;
    for(const p of players)if(p.stroke){
      p.stroke.t+=dt;
      if(p.stroke.t>.46)p.stroke=null;
    }
    if(state.phase==='over')return;
    if(state.phase==='point'){
      if(ball.y>radius){
        ball.vy-=gravity*dt;
        ball.y=Math.max(radius,ball.y+ball.vy*dt);
      }
      if(state.elapsed>1.33)next();
      return;
    }
    if(state.phase==='ready'){
      if(state.server&&state.elapsed>1.17)toss('normal');
      return;
    }
    if(flight)move(dt,keys);
    const last=ball.z;
    ball.x+=ball.vx*dt;ball.z+=ball.vz*dt;
    ball.y+=(ball.vy-gravity*dt/2)*dt;
    ball.vy-=gravity*dt;
    if(state.phase==='toss'){
      if(state.elapsed>=.68)strike();
      return;
    }
    const {from,contact,over}=flight;
    if(over&&last*ball.z<=0){
      const net=2.496-.085-.121*(1-(ball.x/4.25)**2);
      if(Math.abs(ball.x)>side)return point(1-team(from),'Wide of the net');
      if(ball.y-radius<net+.039)return point(1-team(from),'Net');
    }
    const left=state.remaining=contact-state.elapsed;
    state.canHit=state.receiver===0&&left<=.46&&left>=-.09&&!flight.missed;
    if(left<=0&&!flight.missed){
      const i=state.receiver,p=players[i];
      const gap=Math.hypot(p.x-state.mark.x,p.z-state.mark.z);
      const reach=state.action==='dig'?(i===0?1.02:.81):.8;
      if(gap<=reach&&(i!==0||state.queued))return strike();
      if(i!==0||left<-.09){
        state.canHit=false;
        flight.missed=true;
        state.feedback=i===0&&!state.queued?'Missed contact':'Out of reach';
        state.feedbackUntil=Infinity;
      }
    }
    if(ball.y<=radius){
      ball.y=radius;
      const outside=Math.abs(ball.x)>side||Math.abs(ball.z)>end;
      const good=over&&!outside;
      point(good?team(from):1-team(from),outside?'Out':good?(state.contacts===1?'Ace':'Ball down'):'Missed return');
    }
  }
  const idle=new Set();
  function update(dt,keys=idle){
    const dx=Number(keys.has('ArrowRight'))-Number(keys.has('ArrowLeft'));
    const dz=Number(keys.has('ArrowDown'))-Number(keys.has('ArrowUp'));
    aim(dx*dt*6.75,dz*dt*6.75);
    const n=Math.ceil(dt*120);
    for(let j=0;j<n;j++)step(dt/n,keys);
    state.time+=dt;
  }
  return {players,ball,state,update,aim,hit,
    toggleLength(){if(!state.started)state.goal=state.goal===7?21:7}
  };
}
