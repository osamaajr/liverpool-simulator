// Match messages are scoped to the current attempt. Leaving and immediately
// starting again must not apply a delayed reset or finish to the next race.
let nextTicket=0;
export const countdownMs=3000;

export function connectRace(race,games,{place,checkpoint}={}){
  const ticket=++nextTicket,step=race.advance;
  const send=op=>games.send('race',{op,ticket});
  let start,nextBeat=games.now()+3000,lastReply=games.now(),reset=false;
  let dismiss=0,closed=false;
  const unsubscribe=games.on('race',receive);
  race.side=-1;
  race.waiting=true;
  race.signal='Finding a rival…';
  race.pace={online:true,name:'Online'};
  race.stop=()=>close(true);
  race.recover=()=>{
    if(!closed&&!reset&&start&&race.time>=0&&send('reset'))reset=true;
  };

  function close(notify){
    if(closed)return;
    closed=true;
    unsubscribe();
    if(notify)send('leave');
  }
  function cancel(reason,notify=false){
    close(notify);
    race.waiting=false;
    race.signal=reason;
    dismiss=2.5;
  }
  function receive(data){
    if(!data)return cancel('Connection lost');
    if(closed||data.ticket!==ticket)return;
    lastReply=games.now();
    switch(data.op){
      case 'waiting':
        race.signal='Waiting for a rival';
        break;
      case 'start':
        race.waiting=false;
        start=data.start;
        race.side=data.side;
        race.pace.name='Guest '+data.rival.slice(0,4).toUpperCase();
        race.signal='';
        if(race.side===1)place?.();
        break;
      case 'gate':
        race.passed=data.passed;
        checkpoint?.(false);
        break;
      case 'miss':
        race.signal='Missed gate · Reset to recover';
        break;
      case 'grid':
        race.passed=data.passed;
        race.signal='';
        reset=false;
        place?.();
        break;
      case 'progress':
        race.cpu.distance=data.distance;
        break;
      case 'ahead':
        race.cpu.distance=race.track.length;
        race.cpu.finish=data.time/1000;
        race.first=false;
        break;
      case 'finish':
        race.time=data.time/1000;
        race.distance=race.track.length;
        race.passed=race.track.gates.length;
        race.first=data.won;
        race.result={time:race.time,cpu:data.opponent===null?null:data.opponent/1000,won:data.won};
        checkpoint?.(true);
        close(false);
        break;
      case 'cancel':
        cancel(data.reason);
        break;
    }
  }

  // Keep the regular drive and sprint controls local. Only a confirmed
  // result can reach the victory screen or update a personal best.
  race.advance=(dt,pos,state,drive)=>{
    if(closed){
      if(dismiss>0&&(dismiss-=dt)<=0)race.dismiss=true;
      return;
    }
    const now=games.now();
    if(now-lastReply>12000)return cancel('Race timed out',true);
    if(now>=nextBeat){
      if(!send('heartbeat'))return cancel('Connection lost',true);
      nextBeat=now+3000;
    }
    if(!start)return;
    const time=Math.max(-countdownMs,now-start)/1000;
    race.time=time;
    if(time<=0||reset)return;
    step(Math.min(time,dt),pos,state,drive);
    race.time=time;
  };
  if(!games.id||!games.send('race',{op:'join',ticket,track:race.track.id}))cancel('Join the online campus first');
}
