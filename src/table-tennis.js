import {onlineGames} from './online-games.js';
import {tableNames,stale,keepAlive} from './online-tennis-rules.js';
import {onlineTennis,playerTable} from './online-tennis.js';
import {pingPongTables} from './table-tennis-plan.js';
import {courtFinish} from './result-banner.js';
import {tableTennisMatch} from './table-tennis-match.js';
import {tableTennisView} from './table-tennis-view.js';

const $=id=>document.getElementById(id);
function write(el,value){
  if(el.textContent!==String(value))el.textContent=value;
}

function message({opponent,phase,winner,score,reason,server,receiver,shots,canHit,queued}){
  if(phase==='point')return [winner===null?'Let':winner===0?'Your point':opponent?'Their point':'CPU point',
    winner===null?'Replay serve':reason+'  ·  '+shots+(shots===1?' shot':' shots')];
  if(phase==='ready'){
    if(server===1)return [opponent?'Their serve':'CPU serving','Watch for the bounce'];
    return ['Your serve','Mouse or WASD to aim  ·  Space or click to serve'];
  }
  if(phase==='toss')return [server===0?'Serving':opponent?'Their serve':'CPU serving','First to 11  ·  Win by two'];
  if(receiver===1)return ['Rally  ·  '+shots,score[0]>=10&&score[1]>=10?'Win by two':'Watch your opponent'];
  if(queued)return [{drive:'Drive',topspin:'Topspin',slice:'Slice'}[queued],'Shot ready'];
  return [canHit?'Hit now':'Get ready','Space  Drive     Q  Topspin     X  Slice'];
}

export function tableTennis(table,avatar,camera,pos,st,buildings,keys,audio){
  const index=pingPongTables.indexOf(table);
  let muted=false,view,match,opponent,side,options,unsubscribe,waiting=false,lastSeen,lastWait;
  function play(cue,ball,pitch){
    if(!muted)audio?.hit('sports',cue,(cue==='bat'?.33:.22)*(ball.z<0?.8:1),pitch,ball.x*.42);
  }
  const hud=$('table-tennis'),guide=$('tt-guide'),call=$('tt-call'),score=$('tt-score');
  const help=$('tt-keys').querySelector('button'),resume=guide.querySelector('button');
  const away=score.lastElementChild.firstElementChild;
  hud.parentElement.classList.add('playing-table-tennis');
  const finish=courtFinish('tableTennis',hud);
  hud.hidden=false;
  function showGuide(open){
    keys.clear();
    guide.hidden=!open;
    if(open){guide.scrollTop=0;guide.focus({preventScroll:true})}
    else resume.blur();
  }
  help.onclick=()=>showGuide(true);
  resume.onclick=()=>showGuide(false);

  const send=data=>onlineGames.send('tennis',data);
  function reset(){
    if(opponent)onlineGames.hide(opponent,false);
    waiting=false;
    finish.clear();
    view?.dispose();
    view=match=opponent=null;
    guide.hidden=true;
    keys.clear();
  }
  function start(data){
    reset();
    if(options)options.hidden=true;
    side=data?.side;
    if(data){
      opponent=data.opponent;
      onlineGames.hide(opponent,true);
      match=onlineTennis(data,send,play);
    }else match=tableTennisMatch(Math.random,play);
    view=tableTennisView(playerTable(table,data?.side),avatar,camera,pos,st,buildings,match,
      opponent?onlineGames.style(opponent):undefined);
    write(away,match.state.opponent??'CPU');
  }
  function choose(note='Meet a player at this table or practise solo.'){
    reset();
    options.hidden=false;
    write(options.querySelector('p'),note);
    $('tt-find').hidden=!onlineGames.id;
    write($('tt-find').lastElementChild,'Find player');
  }
  function find(){
    if(waiting){
      send({op:'leave'});
      choose();
    }else if(onlineGames.id){
      choose('Waiting for a player at this table…');
      waiting=true;
      lastSeen=lastWait=performance.now();
      write($('tt-find').lastElementChild,'Cancel');
      send({op:'join',table:index});
    }
    $('tt-find').blur();
  }
  function solo(){
    if(waiting)send({op:'leave'});
    start();
  }
  function receive(data){
    if(match&&!opponent)return;
    if(!data)return choose('You’re offline. Practise against the CPU.');
    lastSeen=performance.now();
    if(data.op==='start'&&waiting)start(data);
    else if(data.op==='frame'&&opponent)match.receive(data);
    else if(data.op==='end'&&(waiting||opponent&&match.state.phase!=='over'))choose(data.reason);
  }
  if(onlineGames.id){
    options=document.createElement('div');
    options.id='tt-options';
    options.innerHTML=`
      <strong>Table tennis</strong><p role="status"></p>
      <div>
        <button type="button" id="tt-find"><kbd>P</kbd><span>Find player</span></button>
        <button type="button" id="tt-solo"><kbd>Space</kbd>Play CPU</button>
      </div>`;
    write(options.querySelector('strong'),tableNames[index]);
    hud.append(options);
    $('tt-find').onclick=find;
    $('tt-solo').onclick=solo;
    unsubscribe=onlineGames.on('tennis',receive);
    choose();
  }else start();

  function update(dt){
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
    if(!match||!guide.hidden&&!opponent)return;
    // A guide pauses a solo match. A live opponent keeps playing.
    match.update(dt,guide.hidden?keys:null);
    view.update(dt);
    const s=match.state;
    if(s.phase==='over')guide.hidden=true;
    if(finish.update(s))return;
    for(let i=0;i<2;i++){
      const row=score.children[i+1];
      row.classList.toggle('serving',s.server===i);
      write(row.lastElementChild,s.score[i]);
    }
    write(score.querySelector('small'),muted?'Muted':Math.min(...s.score)>=10?'Win by 2':'To 11');
    const [label,detail]=message(s);
    write(call.firstElementChild,label);
    write(call.lastElementChild,detail);
    call.classList.toggle('hit',s.canHit&&!s.queued);
  }
  update(0);
  return {
    kind:'tableTennis',update,
    get match(){return match},get opponent(){return opponent},get side(){return side},
    aim(dx,dz){if(guide.hidden)match?.aim(dx*.28,dz*.17)},
    press(code){
      const basic=code==='Space'||code==='Mouse0';
      if(!match){
        if(code==='KeyP')find();
        else if(code==='Space')solo();
      }else if(opponent&&match.state.phase==='over'){
        if(basic)find();
      }else if(code==='KeyH')showGuide(guide.hidden);
      else if(!guide.hidden){
        if(basic||code==='Enter'||code==='NumpadEnter')showGuide(false);
      }else if(code==='KeyB')muted=!muted;
      else if(basic)match.hit();
      else if(match.state.phase==='live'&&(code==='KeyQ'||code==='KeyX'))match.hit(code==='KeyQ'?'topspin':'slice');
    },
    stop(){
      unsubscribe?.();
      if(waiting||opponent)send({op:'leave'});
      reset();
      options?.remove();
      write(away,'CPU');
      hud.hidden=true;
      help.onclick=resume.onclick=null;
      hud.parentElement.classList.remove('playing-table-tennis');
    }
  };
}
