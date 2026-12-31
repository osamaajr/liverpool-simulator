import {padelMatch} from './padel-match.js';
import {padelView} from './padel-view.js';
import {padelSound} from './padel-sound.js';
import {padelResult} from './padel-result.js';
import {onlineGames} from './online-games.js';
import {onlinePadel} from './online-padel.js';
import {stale,keepAlive} from './online-tennis-rules.js';
import {courtOptions} from './court-options.js';

const $=id=>document.getElementById(id);
let showIntro=true,nextTicket=0;
function write(el,value){
  if(el.textContent!==String(value))el.textContent=value;
}
function call(state,ball){
  const {phase,server,receiver,reason,lastWinner,second,shots,choice}=state;
  if(phase==='point')return [lastWinner===1?'Your point':lastWinner?'Their point':reason,
    lastWinner?reason+' · '+shots+(shots===1?' shot':' shots'):second?'Second serve':'Replay serve'];
  if(phase==='ready'||phase==='drop'){
    const attempt=second?'Second serve':'First serve';
    if(server===0)return [attempt,phase==='ready'?'Aim across · Space to serve':'Hold for power'];
    if(server===1)return ['Partner serving',attempt];
    return [receiver===0?'Your return':'Partner receiving',receiver===0?'Let it bounce first':attempt];
  }
  const rally=shots+(shots===1?' shot':' shots');
  if(ball.side<0&&receiver!==1){
    if(choice)return [choice==='lob'?'Lob':choice==='slice'?'Slice / bandeja':'Drive / smash',rally];
    return [receiver===0?'Your return':'Rally · '+rally,receiver===0&&!ball.bounces?'Let it bounce first':'Hold a shot to prepare'];
  }
  return ['Rally · '+rally,receiver===1?'Partner receiving':'Move into position'];
}

