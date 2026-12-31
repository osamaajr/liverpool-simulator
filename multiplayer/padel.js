import {padelMatch} from '../src/padel-match.js';
import {directions,inputInterval,validControls} from '../src/online-padel-rules.js';
import {stale,serveLimit,keepAlive} from '../src/online-tennis-rules.js';

const round=value=>Math.round(value*1000)/1000;
const point=p=>[round(p.x),round(p.y),round(p.z)];
const swing=p=>p&&[p.kind,round(p.time),...point(p)];

// Both players receive the same court coordinates. Keep input, aim and
// attachment data private. No scores or clocks are accepted from either end.
function frame({players,ball,state:s},sounds){
  const {phase,server,receiver,second,end,reason,lastWinner,shots,score,windup,bounce}=s;
  return {op:'frame',phase,server,receiver,second,end,reason,lastWinner,shots,
    elapsed:round(s.elapsed),points:[...score.points],winner:score.winner,
    bounce:bounce&&[round(bounce.x),round(bounce.z)],
    ball:[...point(ball),round(ball.vx),round(ball.vy),round(ball.vz),ball.side,ball.bounces,ball.out],
    players:players.map((p,i)=>[round(p.x),round(p.z),round(p.vx),round(p.vz),p.lane,
      swing(windup?.index===i?windup:p.swing)]),sounds};
}

export function createPadel({send,record,random=Math.random}){
  const courts=new Map(),seats=new Map();
  const reply=(guest,data)=>send(guest.id,{...data,ticket:guest.ticket});
  function clear(court,reason,departed){
    courts.delete(court.number);
    for(const guest of court.guests){
      seats.delete(guest.id);
      if(reason&&guest.id!==departed)reply(guest,{op:'end',reason});
    }
  }
  function leave(id){
    const court=seats.get(id);
    if(court)clear(court,'Opponent left',id);
  }
  function expired(court,now){
    if(court.guests.some(g=>now-g.seen>stale))return 'Connection timed out';
    if(court.match?.state.phase==='ready'&&now-court.ready>serveLimit)return 'Serve timed out';
  }
  function publish(court,now){
    const data=frame(court.match,court.sounds);
    court.sounds=[];
    court.sent=now;
    for(const guest of court.guests)reply(guest,data);
    if(data.winner){
      clear(court);
      record('padel',court.guests[data.winner===1?0:1].id,1);
    }
  }
  function join(id,{court:number,ticket},now){
    if(!Number.isSafeInteger(ticket)||ticket<1)return;
    for(const court of courts.values()){
      const reason=expired(court,now);
      if(reason)clear(court,reason);
    }
    if(seats.has(id))return;
    const court=courts.get(number)??{number,guests:[],sounds:[]};
    if(number!==1&&number!==2)return send(id,{op:'end',ticket,reason:'Unknown court'});
    if(court.match)return send(id,{op:'end',ticket,reason:'Court in use'});
    const guest={id,ticket,seen:now,keys:new Set()};
    court.guests.push(guest);
    courts.set(number,court);
    seats.set(id,court);
    if(court.guests.length===1)return reply(guest,{op:'waiting'});
    court.ready=court.tick=now;
    court.match=padelMatch(random,(cue,b,power=.45)=>{
      if(court.sounds.length<8)court.sounds.push([cue,round(b.x),round(b.z),round(power)]);
    },{versus:true});
    court.guests.forEach((g,side)=>reply(g,{op:'start',side,opponent:court.guests[1-side].id}));
    publish(court,now);
  }
  function message(id,data,now){
    if(data?.op==='join')return join(id,data,now);
    const court=seats.get(id);
    if(!court){
      if(data?.op!=='leave'&&Number.isSafeInteger(data?.ticket))
        send(id,{op:'end',ticket:data.ticket,reason:'Match expired'});
      return;
    }
    const {match,guests}=court;
    const side=guests[0].id===id?0:1,guest=guests[side],index=side*2;
    if(data?.ticket!==guest.ticket)return;
    if(data.op==='leave')return leave(id);
    const reason=expired(court,now);
    if(reason)return clear(court,reason);
    if(!match){
      if(data.op==='wait'){
        guest.seen=now;
        reply(guest,{op:'waiting'});
      }
      return;
    }
    if(data.op!=='input'||!validControls(data))return;
    guest.seen=now;
    // Both ends can advance the same fixed-step clock. Cap catch-up at
    // 30 ticks after a stall and never wake an idle Worker with a timer.
    const {phase,shots}=match.state;
    const dt=Math.min(.25,Math.max(0,(now-court.tick)/1000));
    court.tick=now;
    if(dt)match.update(dt,guests[0].keys,guests[1].keys);
    if(phase!=='ready'&&match.state.phase==='ready')court.ready=now;
    guest.keys.clear();
    for(let i=0;i<directions.length;i++)if(data.keys&(1<<i))guest.keys.add(directions[i]);
    match.setAim(index,data.x,data.z);
    if(data.cancel)match.cancel(index);
    if(data.hit)match.press(data.hit,index);
    if(data.release)match.release(data.release,index);
    const s=match.state;
    const waiting=s.phase==='ready'&&s.server%2===0;
    if(phase!==s.phase||shots!==s.shots||now-court.sent>=(waiting?keepAlive/2:inputInterval-5))
      publish(court,now);
  }
  return {message,leave,busy:id=>seats.has(id)};
}
