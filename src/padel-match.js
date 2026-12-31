import {makeBall,stepBall,strike,ballRadius,settleBall} from './padel-physics.js';
import {padelTeam} from './padel-ai.js';
import {padelScore} from './padel-score.js';

const clamp=(n,lo,hi)=>Math.max(lo,Math.min(n,hi));
const strokes={Space:'drive',Mouse0:'drive',KeyQ:'lob',KeyX:'slice'};
const step=1/120;

// Sample each incoming shot only once. Footwork, swing preparation and the
// landing mark all see the same glass and wire rebounds as the live ball.
function trajectory(ball){
  const probe={...ball},path=[],side=-ball.side;
  let bounce;
  for(let tick=1;tick<=420;tick++){
    const event=stepBall(probe,step);
    if(event?.winner||event?.let)break;
    const {x,y,z,bounces}=probe;
    if(!bounce&&bounces)bounce={x,z};
    if(tick%2||side*z<.1||y<.18||y>2.42||(!bounces&&ball.kind==='serve'))continue;
    path.push({x,y,z,bounces,time:tick*step});
  }
  return {path,bounce};
}

function contact(p,flight,age){
  let best,cost=Infinity;
  for(const b of flight.path){
    const t=b.time-age;
    if(t<-.01)continue;
    const high=b.y>1.72;
    const hand=high||Math.abs(b.x-p.x)<.14?p.side:Math.sign(b.x-p.x);
    const offset=high?.27:.55;
    let x=b.x-hand*offset;
    if(Math.abs(x)>4.62)x=b.x+hand*offset;
    const z=p.side*Math.min(9.59,p.side*b.z+(high?.18:.43));
    const d=Math.hypot(x-p.x-p.vx*.09,z-p.z-p.vz*.09);
    const late=Math.max(0,d-4.8*Math.max(t-.09,0));
    const score=late*2+d*.23+t*.33+Math.max(0,.76-b.y)*1.1+Math.max(0,b.y-2.15);
    if(score<cost){cost=score;best={x,z,ball:b,t}}
  }
  return best;
}

const kindAt=(choice,b)=>choice==='lob'?'lob':
  b.y>1.72?(choice==='slice'?'bandeja':'smash'):
  choice==='slice'?'slice':b.bounces?'drive':'volley';

