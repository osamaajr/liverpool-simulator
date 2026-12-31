import {stepBall} from './padel-physics.js';

const clamp=(n,a,b)=>Math.max(a,Math.min(n,b));
const speed=5.25,acceleration=17;
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);

// Leave space for a full swing. At the back glass a player may have to
// step to one side, let the ball pass, then take it on the rebound.
function stance(p,b){
  const overhead=b.y>1.72;
  const offset=overhead?.29:.54;
  const hand=overhead||Math.abs(b.x-p.x)<.18?p.side:Math.sign(b.x-p.x);
  const x=b.x-hand*offset;
  return {
    x:Math.abs(x)>4.59?b.x+hand*offset:x,
    z:p.side*clamp(p.side*b.z+(overhead?.23:.36),.62,9.57)
  };
}

// Forecast once per stroke. Compare each possible contact with the time
// needed to turn, accelerate and plant. A late player still chases the ball,
// but only the actual racket reach at contact can earn a return.
function intercept(players,ball,receiver,delay,versus){
  const b={...ball},side=-b.side;
  const human=side===1?0:versus?2:null;
  if(receiver!=null&&receiver===human)return null;
  let best=null,cost=Infinity,rebound=0;
  for(let tick=1;tick<=300;tick++){
    const event=stepBall(b,1/90);
    if(event?.winner||event?.let)break;
    if(event?.type==='mesh')rebound=.45;
    if(event?.type==='glass')rebound+=.24;
    const t=tick/90;
    // A crosscourt ball can pass the partner's racket on its way to
    // the user's half. Keep that shot playable for the human.
    if(human!=null&&receiver==null&&event?.type==='floor'&&
       b.x*players[human].lane>-.18&&distance(players[human],b)<1.3+speed*t)return null;
    if(t<delay||b.z*side<.11||b.y<.24||b.y>2.42)continue;
    if((receiver!=null||b.kind==='serve')&&!b.bounces)continue;
    for(let i=1;i<players.length;i++){
      const p=players[i];
      if(i===human||p.side!==side||(receiver!=null&&i!==receiver))continue;
      const spot=stance(p,b);
      const d=Math.hypot(spot.x-p.x-p.vx*.13,spot.z-p.z-p.vz*.13);
      // The human has first refusal through the middle. Cover the far
      // lane only if they have actually vacated it and cannot recover.
      if(human!=null&&receiver==null){
        const reach=distance(players[human],b);
        if(reach<1.4||reach<d+.35||(b.x*p.lane<.38&&reach<1.3+speed*t))continue;
      }
      const late=Math.max(0,d-speed*Math.max(0,t-delay-.14));
      const awkward=b.y<.7?.9*(.7-b.y):b.y>1.68?.09:.15*Math.abs(1.08-b.y);
      const score=.39*t+.105*d+late*1.8+awkward+(b.x*p.lane<-.25?.17:0);
      if(score>=cost)continue;
      cost=score;
      const hurry=(d+.6)/(speed*(t-delay+.12));
      best={index:i,t,spot,x:b.x,y:b.y,z:b.z,bounces:b.bounces,rebound,
        pressure:clamp(hurry+rebound+awkward+(ball.kind==='smash'?.25:0),0,1)};
    }
  }
  return best;
}

