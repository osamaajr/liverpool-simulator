import {tracks} from '../src/race-tracks.js';
import {crossing,gridPose,projectCourse} from '../src/race-match.js';
import {straights,topSpeed} from '../src/sprint-match.js';
import {countdownMs} from '../src/online-race.js';

const courses=new Map([...tracks,...straights].map(track=>[track.id,track]));
const carSpeed=22; // Campus sports coupé in metres per second.
const heartbeatLimit=12000;
const separation=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);

function grid(p,now){
  p.from=p.sprint?p.track.pose(0,p.side):gridPose(p.track,p.passed,p.side);
  p.last=now;
  p.credit=0;
  p.distance=p.track.gates[p.passed-1]?.s??0;
  p.missed=false;
}

// Permit only the same fallback slots used by the game for a blocked grid.
function atGrid(p,point){
  if(separation(point,p.from)<.8)return true;
  if(!p.sprint)for(let back=3;back<=18;back+=3){
    if(separation(point,gridPose(p.track,p.passed,p.side,back))<.8)return true;
  }
  return false;
}

function expired(p,now){
  if(now-p.seen>heartbeatLimit)return true;
  if(!p.rival)return now-p.joined>120000;
  return now-p.start>(p.sprint?120000:600000)||now-p.advanced>(p.sprint?12000:30000);
}

// Use the server receipt clock. A small carry absorbs packets arriving in a
// burst, but waiting cannot buy a jump across the course. No client supplies
// a time, checkpoint, winner, or score.
function plausible(p,point,now){
  const limit=p.sprint?topSpeed:carSpeed;
  const travel=separation(point,p.from);
  const remaining=p.credit+limit*Math.min(.7,(now-p.last)/1000)-travel;
  if(remaining<-.3*limit)return false;
  p.credit=Math.min(0,remaining);
  p.last=now;
  return true;
}

export function createRacing({send,record}){
  // A single campus has at most 20 guests. Sweep on requests, never wake a
  // sleeping Worker for a queue or a stopped clock.
  const seats=new Map();
  const tell=(p,data)=>send(p.id,{ticket:p.ticket,...data});
  function cancel(p,reason,other='Rival left'){
    if(!p||!seats.delete(p.id))return;
    if(reason)tell(p,{op:'cancel',reason});
    const rival=p.rival;
    if(rival&&seats.get(rival.id)===rival){
      seats.delete(rival.id);
      tell(rival,{op:'cancel',reason:other});
    }
  }
  function leave(id){cancel(seats.get(id))}
  function join(id,ticket,track,now){
    if(seats.get(id)?.ticket===ticket)return;
    if(!track||seats.has(id)){
      send(id,{op:'cancel',ticket,reason:'Race unavailable'});
      return;
    }
    let rival;
    for(const seat of seats.values()){
      if(!seat.rival&&seat.track===track){rival=seat;break}
    }
    const me={id,ticket,track,sprint:straights.includes(track),joined:now,seen:now};
    seats.set(id,me);
    if(!rival)return tell(me,{op:'waiting'});
    const start=now+countdownMs;
    for(const p of [rival,me]){
      const other=p===me?rival:me;
      Object.assign(p,{rival:other,side:p===me?1:-1,start,advanced:start,peak:0,passed:0,nextReport:start});
      grid(p,start);
      tell(p,{op:'start',rival:other.id,start,side:p.side});
    }
  }
  function message(id,data,now){
    const ticket=data?.ticket;
    if(!Number.isSafeInteger(ticket)||ticket<1)return;
    for(const p of seats.values())if(expired(p,now))cancel(p,'Race timed out','Rival timed out');
    if(data.op==='join')return join(id,ticket,courses.get(data.track),now);
    const p=seats.get(id);
    if(!p||p.ticket!==ticket){
      if(data.op==='heartbeat'||data.op==='reset')send(id,{op:'cancel',ticket,reason:'Race expired'});
      return;
    }
    if(data.op==='leave')return leave(id);
    if(data.op==='heartbeat'){
      p.seen=now;
      return tell(p,{op:'heartbeat'});
    }
    if(data.op==='reset'&&p.rival&&!p.sprint){
      grid(p,Math.max(now,p.start));
      p.recovering=now>=p.start;
      tell(p,{op:'grid',passed:p.passed});
    }
  }
  function finish(p,now){
    const {track,rival}=p;
    // The loan car cruises at 22 m/s. Allow corner cutting within a gate,
    // and account for acceleration from rest on the straight.
    const minimum=p.sprint?track.length/topSpeed+.28:track.length*.95/carSpeed+1;
    const time=now-p.start;
    if(time<minimum*1000)return cancel(p,'Invalid time');
    if(!rival.peak)return cancel(p,'No contest','No contest');
    p.finish=time;
    seats.delete(p.id);
    tell(p,{op:'finish',time,won:!rival.finish,opponent:rival.finish??null});
    if(!rival.finish)tell(rival,{op:'ahead',time});
    record('race:'+track.id,p.id,time);
  }
  function move(id,pose,now){
    const p=seats.get(id);
    if(!p?.rival)return;
    if(expired(p,now))return cancel(p,'Race timed out','Rival timed out');
    if(!p.rival.finish&&expired(p.rival,now))return cancel(p,'Rival timed out','Race timed out');
    const point={x:pose?.[0],z:pose?.[2]};
    if(!Number.isFinite(point.x)||!Number.isFinite(point.z))return cancel(p,'Invalid movement');
    p.seen=now;
    if(now<p.start||p.recovering){
      if(atGrid(p,point)){
        p.from=point;
        p.last=Math.max(now,p.start);
        p.recovering=false;
      }
      return;
    }
    if(!plausible(p,point,now))return cancel(p,'Movement out of sync');
    const {track,from}=p;
    p.from=point;
    if(p.sprint){
      const origin=track.pose(0,p.side);
      const u=point.x-origin.x,v=point.z-origin.z;
      const s=Math.sin(origin.yaw),c=Math.cos(origin.yaw);
      const metres=-u*s-v*c;
      if(Math.abs(u*c-v*s)>.12||metres<p.distance-.02)return cancel(p,'Outside sprint lane');
      p.distance=metres;
      // Network positions are rounded to centimetres. The runner stops on
      // the painted line, which may round to just short of 100 metres.
      if(metres>=track.length-.01)return finish(p,now);
    }else{
      if(p.missed)return;
      if(crossing(track.gates[p.passed],from,point)!==null){
        if(++p.passed===track.gates.length)return finish(p,now);
        tell(p,{op:'gate',passed:p.passed});
      }
      const {distance,missSq}=projectCourse(track,p.passed,point);
      if(missSq>24**2){
        p.missed=true;
        return tell(p,{op:'miss'});
      }
      p.distance=distance;
    }
    if(p.distance>p.peak+.5){p.peak=p.distance;p.advanced=now}
    if(!p.rival.finish&&now>=p.nextReport){
      p.nextReport=now+250;
      tell(p.rival,{op:'progress',distance:Math.round(p.distance*10)/10});
    }
  }
  return {message,move,leave,busy:id=>seats.has(id)};
}
