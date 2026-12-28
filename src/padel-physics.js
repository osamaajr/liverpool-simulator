// Court coordinates in metres. The near team (+1) plays towards negative Z.
export const ballRadius=.033;
const gravity=9.81,netHeight=x=>.88+.04*(x/5)**2;

// Average horizontal speed, spin (positive for topspin), clearance over tape.
const strokes={
  serve:[12.5,-.35,.25],drive:[14,.65,.32],slice:[12.7,-.86,.27],
  lob:[9,.16,1.86],volley:[14.5,-.46,.21],smash:[23,1,.14],bandeja:[17,-.72,.2]
};

// Keep the entire state flat so a player can predict a rebound by stepping a copy.
export function makeBall(){
  return {x:0,y:ballRadius,z:0,vx:0,vy:0,vz:0,side:1,bounces:0,
    kind:'',serveX:0,tape:false,spin:0,drag:.1,g:gravity,out:false};
}

// Once a point is decided the ball can still drop off the net, bounce
// and roll. These contacts must never trigger a second scoring decision.
export function settleBall(ball,dt){
  const x=ball.x+ball.vx*dt,z=ball.z+ball.vz*dt;
  if(!ball.out){
    if(Math.abs(x)>5-ballRadius)ball.vx*=-.57;
    if(Math.abs(z)>10-ballRadius)ball.vz*=-.57;
    if(ball.z*z<=0&&ball.y<netHeight(x)){
      ball.vz*=-.13;
      ball.vx*=.4;
    }
  }
  ball.x+=ball.vx*dt;
  ball.z+=ball.vz*dt;
  ball.vy-=gravity*dt;
  ball.y+=ball.vy*dt;
  if(ball.y<=ballRadius){
    ball.y=ballRadius;
    ball.vy=ball.vy<-.55?-ball.vy*.62:0;
  }
  const drag=Math.exp(-dt*(ball.y===ballRadius?3.8:.62));
  ball.vx*=drag;
  ball.vz*=drag;
}

// Linear drag over one flight, re-estimated at impact. Use the same exact
// integral to aim, step and locate impacts so predictions survive frame drops.
const travel=(k,t)=>-Math.expm1(-k*t)/k;
const duration=(k,d)=>-Math.log1p(-k*d)/k;
export function strike(ball,side,kind,targetX,targetZ,power=.5){
  const [speed,spin,clearance]=strokes[kind];
  const dx=targetX-ball.x,dz=targetZ-ball.z,distance=Math.hypot(dx,dz);
  const pace=speed*(.76+.48*power);
  const k=.1+.014*pace,g=gravity+spin*pace*.105;
  let time=kind==='lob'?1.7+.48*power:Math.max(.19,distance/pace);
  const f=-ball.z/dz;
  if(f>0&&f<1){
    // Open the racket face on low balls. Pushing for maximum pace with a
    // low contact sacrifices clearance. Very short pickups can still net.
    const risk=Math.max(0,power-.76)*Math.max(0,1.43-ball.y);
    const line=ball.y+(ballRadius-ball.y)*f;
    const height=netHeight(ball.x+dx*f)+ballRadius+clearance-1.5*risk;
    const atNet=t=>line+g*(f*t-duration(k,f*travel(k,t)))/k;
    if(atNet(time)<height){
      let low=time,high=Math.max(time,kind==='lob'?2.4:1.54);
      for(let i=0;i<10;i++){
        const mid=(low+high)/2;
        if(atNet(mid)<height)low=mid;
        else high=mid;
      }
      time=high;
    }
  }
  const d=travel(k,time);
  Object.assign(ball,{side,kind,spin,g,drag:k,serveX:Math.sign(ball.x),bounces:0,tape:false,
    vx:dx/d,vz:dz/d,vy:(ballRadius-ball.y+g*(time-d)/k)/d});
  return ball;
}

function floor(ball){
  ball.y=ballRadius;
  if(++ball.bounces===2)return {type:'floor',winner:ball.side,reason:'Double bounce'};
  if(ball.z*ball.side>=0)return {type:'floor',winner:-ball.side,reason:'Short'};
  // 6.95 m service line and centre line are both in.
  const serve=ball.kind==='serve';
  if(serve&&(Math.abs(ball.z)>6.978||ball.x*ball.serveX>.029))
    return {type:'floor',winner:-ball.side,reason:'Service box'};
  const skid=.78+.089*ball.spin;
  ball.vx*=skid;
  ball.vz*=skid;
  ball.vy*=-.78-.09*ball.spin;
  ball.spin*=.34;
  return {type:'floor'};
}

