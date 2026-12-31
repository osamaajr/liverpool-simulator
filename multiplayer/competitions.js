import {createRacing} from './racing.js';
import {createPadel} from './padel.js';
import {createTennis} from './tennis.js';
import {createLeaderboards} from './leaderboards.js';

// Match traffic is unicast. Only movement, vehicle changes and chat are of
// interest to the entire campus. Never pass a client score to record().
export function competitions({send,profile,sql}){
  let scores;
  const rankings=()=>scores??=createLeaderboards(sql);
  function record(board,id,value){
    const player=profile(id);
    if(!player)return;
    try{
      rankings().record(board,player,id,value);
    }catch{
      send(id,'boards',{error:true});
    }
  }
  const race=createRacing({send:(id,data)=>send(id,'race',data),record});
  const tennis=createTennis({send:(id,data)=>send(id,'tennis',data),record});
  const padel=createPadel({send:(id,data)=>send(id,'padel',data),record});
  const matches=new Map([['race',race],['tennis',tennis],['padel',padel]]);

  function message(id,game,data,now){
    if(game==='boards'){
      try{
        const result=rankings().read(data.board,profile(id));
        send(id,game,result??{error:true});
      }catch{
        send(id,game,{error:true});
      }
      return;
    }
    const match=matches.get(game);
    if(!match)return;
    if(data.op==='join'){
      const busy=[...matches.values()].some(other=>other!==match&&other.busy(id));
      if(!profile(id)||busy){
        const reason=profile(id)?'Finish your other game first.':'Reconnect to play online.';
        const ticket=Number.isSafeInteger(data.ticket)?data.ticket:undefined;
        send(id,game,{op:match===race?'cancel':'end',ticket,reason});
        return;
      }
    }
    match.message(id,data,now);
  }
  function leave(id,now){
    for(const match of matches.values())match.leave(id,now);
  }
  return {message,leave,move:(id,pose,now)=>race.move(id,pose,now)};
}