function shot(plan,players,random,versus){
  const {index,x,y,z,bounces,pressure}=plan;
  const side=players[index].side,depth=side*z;
  const [a,b]=side===1?[players[2],players[3]]:players;
  const atNet=Math.abs(a.z)<4.8||Math.abs(b.z)<4.8;
  let kind;
  if(y>1.72)kind=depth<5.3&&y>1.95?'smash':'bandeja';
  else if(depth>5&&random()<(atNet?.39:.14))kind='lob';
  else if(!bounces)kind='volley';
  else kind=y<.6||random()<.32?'slice':'drive';

  // Attack the space behind a net player or go crosscourt. Favour the
  // user's lane so that a partner never ends up playing the whole match.
  const lane=(side<0||versus)&&random()<.72?a.lane:
    kind==='lob'&&atNet?(Math.abs(a.z)<Math.abs(b.z)?a:b).lane:
    random()<.68?-Math.sign(x||1):Math.sign(x||1);
  // Stretching for a low ball or digging one off the cage costs control.
  // Keep the real landing target, even if that means catching the wall.
  const spread=.5+pressure*2;
  const targetX=lane*(1.15+random()*2.87)+(random()-.5)*2*spread;
  const deep=kind==='lob'?8.25:kind==='smash'?4.6:kind==='volley'?6.2:7.55;
  const targetZ=-side*(deep+(random()-.5)*(3.3+1.4*spread));
  const power=clamp(.41+random()*.32-pressure*.16+(kind==='smash'?.18:0),.18,.94);
  return {index,kind,targetX,targetZ,power};
}

function move(p,x,z,dt){
  const dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz);
  // Backpedal more slowly than a forward run and brake into a split step.
  const k=Math.min(9,(dz*p.side>.55*d?4.6:speed)/Math.max(.01,d));
  const ax=k*dx-p.vx,az=k*dz-p.vz;
  const f=Math.min(1,acceleration*dt/Math.max(.001,Math.hypot(ax,az)));
  p.vx+=ax*f;
  p.vz+=az*f;
  p.x=clamp(p.x+p.vx*dt,-4.59,4.59);
  p.z=p.side*clamp(p.side*(p.z+p.vz*dt),.62,9.57);
}

export function padelTeam(random=Math.random,versus=false){
  let last,plan,command,elapsed,delay;
  function reset(){
    last=0;
    elapsed=0;
    plan=command=null;
  }
  reset();
  function step(players,ball,dt,receiver){
    if(last!==ball.side){
      last=ball.side;
      elapsed=0;
      delay=.16+random()*.16;
      plan=intercept(players,ball,receiver,delay,versus);
      command=plan&&shot(plan,players,random,versus);
      // A rushed swing can be a few frames early or late, particularly
      // after the ball clips the wire or takes a second wall.
      if(plan)plan.t+=(random()-.5)*(.018+.11*plan.pressure**2+.085*plan.rebound);
    }else elapsed+=dt;

    for(let i=1;i<players.length;i++){
      if(versus&&i===2)continue;
      const p=players[i];
      if(p.side!==last&&elapsed<delay){
        move(p,p.x,p.z,dt);
      }else if(plan?.index===i){
        move(p,plan.spot.x,plan.spot.z,dt);
      }else{
        // Advance together behind a serve or lob. The covering player
        // shades the middle when their partner has to defend a corner.
        const attack=p.side===last&&['serve','lob','volley','smash','bandeja'].includes(ball.kind);
        const retreat=p.side!==last&&ball.kind==='lob';
        const depth=retreat?7.65:attack||Math.abs(p.z)<4.9?3.05:7.2;
        const x=p.lane*2.12+clamp(ball.x*.17,-.7,.7);
        move(p,x,p.side*depth,dt);
      }
    }
    if(!plan||elapsed<plan.t-dt/2)return null;
    const p=players[plan.index],reach=ball.y>1.72?.85:1.04;
    plan=null;
    if(ball.side===p.side||ball.z*p.side<=0||ball.y<.18||ball.y>2.5||
       distance(p,ball)>reach||(ball.z-p.z)*p.side>.25||
       (receiver!=null&&!ball.bounces))return null;
    if((command.index===1||versus)&&distance(players[command.index-1],ball)<1.28)return null;
    return command;
  }
  return {
    step,reset,
    get windup(){
      if(!plan||elapsed<plan.t-.2)return null;
      const {index,t,x,y,z}=plan;
      return {index,kind:command.kind,time:elapsed-t,x,y,z};
    }
  };
}
