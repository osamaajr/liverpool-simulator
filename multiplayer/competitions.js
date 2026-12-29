import {createRacing} from './racing.js';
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
    const match=game==='tennis'?tennis:race;
    if(data.op==='join'){
      const other=match===race?tennis:race;
      if(!profile(id)||other.busy(id)){
        const reason=profile(id)?'Finish your other game first.':'Reconnect to play online.';
        if(match===race)send(id,game,{op:'cancel',ticket:data.ticket,reason});
        else send(id,game,{op:'end',reason});
        return;
      }
    }
    match.message(id,data,now);
  }
  function leave(id,now){
    race.leave(id,now);
    tennis.leave(id,now);
  }
  return {message,leave,move:(id,pose,now)=>race.move(id,pose,now)};
}
