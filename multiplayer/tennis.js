import {tableTennisMatch} from '../src/table-tennis-match.js';
import {tableNames,stale,serveLimit,inputInterval,keepAlive} from '../src/online-tennis-rules.js';

const strokes=new Set(['drive','topspin','slice']);
const round=n=>Math.round(n*1000)/1000;
const point=p=>[round(p.x),round(p.y),round(p.z)];

function validInput({x,depth,hit}){
  return Number.isFinite(x)&&Math.abs(x)<=.69&&Number.isFinite(depth)&&depth>=.55&&depth<=1.24&&
    (hit===undefined||strokes.has(hit));
}

// One compact view of the same simulation for both ends. Aim remains private.
function frame({state:s,players,ball},sounds){
  const {phase,server,receiver,winner,score,reason,shots,canHit,queued,ownBounce,bounce}=s;
  return {
    op:'frame',phase,server,receiver,winner,score:[...score],reason,shots,canHit,queued,ownBounce,
    elapsed:round(s.elapsed),bounce:bounce&&point(bounce),
    ball:[...point(ball),round(ball.vx),round(ball.vy),round(ball.vz)],
    players:players.map(({x,vx,swing})=>[round(x),round(vx),
      swing&&[swing.kind,round(swing.time),...point(swing)]]),sounds
  };
}

// Only input advances the server clock. An empty or waiting table never runs
// a physics timer. No client can report a point, winner or elapsed duration.
export function createTennis({send,record}){
  const tables=new Map(),seats=new Map();
  const end=(id,reason)=>send(id,{op:'end',reason});
  function clear(table,reason,departed){
    tables.delete(table.index);
    for(const {id} of table.guests){
      seats.delete(id);
      if(reason&&id!==departed)end(id,reason);
    }
  }
  function leave(id){
    const table=seats.get(id);
    if(table)clear(table,'Opponent left',id);
  }
  function expired(table,now){
    if(table.guests.some(g=>now-g.seen>stale))return 'Connection timed out';
    if(table.match?.state.phase==='ready'&&now-table.ready>serveLimit)return 'Serve timed out';
  }
  function publish(table,now){
    const data=frame(table.match,table.sounds);
    table.sounds=[];
    table.sent=now;
    const [a,b]=data.score;
    // Settle the final point before a departing player can cancel the win.
    const won=data.phase==='point'&&Math.max(a,b)>=11&&Math.abs(a-b)>=2;
    if(won)data.phase='over';
    for(const {id} of table.guests)send(id,data);
    if(won){
      clear(table);
      record('tennis',table.guests[data.winner].id,1);
    }
  }
  function join(id,index,now){
    if(!Number.isInteger(index)||index<0||index>=tableNames.length)return end(id,'Unknown table');
    if(seats.has(id))return;
    const table=tables.get(index)??{index,guests:[],sounds:[]};
    if(table.match)return end(id,'Table in use');
    table.guests.push({id,seen:now});
    tables.set(index,table);
    seats.set(id,table);
    if(table.guests.length===1)return send(id,{op:'waiting'});
    table.ready=table.tick=now;
    table.match=tableTennisMatch(Math.random,(cue,b,pitch)=>{
      table.sounds.push([cue,round(b.x),round(b.z),pitch]);
    },{versus:true});
    table.guests.forEach(({id},side)=>send(id,{op:'start',side,opponent:table.guests[1-side].id}));
    publish(table,now);
  }
  function message(id,data,now){
    if(data?.op==='leave')return leave(id);
    if(data?.op==='join'){
      for(const table of tables.values()){
        const reason=expired(table,now);
        if(reason)clear(table,reason);
      }
      return join(id,data.table,now);
    }
    const table=seats.get(id);
    if(!table)return end(id,'Match expired');
    const reason=expired(table,now);
    if(reason)return clear(table,reason);
    if(!table.match){
      if(data?.op==='wait'){
        table.guests[0].seen=now;
        send(id,{op:'waiting'});
      }
      return;
    }
    if(data?.op!=='input'||!validInput(data))return;
    const {match,guests}=table;
    const side=guests[0].id===id?0:1;
    guests[side].seen=now;
    const phase=match.state.phase;
    // Clamp delayed packets to at most 45 fixed physics substeps. The
    // other player's input keeps a match moving while one client stalls.
    const dt=Math.min(.25,Math.max(0,(now-table.tick)/1000));
    table.tick=now;
    if(phase!=='ready'&&dt)match.update(dt);
    if(phase!=='ready'&&match.state.phase==='ready')table.ready=now;
    match.setAim(side,data.x,data.depth);
    if(data.hit)match.hit(data.hit,side);
    if(phase!==match.state.phase||now-table.sent>=(phase==='ready'?keepAlive/2:Math.floor(inputInterval)-1))publish(table,now);
  }
  return {message,leave,busy:id=>seats.has(id)};
}
