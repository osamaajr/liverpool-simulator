import {makeBall} from './padel-physics.js';
import {directions,inputInterval,strikes} from './online-padel-rules.js';
import {keepAlive} from './online-tennis-rules.js';

const clamp=(n,a,b)=>Math.max(a,Math.min(n,b));
const round=n=>Math.round(n*1000)/1000;
const key=(keys,code)=>keys?.has(code)?1:0;
const stroke=code=>code==='Mouse0'?'Space':code;

// Each player's camera stays behind their own end. The second team sees a
// half turn of the same simulation, including court switches and rebounds.
export function onlinePadel({side},send,play){
  const sign=side?-1:1;
  const local=i=>i==null?null:i^(side*2);
  const score={quick:true,tiebreak:true,points:[0,0],games:[0,0],sets:[0,0],history:[],
    winner:0,labels(){return this.points.map(String)}};
  const state={phase:'waiting',started:true,score,time:0,elapsed:0,aimX:0,aimZ:-6.8};
  const players=Array.from({length:4},(_,i)=>({side:i<2?1:-1,x:0,z:0}));
  const ball=makeBall();
  let last=-Infinity,target,blend=0,pressed,hit,released,cancelled;

  function aim(dx,dz){
    state.aimX=clamp(state.aimX+dx,-4.92,4.92);
    state.aimZ=clamp(state.aimZ+dz,-9.82,-1.25);
  }
  function press(code){
    const k=stroke(code);
    if(!strikes.has(k))return;
    if(state.phase==='ready'?state.server!==0:
      state.phase!=='live'||ball.side===1||state.receiver===1)return;
    hit=k;
    released=undefined;
    pressed={key:k,at:state.time};
  }
  function release(code){
    if(pressed?.key!==stroke(code)||pressed.until!=null)return;
    pressed.until=state.time;
    released=pressed.key;
  }
  function cancel(){
    pressed=hit=released=undefined;
    cancelled=true;
  }
  function receive(frame){
    const {phase,server,receiver,shots,end,second,reason,elapsed,lastWinner}=frame;
    const preparing=phase==='ready'&&state.phase!=='ready';
    const firstShot=state.shots!==shots;
    if(preparing||phase==='point'||phase==='over'||firstShot)pressed=hit=released=undefined;
    Object.assign(state,{phase,elapsed,server:local(server),receiver:local(receiver),shots,
      end:sign*end,second,reason,lastWinner:sign*lastWinner||0});
    score.points[0]=frame.points[side];
    score.points[1]=frame.points[1-side];
    score.winner=frame.winner*sign||0;
    for(const [i,p] of players.entries()){
      const [x,z,vx,vz,lane,swing]=frame.players[local(i)];
      p.targetX=sign*x;p.targetZ=sign*z;
      p.vx=sign*vx;p.vz=sign*vz;p.lane=sign*lane;
      p.swing=swing&&{kind:swing[0],time:swing[1],x:sign*swing[2],y:swing[3],z:sign*swing[4]};
    }
    const [x,y,z,vx,vy,vz,from,bounces,out]=frame.ball;
    target={x:sign*x,y,z:sign*z};
    Object.assign(ball,{vx:sign*vx,vy,vz:sign*vz,side:sign*from,bounces,out});
    state.bounce=frame.bounce&&ball.side<0?{x:sign*frame.bounce[0],z:sign*frame.bounce[1]}:null;
    if(preparing){
      state.aimX=state.server===0?-players[0].lane*2.55:0;
      state.aimZ=state.server===0?-5.85:-6.8;
    }else if(firstShot&&ball.side===1&&players[0].swing){
      state.aimX=clamp(-players[0].targetX*.79,-3.4,3.4);
      state.aimZ=-6.8;
    }
    blend=phase==='ready'||phase==='over'?0:inputInterval/1000;
    for(const [cue,sx,sz,power] of frame.sounds)play(cue,{x:sign*sx,z:sign*sz},power);
  }
  function update(dt,keys,now=performance.now()){
    state.time+=dt;
    state.elapsed+=dt;
    if(target){
      const alpha=blend>0?Math.min(1,dt/blend):1;
      blend-=dt;
      for(const axis of ['x','y','z'])ball[axis]+=(target[axis]-ball[axis])*alpha;
      for(const p of players){
        p.x+=(p.targetX-p.x)*alpha;
        p.z+=(p.targetZ-p.z)*alpha;
        if(p.swing)p.swing.time+=dt;
      }
      if(alpha===1)target=null;
    }
    if(state.phase==='waiting'||state.phase==='over')return;
    if(pressed?.until!=null&&state.time-pressed.until>.52)pressed=null;
    state.charge=pressed?Math.min(1,.4+((pressed.until??state.time)-pressed.at)*.79):0;
    state.choice=pressed&&({Space:'drive',KeyQ:'lob',KeyX:'slice'})[pressed.key];
    aim((key(keys,'ArrowRight')-key(keys,'ArrowLeft'))*dt*6.5,
      (key(keys,'ArrowDown')-key(keys,'ArrowUp'))*dt*6.5);
    const idle=state.phase==='ready'&&state.server%2===0&&!hit;
    if(now-last<(idle?keepAlive:inputInterval))return;
    let mask=0;
    for(let i=0;i<directions.length;i++)if(keys?.has(directions[i]))mask|=1<<i;
    if(keys?.has('ShiftRight'))mask|=1<<directions.indexOf('ShiftLeft');
    last=now;
    // Preserve a whole tap between ticks. Retain it if the socket is backed up.
    if(send({op:'input',keys:mask,x:round(state.aimX),z:round(state.aimZ),hit,release:released,
      cancel:cancelled})!==false)hit=released=cancelled=undefined;
  }
  return {state,players,ball,receive,aim,press,release,cancel,update};
}
