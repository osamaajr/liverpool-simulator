// Metres in table space. +z points at the near player, y=0 is the tabletop.
export const ballRadius=.02;
const halfWidth=.7625,halfLength=1.37,net=.166,gravity=9.81;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const strokes={
  drive:{g:gravity,pace:.46,skip:.88,lift:.84},
  topspin:{g:12.6,pace:.39,skip:1.04,lift:.76},
  slice:{g:8.4,pace:.57,skip:.68,lift:.78},
  serve:{g:gravity,skip:.90,lift:.86}
};

export function nextServer([a,b]){
  const total=a+b;
  return total<20?Math.floor(total/2)%2:total%2;
}

export function aimWithKeys(aim,keys,dt){
  if(!keys)return;
  const held=(a,b)=>Number(keys.has(a)||keys.has(b));
  aim((held('KeyD','ArrowRight')-held('KeyA','ArrowLeft'))*1.65*dt,
    (held('KeyS','ArrowDown')-held('KeyW','ArrowUp'))*1.06*dt);
}

export function tableTennisMatch(random=Math.random,play=()=>{},{versus=false}={}){
  const players=[1,-1].map(side=>({side,x:-.30*side,z:1.93*side,vx:0,swing:null}));
  const ball={x:0,y:0,z:0,vx:0,vy:0,vz:0};
  const state={phase:'ready',time:0,elapsed:0,score:[0,0],server:0,aimX:0,depth:.95};
  const targets=[state,{aimX:0,depth:.95}];
  const human=i=>i===0||versus;
  let stroke=strokes.drive,computer,letServe=false;
  function enter(phase){
    state.phase=phase;
    state.elapsed=0;
  }
  function ready(){
    enter('ready');
    Object.assign(state,{shots:0,receiver:null,bounce:null,canHit:false,reason:'',winner:null});
    state.queued=computer=null;
    letServe=false;
    for(const p of players)p.swing=null;
    const p=players[state.server];
    Object.assign(ball,{x:p.x+.23*p.side,y:.41,z:p.side*1.48,vx:0,vy:0,vz:0});
  }
  ready();

  function point(winner,reason){
    state.winner=winner;
    state.reason=reason;
    state.bounce=null;
    state.canHit=false;
    if(winner!==null)state.score[winner]++;
    enter('point');
  }
  function setAim(i,x,depth){
    targets[i].aimX=clamp(x,-.69,.69);
    targets[i].depth=clamp(depth,.55,1.24);
  }
  function aim(dx,dz){
    setAim(0,state.aimX+dx,state.depth-dz);
  }
  function toss(){
    const p=players[state.server],duration=.43;
    enter('toss');
    stroke=strokes.serve;
    p.swing={kind:'serve',time:-duration,x:p.x+.31*p.side,y:.36,z:1.51*p.side};
    launch(p.swing,duration);
  }
  function hit(kind='drive',i=0){
    if(!human(i))return;
    if(state.phase==='over'&&!versus){
      state.score=[0,0];
      state.server=0;
      ready();
    }else if(state.phase==='ready'&&state.server===i)toss();
    else if(state.receiver===i&&state.canHit&&!state.queued){
      state.queued=kind;
      if(state.bounced)prepare(players[i],kind);
    }
  }
  // Solve a ballistic arc from the current position to the selected spot.
  function launch(to,t){
    ball.vx=(to.x-ball.x)/t;
    ball.vz=(to.z-ball.z)/t;
    ball.vy=(to.y-ball.y)/t+stroke.g*t/2;
  }
  function at(t){
    return {x:ball.x+ball.vx*t,y:ball.y+(ball.vy-stroke.g*t/2)*t,z:ball.z+ball.vz*t};
  }
  function advance(t){
    Object.assign(ball,at(t));
    ball.vy-=stroke.g*t;
  }
  function landing(){
    const t=(ball.vy+Math.sqrt(ball.vy**2+2*stroke.g*Math.max(0,ball.y-ballRadius)))/stroke.g;
    state.bounce={...at(t),t};
  }
  function strike(i,kind){
    const p=players[i],serve=kind==='serve';
    p.swing={kind,x:ball.x,y:ball.y,z:ball.z,time:0};
    play('bat',ball,kind==='topspin'?1.18:kind==='slice'?.86:1);
    stroke=strokes[kind];
    const reach=(Math.abs(ball.x-p.x)-.43)*2.6,late=(Math.abs(ball.z)-1.54)/.26;
    const rush=clamp(Math.max(reach,late),0,1);
    const pressure=Math.min(.25,state.shots*.027)+.12*Math.abs(ball.x);
    const spread=human(i)?.015+.10*rush:.64+.32*rush+pressure;
    // Each player aims right relative to their own end of the table.
    const target={x:(human(i)?targets[i].aimX*p.side:0)+(random()*2-1)*spread,
      y:ballRadius,z:-p.side*(human(i)?targets[i].depth:.68+random()*.48)};
    if(serve){
      // Solve for the first bounce so that the decelerating second leg
      // reaches the aim point, with no sideways change at the first tap.
      const t=.14;
      const incoming=(ball.y-ballRadius)/t+gravity*t/2;
      const distanceTime=t+stroke.skip*2*incoming*stroke.lift/gravity;
      ball.vx=(target.x-ball.x)/distanceTime;
      ball.vz=(target.z-ball.z)/distanceTime;
      ball.vy=gravity*t-incoming;
    }else{
      // A short placement needs more arc than a deep drive. Spin changes
      // both the downward acceleration and the skid on the far side.
      const u=ball.z/(ball.z-target.z);
      const lift=net+.07+ballRadius-((1-u)*ball.y+u*ballRadius);
      const minimum=Math.sqrt(Math.max(0,2*lift/(stroke.g*u*(1-u))));
      launch(target,Math.max(stroke.pace,minimum)-rush*.082);
    }
    state.queued=null;
    state.shots++;
    state.receiver=1-i;
    state.kind=kind;
    state.ownBounce=serve;
    state.bounced=false;
    state.canHit=false;
    if(!versus)computer={reaction:.14+random()*.13,kind:random()<.24?'slice':random()<.28?'topspin':'drive'};
    enter('live');
    landing();
  }
  function contactTime(side){
    return Math.max(0,(1.44-side*ball.z)/Math.abs(ball.vz));
  }
  function prepare(p,kind){
    const t=contactTime(p.side);
    p.swing={kind,time:-t,...at(t)};
  }
  function bounce(){
    const {receiver,ownBounce,bounced}=state;
    const side=players[receiver].side;
    const onTable=Math.abs(ball.x)<=halfWidth&&Math.abs(ball.z)<=halfLength;
    if(bounced){
      point(1-receiver,onTable?'Double bounce':'No return');
      return;
    }
    if(!onTable||ball.z*side*(ownBounce?-1:1)<=0){
      point(receiver,onTable?'Wrong side':'Out');
      return;
    }
    play('table',ball,1);
    if(letServe&&!ownBounce){point(null,'Let · Replay serve');return}
    ball.y=ballRadius;
    ball.vy*=-stroke.lift;
    ball.vx*=stroke.skip;
    ball.vz*=stroke.skip;
    state.ownBounce=false;
    state.bounced=!ownBounce;
    if(ownBounce)landing();
    else{
      state.bounce=null;
      if(state.queued)prepare(players[receiver],state.queued);
    }
  }
  function live(dt){
    const i=state.receiver,p=players[i],side=p.side;
    const before=ball.z;
    // Resolve the exact impact time rather than bouncing a frame below the surface.
    const step=state.bounce?Math.min(dt,state.bounce.t):dt;
    advance(step);
    if(state.bounce)state.bounce.t-=step;
    if(before*side<0&&ball.z*side>=0&&Math.abs(ball.x)<.84&&ball.y<net+ballRadius){
      play('net',ball,1);
      if(ball.y<net){
        ball.vz*=-.18;ball.vy=-.15;
        point(i,'Into the net');
        return;
      }
      letServe=state.kind==='serve';
      ball.vz*=.81;ball.vy=Math.max(.18,ball.vy);
      landing();
    }
    if(state.bounce?.t===0||state.bounced&&ball.y<=ballRadius){
      bounce();
      if(state.phase!=='live')return;
      if(step<dt){
        advance(dt-step);
        if(state.bounce)state.bounce.t-=dt-step;
      }
    }
    // Keep a comparable reaction window even on a fast topspin return.
    // Buffered swings wait for the legal bounce before making contact.
    // Online players see the ball after a round trip. Allow an earlier
    // buffered stroke, still resolved only after a legal table bounce.
    state.canHit=human(i)&&!state.ownBounce&&contactTime(side)<=(versus?.56:.39);
    if(!state.bounced)return;
    const t=contactTime(side),z=ball.z*side;
    if(!human(i)&&t<.19&&!p.swing)prepare(p,computer.kind);
    const kind=human(i)?state.queued:computer.kind;
    if(t===0&&kind&&z<1.81&&Math.abs(ball.x-p.x)<(human(i)?.87:.73)){
      strike(i,kind);
    }else if(z>1.81||Math.abs(ball.x)>1.86)point(1-i,'No return');
  }
  function step(dt){
    state.elapsed+=dt;
    state.time+=dt;
    const {phase,receiver,server,elapsed}=state;
    for(const [i,p] of players.entries()){
      if(p.swing&&(p.swing.time+=dt)>.49)p.swing=null;
      // Predict the lateral intercept. The opponent must react and shuffle
      // across the table, and can be caught out by reversing the placement.
      const receiving=phase==='live'&&receiver===i;
      const waiting=!human(i)&&receiving&&elapsed<computer.reaction;
      let goal=-.30*p.side;
      if(receiving){
        const x=ball.x+ball.vx*contactTime(p.side);
        goal=clamp(x-(p.side*x<-.26?-.32:.37)*p.side,-.91,.91);
      }
      if(waiting||phase==='toss'&&server===i)goal=p.x;
      const pace=human(i)?3.3:1.68;
      p.vx=clamp((goal-p.x)*15,-pace,pace);
      p.x+=p.vx*dt;
    }
    if(phase==='ready'&&!human(server)&&elapsed>1.03)toss();
    else if(phase==='toss'){
      const t=players[server].swing.time;
      advance(dt-Math.max(t,0));
      if(t>=0)strike(server,'serve');
    }else if(phase==='live')live(dt);
    else if(phase==='point'){
      if(ball.y>-.7)advance(dt);
      if(elapsed>1.24){
        const [a,b]=state.score;
        if(Math.max(a,b)>=11&&Math.abs(a-b)>=2)enter('over');
        else{
          state.server=nextServer(state.score);
          ready();
        }
      }
    }
  }
  function update(dt,keys){
    aimWithKeys(aim,keys,dt);
    const n=Math.ceil(dt*180);
    for(let j=0;j<n;j++)step(dt/n);
  }
  return {state,players,ball,aim,setAim,hit,update};
}