export function padelMatch(random=Math.random,sound=()=>{},{versus=false}={}){
  const ai=padelTeam(random,versus),players=Array.from({length:4},(_,index)=>({side:index<2?1:-1}));
  // A human controls each team's first player in online doubles. All aiming
  // and movement input is relative to that player's camera behind the baseline.
  const people=versus?[0,2]:[0],ball=makeBall();
  let score=padelScore(versus),phase,time=0,elapsed,remaining=0,server,receiver,second=false;
  let end,pressed,windup,flight,plan,serve,reason='',lastWinner=0,shots=0,started=false;
  function enter(next){phase=next;elapsed=0}
  function prepare(){
    enter('ready');
    end=score.end;
    server=score.server;
    receiver=score.receiver;
    shots=0;
    lastWinner=0;
    ai.reset();
    pressed=windup=flight=plan=null;
    players.forEach((a,i)=>{
      const serving=a.side===players[server].side;
      const lane=serving?(i===server?1:-1)*a.side*score.box:(i%2?-1:1)*a.side;
      Object.assign(a,{lane,x:lane*(serving?2.25:2.38),z:a.side*(serving?(i===server?8:3.2):7.55),
        vx:0,vz:0,swing:null});
    });
    const a=players[server];
    Object.assign(ball,makeBall(),{x:a.x+.08*a.side,y:1.17,z:a.z-.45*a.side,side:a.side});
    for(const i of people)setAim(i,server===i?-a.side*a.lane*2.55:0,server===i?-5.85:-6.8);
  }
  prepare();
  function setAim(index,x,z){
    if(phase==='point'||phase==='over')return;
    players[index].aimX=clamp(x,-4.92,4.92);
    players[index].aimZ=clamp(z,-9.82,-1.25);
  }
  function aim(x,z){
    setAim(0,players[0].aimX+x,players[0].aimZ+z);
  }
  function serveDrop(){
    started=true;
    enter('drop');
    // Start the drop at the actual palm height, then hit the rising ball
    // below the waist. Both feet stay behind the 6.95 m line until contact.
    const a=players[server],drop=Math.sqrt(2*(ball.y-ballRadius)/9.81);
    const vy=9.81*drop*.79;
    const rise=Math.min(.285,vy/9.81-.025);
    serve={x:ball.x,y:ball.y,z:ball.z,drop,vy,duration:drop+rise,
      hit:{x:a.x+.61*a.side,y:ballRadius+vy*rise-4.905*rise*rise,z:a.z-.47*a.side}};
  }
  function press(code,index=0){
    if(!people.includes(index))return;
    if(code==='KeyT'&&!versus&&phase==='ready'&&!started){
      score=padelScore(!score.quick);
      prepare();
      return;
    }
    if(!Object.hasOwn(strokes,code))return;
    if(phase==='over'){
      if(versus)return;
      score=padelScore(score.quick);
      started=second=false;
      prepare();
      return;
    }
    if(phase==='point'||phase==='drop'||(phase==='ready'&&server!==index))return;
    if(phase==='ready')serveDrop();
    else if(ball.side===players[index].side||receiver===index+1)return;
    pressed={index,code,at:time,kind:strokes[code],released:null};
  }
  function release(code,index=0){
    if(pressed?.index===index&&pressed.code===code&&pressed.released==null)pressed.released=time;
  }
  function power(){
    if(!pressed)return .4;
    return clamp(.4+((pressed.released??time)-pressed.at)*.79,.4,1);
  }
  function hit(index,kind,x,z,force){
    const a=players[index];
    a.swing={kind,time:0,x:ball.x,y:ball.y,z:ball.z};
    sound('strike',ball,force);
    strike(ball,a.side,kind,x,z,force);
    if(kind!=='serve')receiver=null;
    pressed=windup=plan=null;
    flight=a.side===-1||versus?trajectory(ball):null;
    if(people.includes(index))setAim(index,clamp(-a.side*a.x*.79,-3.4,3.4),-6.8);
    shots++;
    enter('live');
  }
  function serveStep(dt){
    const {drop,vy,duration,hit:target}=serve;
    const t=Math.min(elapsed,duration),u=t-drop;
    ball.x=serve.x+(target.x-serve.x)*t/duration;
    ball.z=serve.z+(target.z-serve.z)*t/duration;
    ball.y=u<0?serve.y-4.905*t*t:ballRadius+vy*u-4.905*u*u;
    if(u>=0&&u<dt)sound('floor',ball);
    if(t>=duration-.25)windup={index:server,kind:'serve',time:t-duration,...target};
    if(t<duration)return;
    const a=players[server];
    if(people.includes(server)){
      hit(server,'serve',a.side*a.aimX,a.side*a.aimZ,power());
    }else{
      const width=second?2.5:1.3+random()*2.72;
      hit(server,'serve',-a.lane*width,-a.side*(second?5.35:4.6+random()*2.5),second?.34:.48+random()*.27);
    }
  }
  function finish(event){
    ball.out=event.type==='out';
    reason=event.reason;
    lastWinner=0;
    if(!event.let){
      if(ball.kind==='serve'&&event.winner!==ball.side&&!second){
        second=true;
        reason='Fault · '+reason;
      }else{
        if(ball.kind==='serve'&&event.winner!==ball.side)reason='Double fault';
        lastWinner=event.winner;
        score.point(lastWinner);
        second=false;
      }
    }
    for(const a of players)a.vx=a.vz=0;
    pressed=windup=flight=plan=null;
    enter(score.winner?'over':'point');
  }

  function move(dt,keys,index){
    const p=players[index];
    let x=p.side*(+keys.has('KeyD')-keys.has('KeyA')),z=p.side*(+keys.has('KeyS')-keys.has('KeyW'));
    const length=Math.hypot(x,z);
    const speed=keys.has('ShiftLeft')||keys.has('ShiftRight')?6.5:4.7;
    if(length){
      x*=speed/length;
      z*=speed/length;
    }else if(pressed?.index===index&&plan){
      // A small adjustment to plant the outside foot. WASD always overrides
      // this and reaching a wide ball still takes an actual run.
      const dx=plan.x-p.x,dz=plan.z-p.z,d=Math.hypot(dx,dz);
      if(d<2.95){
        const k=Math.min(4.65/Math.max(.01,d),1/Math.max(.09,plan.t-.12));
        x=dx*k;z=dz*k;
      }
    }
    const f=Math.min(1,27*dt/Math.max(.01,Math.hypot(x-p.vx,z-p.vz)));
    p.vx+=(x-p.vx)*f;p.vz+=(z-p.vz)*f;
    // Leave room for the walking collision radius at the side glass so
    // turning control back over at match point never pushes the player.
    p.x=clamp(p.x+p.vx*dt,-4.6,4.6);
    p.z=p.side*clamp(p.side*(p.z+p.vz*dt),.55,9.59);
  }
  function returnBall(){
    if(!pressed||!flight)return false;
    const {index}=pressed,p=players[index];
    if(pressed.released!=null&&time-pressed.released>.52){
      pressed=null;
      return false;
    }
    if(plan&&plan.t<.25){
      windup={...plan.ball,index,time:-plan.t,kind:kindAt(pressed.kind,plan.ball)};
    }
    if(ball.z*p.side<.07||ball.y<.16||ball.y>2.45||(!ball.bounces&&receiver!=null))return false;
    const dx=ball.x-p.x,dz=ball.z-p.z;
    const distance=Math.hypot(dx,dz);
    if(dz*p.side>.24||distance>(ball.y>1.72?.86:1.13))return false;
    if(plan&&plan.t>step*.6 && (dz*p.side<-.46||distance>.83||ball.y<.49))return false;
    const kind=kindAt(pressed.kind,ball),force=power();
    // Late stretched hits and hard swings sacrifice control near the glass.
    const error=Math.max(0,distance-.74)*1.7+Math.max(0,force-.75)*2.5;
    hit(index,kind,p.side*p.aimX+(random()-.5)*error,p.side*p.aimZ+(random()-.5)*error*1.55,force);
    return true;
  }
  function tick(dt,keys,awayKeys){
    time+=dt;elapsed+=dt;
    for(const a of players)if(a.swing&&(a.swing.time+=dt)>.5)a.swing=null;
    if(phase==='point'||phase==='over'){
      if(elapsed<3)settleBall(ball,dt);
      if(phase==='point'&&elapsed>(lastWinner?1.86:1.44))prepare();
      return;
    }
    if(!versus&&((phase!=='ready'&&phase!=='drop')||server===0)){
      aim((+keys.has('ArrowRight')-keys.has('ArrowLeft'))*dt*6.5,
          (+keys.has('ArrowDown')-keys.has('ArrowUp'))*dt*6.5);
    }
    if(phase==='ready'){
      if(!people.includes(server)&&elapsed>1.25)serveDrop();
      return;
    }
    if(phase==='drop'){serveStep(dt);return}
    const event=stepBall(ball,dt);
    if(event){
      sound(event.type,ball);
      if(event.winner||event.let){finish(event);return}
    }
    windup=null;
    const receiving=ball.side===1?2:0;
    plan=flight&&receiver!==receiving+1?contact(players[receiving],flight,elapsed):null;
    move(dt,keys,0);
    if(versus)move(dt,awayKeys,2);
    if(returnBall())return;
    const shot=ai.step(players,ball,dt,receiver);
    if(shot)hit(shot.index,shot.kind,shot.targetX,shot.targetZ,shot.power);
    else windup??=ai.windup;
  }
  const idle=new Set();
  function update(dt,keys=idle,awayKeys=idle){
    remaining+=dt;
    while(remaining+1e-9>=step){tick(step,keys,awayKeys);remaining-=step}
  }
  return {players,ball,press,release,update,aim,setAim,
    cancel(index=0){if(pressed?.index===index)pressed=null},
    get state(){
      const {aimX,aimZ}=players[0];
      return {score,phase,time,elapsed,server,receiver,second,end,aimX,aimZ,shots,reason,
        started,lastWinner,windup,charge:pressed?power():0,choice:pressed?.kind,
        bounce:flight&&!ball.bounces?flight.bounce:null};
    }
  };
}
