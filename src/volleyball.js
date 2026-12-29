import {volleyballMatch} from './volleyball-match.js';
import {volleyballView} from './volleyball-view.js';

const $=id=>document.getElementById(id);
function write(el,text){
  if(el.textContent!==String(text))el.textContent=text;
}

function message(s,touch){
  const {phase,server,receiver,action,contacts}=s;
  const hit=touch?'Tap Hit':'Space or click';
  if(phase==='point')return [s.winner===0?'Your point':'CPU point',
    s.reason+'  ·  '+contacts+(contacts===1?' touch':' touches')];
  if(phase==='ready'||phase==='toss'){
    if(!server)return phase==='ready'?['Your serve',hit+' to serve']:['Serving','Aim for open sand'];
    return [server===1?'Partner serving':'CPU serving','Watch the ball'];
  }
  if(s.feedback&&s.time<s.feedbackUntil)return [s.feedback,'Watch the timing bar'];
  if(receiver>=2)return [{dig:'CPU receiving',set:'CPU setting',attack:'CPU attacking'}[action],
    'Cover your side'];
  if(receiver===1)return [{dig:'Partner receiving',set:'Partner setting',attack:'Partner attacking'}[action],
    action==='set'?'Line up your attack':'Get ready'];
  const verb={dig:'Dig',set:'Set',attack:'Attack'}[action];
  if(s.queued)return [s.queued==='tip'?'Tip ready':s.queued==='spike'?'Spike ready':verb+' ready','Watch the ball'];
  if(s.canHit)return [verb+' now',hit];
  return ['Get ready to '+verb.toLowerCase(),action==='attack'?'Aim at open sand':'Wait for green'];
}

export function volleyball(pitch,avatar,camera,pos,st,buildings,keys,audio){
  const hud=$('volleyball'),score=$('vb-score'),guide=$('vb-guide'),call=$('vb-call');
  const help=$('vb-help'),resume=$('vb-resume'),result=$('vb-result'),meter=$('vb-timing');
  const length=$('vb-length');
  const touch=hud.parentElement.classList.contains('touch');
  let muted=false;
  const match=volleyballMatch(Math.random,(kind,ball)=>{
    if(muted)return;
    const cue=kind==='mesh'||kind==='sand'?kind:'volley';
    const pitch={dig:.92,set:1.23,serve:1.04,spike:1.11,tip:1.28}[kind]??1;
    const gain={dig:.24,set:.15,serve:.28,spike:.34,tip:.19,sand:.32,mesh:.21}[kind];
    audio?.hit('sports',cue,gain*(ball.z<0?.78:1),pitch,ball.x*.14);
  });
  const view=volleyballView(pitch,avatar,camera,pos,st,buildings,match);
  const s=match.state;
  hud.hidden=false;
  hud.parentElement.classList.add('playing-volleyball');
  function displayLength(){
    write($('vb-goal'),s.goal);
    write(length,'Switch to '+(s.goal===7?21:7)+' points');
    length.hidden=s.started;
  }
  length.onclick=()=>{match.toggleLength();displayLength()};
  function showGuide(open){
    keys.clear();
    guide.hidden=!open;
    if(open){displayLength();guide.scrollTop=0;guide.focus({preventScroll:true})}
    else resume.blur();
  }
  help.onclick=()=>showGuide(true);
  resume.onclick=()=>showGuide(false);
  function update(dt){
    if(!guide.hidden)return;
    match.update(dt,keys);
    view.update(dt);
    const over=s.phase==='over';
    result.hidden=!over;
    call.hidden=score.hidden=over;
    $('vb-keys').hidden=over;
    if(over){
      const win=s.winner===0;
      result.classList.toggle('lost',!win);
      write($('vb-outcome'),win?'You won!':'You lost');
      write($('vb-tally'),s.score.join(' – '));
      write($('vb-again'),touch?'Hit to play again':'Space to play again   ·   E to leave');
      return;
    }
    for(let i=0;i<2;i++){
      const row=score.children[i+1];
      row.classList.toggle('serving',s.phase!=='point'&&Math.floor(s.server/2)===i);
      write(row.lastElementChild,s.score[i]);
    }
    write($('vb-rule'),muted?'Muted':Math.min(...s.score)>=s.goal-1?'Win by 2':'To '+s.goal);
    const [title,detail]=message(s,touch);
    write(call.children[0],title);
    write(call.children[1],detail);
    call.classList.toggle('hit',s.canHit&&!s.queued);
    call.classList.toggle('point',s.phase==='point');
    meter.hidden=s.phase!=='live'||s.receiver!==0;
    if(!meter.hidden)meter.firstElementChild.style.transform='scaleX('+Math.max(0,Math.min(1,s.remaining))+')';
    $('vb-format').hidden=s.started;
  }
  update(0);
  return {
    kind:'volleyball',update,
    aim(dx,dz){if(guide.hidden)match.aim(dx,dz)},
    press(code){
      const hit=code==='Space'||code==='Mouse0';
      if(code==='KeyH')showGuide(guide.hidden);
      else if(!guide.hidden){
        if(hit||code==='Enter'||code==='NumpadEnter')showGuide(false);
      }else if(code==='KeyB')muted=!muted;
      else if(code==='KeyT')match.toggleLength();
      else if(hit)match.hit();
      else if((code==='KeyQ'||code==='KeyX')&&s.phase==='live'&&s.action==='attack')match.hit(code==='KeyQ'?'tip':'spike');
    },
    stop(){
      guide.hidden=hud.hidden=true;
      help.onclick=resume.onclick=length.onclick=null;
      hud.parentElement.classList.remove('playing-volleyball');
      view.dispose();
    }
  };
}
