import {padelMatch} from './padel-match.js';
import {padelView} from './padel-view.js';
import {padelSound} from './padel-sound.js';

const $=id=>document.getElementById(id);
let showIntro=true;
function write(el,value){
  if(el.textContent!==String(value))el.textContent=value;
}
function call(state,ball){
  const {phase,server,receiver,score,reason,lastWinner,second,shots,choice}=state;
  if(phase==='over')return [score.winner===1?'You won':'Opponents won',
    (score.quick?score.points.join('–'):score.history.join('  '))+' · Space to replay'];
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
  const sound=padelSound(audio),match=padelMatch(Math.random,sound.play);
  const view=padelView(court,avatar,camera,pos,st,buildings,match);
  const hud=$('padel'),board=$('padel-score'),format=$('padel-format'),meter=$('padel-power');
  const rows=[$('padel-home'),$('padel-away')],message=$('padel-call');
  const guide=$('padel-guide'),help=$('padel-help'),resume=$('padel-continue');
  let muteUntil=-1,muted=false;
  write($('court-number'),'Padel  /  0'+court.number);
  hud.parentElement.classList.add('playing-padel');
  hud.hidden=false;
  function showGuide(open){
    keys.clear();
    guide.hidden=!open;
    if(open){
      guide.scrollTop=0;
      guide.focus({preventScroll:true});
    }else showIntro=false;
  }
  help.onclick=()=>showGuide(true);
  resume.onclick=()=>showGuide(false);
  function update(dt){
    if(!guide.hidden)return;
    match.update(dt,keys);
    const state=match.state;
    view.update(dt,state);
    sound.footwork(dt,match.players,state.phase);
    const {score,phase,server,started,charge}=state;
    const points=score.labels();
    board.classList.toggle('quick',score.quick);
    rows.forEach(({children},i)=>{
      children[0].classList.toggle('serving',!score.winner&&Math.floor(server/2)===i);
      write(children[1],score.sets[i]);
      write(children[2],score.games[i]);
      write(children[3],points[i]);
    });
    const mode=score.tiebreak?'Tie-break to 7':'Best of 3 sets';
    write(format,state.time<muteUntil?(muted?'Court sound off':'Court sound on'):
      !started?mode+' · T for '+(score.quick?'full match':'tie-break'):
      score.history.length&&phase!=='over'?score.history.join('   ')+'  /  '+mode:mode);
    const [title,detail]=call(state,match.ball);
    write(message.children[0],title);
    write(message.children[1],detail);
    meter.hidden=!charge;
    if(charge){
      meter.firstElementChild.style.transform='scaleX('+charge+')';
      meter.firstElementChild.style.background=charge>.86?'#ff9052':'var(--aqua)';
    }
  }
  // Set up the court camera and player positions before freezing the first serve.
  update(0);
  if(showIntro)showGuide(true);
  return {
    kind:'padel',update,release:match.release,cancel:match.cancel,
    aim(x,z){if(guide.hidden)match.aim(x,z)},
    press(code){
      if(code==='KeyH')showGuide(guide.hidden);
      else if(!guide.hidden){
        // With pointer lock, even a click on Continue goes to the game canvas.
        if(['Enter','NumpadEnter','Space','Mouse0'].includes(code))showGuide(false);
      }
      else if(code==='KeyB'){muted=sound.toggle();muteUntil=match.state.time+1.5}
      else match.press(code);
    },
    stop(){
      guide.hidden=true;
      help.onclick=resume.onclick=null;
      hud.hidden=true;
      hud.parentElement.classList.remove('playing-padel');
      view.dispose();
    }
  };
}
