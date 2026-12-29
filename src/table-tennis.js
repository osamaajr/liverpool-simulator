import {courtFinish} from './result-banner.js';
import {tableTennisMatch} from './table-tennis-match.js';
import {tableTennisView} from './table-tennis-view.js';

const $=id=>document.getElementById(id);
function write(el,value){
  if(el.textContent!==String(value))el.textContent=value;
}

function message({phase,winner,score,reason,server,receiver,shots,canHit,queued}){
  if(phase==='point')return [winner===null?'Let':winner===0?'Your point':'CPU point',
    winner===null?'Replay serve':reason+'  ·  '+shots+(shots===1?' shot':' shots')];
  if(phase==='ready'){
    if(server===1)return ['CPU serving','Watch for the bounce'];
    return ['Your serve','Mouse or WASD to aim  ·  Space or click to serve'];
  }
  if(phase==='toss')return [server===0?'Serving':'CPU serving','First to 11  ·  Win by two'];
  if(receiver===1)return ['Rally  ·  '+shots,score[0]>=10&&score[1]>=10?'Win by two':'Watch your opponent'];
  if(queued)return [{drive:'Drive',topspin:'Topspin',slice:'Slice'}[queued],'Shot ready'];
  return [canHit?'Hit now':'Get ready','Space  Drive     Q  Topspin     X  Slice'];
}

export function tableTennis(table,avatar,camera,pos,st,buildings,keys,audio){
  let muted=false;
  const match=tableTennisMatch(Math.random,(cue,ball,pitch)=>{
    if(!muted)audio?.hit('sports',cue,(cue==='bat'?.33:.22)*(ball.z<0?.8:1),pitch,ball.x*.42);
  });
  const view=tableTennisView(table,avatar,camera,pos,st,buildings,match);
  const hud=$('table-tennis'),guide=$('tt-guide'),call=$('tt-call'),score=$('tt-score');
  const help=$('tt-keys').querySelector('button'),resume=guide.querySelector('button');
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
  function update(dt){
    if(!guide.hidden)return;
    match.update(dt,keys);
    view.update(dt);
    const s=match.state;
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
    aim(dx,dz){if(guide.hidden)match.aim(dx*.28,dz*.17)},
    press(code){
      const basic=code==='Space'||code==='Mouse0';
      if(code==='KeyH')showGuide(guide.hidden);
      else if(!guide.hidden){
        if(basic||code==='Enter'||code==='NumpadEnter')showGuide(false);
      }else if(code==='KeyB')muted=!muted;
      else if(basic)match.hit();
      else if(match.state.phase==='live'&&(code==='KeyQ'||code==='KeyX'))match.hit(code==='KeyQ'?'topspin':'slice');
    },
    stop(){
      finish.clear();
      guide.hidden=hud.hidden=true;
      help.onclick=resume.onclick=null;
      hud.parentElement.classList.remove('playing-table-tennis');
      view.dispose();
    }
  };
}