export function padel(court,avatar,camera,pos,st,buildings,keys,audio){
  const sound=padelSound(audio);
  let match,view,opponent,side=0,options,unsubscribe,waiting=false,ticket,lastSeen,lastWait;
  const hud=$('padel'),board=$('padel-score'),format=$('padel-format'),meter=$('padel-power');
  const rows=[$('padel-home'),$('padel-away')],message=$('padel-call');
  const guide=$('padel-guide'),help=$('padel-help'),resume=$('padel-continue');
  let muteUntil=-1,muted=false,canJoin=false,quickRematch=false;
  write($('court-number'),'Padel  /  0'+court.number);
  hud.parentElement.classList.add('playing-padel');
  hud.hidden=false;
  function showGuide(open){
    keys.clear();
    if(open&&opponent)match.cancel();
    guide.hidden=!open;
    if(open){
      guide.scrollTop=0;
      guide.focus({preventScroll:true});
    }else showIntro=false;
  }
  help.onclick=()=>showGuide(true);
  resume.onclick=()=>showGuide(false);
  const send=data=>onlineGames.send('padel',{...data,ticket});
  function restorePeer(){
    if(opponent)onlineGames.hide(opponent,false);
    opponent=null;
  }
  function choose(note='Face another player in a tie-break to seven. Each team gets a computer partner.'){
    restorePeer();
    view?.dispose();
    match=view=null;
    side=0;
    waiting=false;
    guide.hidden=true;
    keys.clear();
    canJoin=!!onlineGames.id&&onlineGames.padelEnabled;
    options.show(note,canJoin);
  }
  function find(){
    if(waiting){
      send({op:'leave'});
      choose();
    }else if(onlineGames.id&&onlineGames.padelEnabled){
      waiting=true;
      ticket=++nextTicket;
      lastSeen=lastWait=performance.now();
      options.show('Waiting for a player on Court '+court.number+'…',true,true);
      if(!send({op:'join',court:court.number}))choose('Could not join. Try again.');
    }
  }
  function start(data){
    waiting=false;
    keys.clear();
    options?.hide();
    if(data){
      side=data.side;
      opponent=data.opponent;
      onlineGames.hide(opponent,true);
      match=onlinePadel(data,send,sound.play);
    }else{
      match=padelMatch(Math.random,sound.play);
      if(quickRematch)match.press('KeyT');
    }
    view=padelView(court,avatar,camera,pos,st,buildings,match,onlineGames.style(opponent),side);
    write(rows[1].firstElementChild,opponent?onlineGames.label(opponent):'Opponents');
    if(!opponent){
      // Set up the court camera before freezing the first solo serve.
      update(0);
      if(showIntro)showGuide(true);
    }
  }
  function solo(){
    if(waiting)send({op:'leave'});
    start();
  }
  function receive(data){
    if(!waiting&&!opponent||match?.state.phase==='over')return;
    if(!data)return choose('Connection lost. You can still play the CPU.');
    if(data.ticket!==ticket)return;
    lastSeen=performance.now();
    if(data.op==='start'&&waiting)start(data);
    else if(data.op==='frame'&&opponent)match.receive(data);
    else if(data.op==='end')choose(data.reason);
  }
  function hideHud(){
    unsubscribe?.();
    options?.remove();
    restorePeer();
    guide.hidden=true;
    help.onclick=resume.onclick=null;
    hud.hidden=true;
    hud.parentElement.classList.remove('playing-padel');
  }
  function update(dt){
    if(!match&&!waiting&&canJoin!==(!!onlineGames.id&&onlineGames.padelEnabled))choose();
    if(waiting||opponent&&match.state.phase!=='over'){
      const now=performance.now();
      if(now-lastSeen>stale){
        send({op:'leave'});
        choose('Match timed out. Try again.');
      }else if(waiting&&now-lastWait>=keepAlive){
        lastWait=now;
        send({op:'wait'});
      }
    }
    if(!match||match.state.phase==='waiting'||!guide.hidden&&!opponent)return;
    // Reading the guide can pause a local game, never a live opponent.
    match.update(dt,guide.hidden?keys:null);
    const state=match.state;
    view.update(dt,state);
    sound.footwork(dt,match.players,state.phase);
    const {score,phase,server,started,charge}=state;
    if(phase==='over'){
      hideHud();
      return padelResult(court,score,view.finish());
    }
    const points=score.labels();
    board.classList.toggle('quick',score.quick);
    rows.forEach(({children},i)=>{
      children[0].classList.toggle('serving',Math.floor(server/2)===i);
      write(children[1],score.sets[i]);
      write(children[2],score.games[i]);
      write(children[3],points[i]);
    });
    const mode=score.tiebreak?'Tie-break to 7':'Best of 3 sets';
    write(format,state.time<muteUntil?(muted?'Court sound off':'Court sound on'):
      !started?mode+' · T for '+(score.quick?'full match':'tie-break'):
      score.history.length?score.history.join('   ')+'  /  '+mode:mode);
    const [title,detail]=call(state,match.ball);
    write(message.children[0],title);
    write(message.children[1],detail);
    meter.hidden=!charge;
    if(charge){
      meter.firstElementChild.style.transform='scaleX('+charge+')';
      meter.firstElementChild.style.background=charge>.86?'#ff9052':'var(--aqua)';
    }
  }
  if(onlineGames.id&&onlineGames.padelEnabled){
    options=courtOptions(hud,'padel','Padel · Court '+court.number,find,solo);
    unsubscribe=onlineGames.on('padel',receive);
    choose();
  }else start();
  return {
    kind:'padel',court,update,
    get match(){return match},
    get opponent(){return opponent},
    get side(){return side},
    release(code){match?.release(code)},
    cancel(){match?.cancel()},
    aim(x,z){if(guide.hidden)match?.aim(x,z)},
    press(code){
      if(!match){
        if(code==='KeyP')find();
        else if(code==='Space')solo();
        else if(code==='KeyT')quickRematch=true;
      }else if(code==='KeyH')showGuide(guide.hidden);
      else if(!guide.hidden){
        // With pointer lock, even a click on Continue goes to the game canvas.
        if(['Enter','NumpadEnter','Space','Mouse0'].includes(code))showGuide(false);
      }
      else if(code==='KeyB'){muted=sound.toggle();muteUntil=match.state.time+1.5}
      else match.press(code);
    },
    stop(){
      if(waiting||opponent)send({op:'leave'});
      hideHud();
      view?.dispose();
    }
  };
}