function net(ball){
  ball.z=0;
  const gap=ball.y-netHeight(ball.x);
  if(gap>ballRadius)return null;
  if(gap<-.012){
    if(!ball.bounces)return {type:'net',winner:-ball.side,reason:'Net'};
    // A smash rebounding back into the net is still playable.
    ball.vz*=-.12;
    ball.vx*=.36;
    ball.vy*=.5;
  }else{
    ball.tape=true;
    ball.y=netHeight(ball.x)+ballRadius;
    ball.vx*=.7;
    ball.vz*=.64+6*gap;
    ball.vy=Math.max(.45,ball.vy*.52);
  }
  return {type:'net'};
}

function wall(ball,end){
  const depth=Math.abs(ball.z);
  const serve=ball.kind==='serve';
  if(ball.y>(end?4:3)+ballRadius||(!end&&depth<1.12))
    return {type:'out',winner:ball.bounces&&!serve?ball.side:-ball.side,reason:'Out'};
  const mesh=end?ball.y>3:depth<6,type=mesh?'mesh':'glass';
  // Playing a return off one's own glass is legal. Own fence is never legal.
  if(!ball.bounces&&(serve||mesh||ball.z*ball.side<0))
    return {type,winner:-ball.side,reason:mesh?'Fence first':'Glass first'};
  if(serve&&mesh)return {type,winner:-ball.side,reason:'Serve into fence'};
  const normal=end?'vz':'vx',tangent=end?'vx':'vz';
  // The welded mesh kills pace and deflects differently at each wire.
  const kick=mesh?Math.sin(91*ball.y+72*(end?ball.x:ball.z)):0;
  ball[normal]*=mesh?-.48+.11*kick:-.79;
  ball[tangent]*=mesh?.72:.95;
  ball.vy=ball.vy*(mesh?.66:.93)+kick*.74;
  ball.spin*=.55;
  return {type};
}

export function stepBall(ball,dt){
  let event=null;
  // Split the step at the earliest plane and keep the unused time after
  // impact. A corner or a low shot into the glass can hit twice in one tick.
  while(dt>1e-9){
    const {x,y,z,vx,vy,vz,drag:k,g}=ball;
    let d=travel(k,dt),t=dt,surface;
    const side=((5-ballRadius)*Math.sign(vx)-x)/vx;
    const end=((10-ballRadius)*Math.sign(vz)-z)/vz;
    const across=-z/vz;
    if(side>=0&&side<=d){d=side;surface='side';}
    if(end>=0&&end<=d){d=end;surface='end';}
    if(across>0&&across<=d){d=across;surface='net';}
    if(surface)t=duration(k,d);
    if(y+vy*d-g*(t-d)/k<=ballRadius){
      let low=0;
      for(let i=0;i<13;i++){
        const m=(low+t)/2,u=travel(k,m);
        if(y+vy*u-g*(m-u)/k>ballRadius)low=m;
        else t=m;
      }
      d=travel(k,t);
      surface='floor';
    }
    ball.x+=vx*d;
    ball.y+=vy*d-g*(t-d)/k;
    ball.z+=vz*d;
    ball.vx*=1-k*d;
    ball.vy-=(g+k*vy)*d;
    ball.vz*=1-k*d;
    if(!surface)break;
    dt-=t;
    const hit=surface==='floor'?floor(ball):surface==='net'?net(ball):wall(ball,surface==='end');
    if(!hit)continue;
    if(hit.winner)return hit;
    event=hit;
    const speed=Math.hypot(ball.vx,ball.vz);
    ball.drag=.1+.014*speed;
    ball.g=gravity+ball.spin*speed*.105;
    if(surface==='floor'&&ball.kind==='serve'&&ball.tape){
      // A cord serve that lands in but reaches the fence before its second
      // bounce is still a fault. Resolve it before anyone plays a return.
      const next=stepBall({...ball,tape:false},4);
      if(next?.winner===-ball.side)return next;
      return {type:'floor',let:true,reason:'Let'};
    }
  }
  return event;
}
