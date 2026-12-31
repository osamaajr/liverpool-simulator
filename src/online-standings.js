import {boards,countsWins,formatScore} from './online-boards.js';
import {onlineGames} from './online-games.js';

const $=id=>document.getElementById(id);
export function standings(panel){
  const section=document.createElement('section');
  section.hidden=true;
  section.id='standings';
  section.innerHTML=`
    <div class="score-tools">
      <select id="score-event" aria-label="Leaderboard"></select>
      <button id="score-refresh" aria-label="Refresh leaderboard">Refresh</button>
    </div>
    <p id="score-status" role="status"></p>
    <ol id="score-list" aria-label="Top ten"></ol>
    <p id="score-info">Online matches only. Your results stay linked to this browser.</p>
    <button id="back-chat">Back to chat</button>`;
  panel.append(section);
  const select=$('score-event'),list=$('score-list'),status=$('score-status');
  for(const [key,label] of boards)select.add(new Option(label,key));
  let request,timeout;
  function stop(){
    clearTimeout(request);
    clearTimeout(timeout);
  }
  function fail(){
    status.textContent='Scores unavailable. Try refreshing.';
  }
  function load(delay=0){
    stop();
    list.replaceChildren();
    status.textContent='Loading rankings…';
    request=setTimeout(()=>{
      if(!onlineGames.send('boards',{board:select.value}))return fail();
      timeout=setTimeout(fail,6000);
    },delay);
  }
  onlineGames.on('boards',result=>{
    if(!result||section.hidden)return;
    if(result.retry)return load(250);
    if(result.error){stop();fail();return}
    if(result.board!==select.value||!Array.isArray(result.leaders))return;
    stop();
    list.replaceChildren();
    const format=value=>formatScore(result.board,value);
    const rows=result.leaders.slice(0,10);
    status.textContent=result.personal?'You · '+format(result.personal):
      rows.length?(countsWins(result.board)?'Top 10 · Win a match to rank.':'Top 10 · Finish an online race to rank.'):
      (countsWins(result.board)?'Win the first match to claim the top spot.':'Set the first time on this course.');
    let previous,rank;
    rows.forEach(({guest,score,mine},i)=>{
      if(!/^[a-f0-9]{8}$/.test(guest)||!Number.isFinite(score))return;
      if(score!==previous)rank=i+1;
      previous=score;
      const row=document.createElement('li');
      const position=document.createElement('b'),name=document.createElement('span'),value=document.createElement('strong');
      position.textContent=rank;
      const label=document.createElement('bdi');
      label.textContent=onlineGames.label(guest);
      name.append(label,mine?' · You':'');
      if(mine)row.classList.add('mine');
      value.textContent=format(score);
      row.append(position,name,value);
      list.append(row);
    });
  });
  select.onchange=()=>load(120);
  $('score-refresh').onclick=()=>load();
  return {
    show(){
      section.hidden=false;
      select.focus();
      load();
    },
    hide(){
      section.hidden=true;
      stop();
      list.replaceChildren();
    }
  };
}
