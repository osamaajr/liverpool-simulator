import {showResult,clearResult} from './result-banner.js';

// The banner outlives the camera move. Release the match objects when
// the fade finishes, including if the player leaves or starts a rematch.
export function padelResult(court,score,transition){
  const {quick}=score;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const overlay=showResult('padel',{
    won:score.winner===1,name:'Padel',mode:'Court 0'+court.number,
    tally:(quick?score.points:score.sets).join(' – '),
    detail:quick?'Tie-break':'Sets   '+score.history.join('   ·   ')
  });

  let age=0,near=6.25;
  function clear(){
    transition?.(1);
    transition=null;
    clearResult('padel');
  }
  function update(dt,firstPerson){
    age+=dt;
    if(transition){
      const t=reduced||firstPerson?1:Math.min(1,age/1.28);
      transition(t);
      // Keep the trees behind the back glass out of the descending lens.
      near=.09+6.16*(1-t*t*(3-2*t));
      if(t===1)transition=null;
    }
    if(age>=5.2)overlay.classList.add('departing');
    return age>=5.6;
  }
  return {court,quick,update,clear,get near(){return near}};
}
