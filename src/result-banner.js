const $=id=>document.getElementById(id);
const colours=['#e4ff4a','#ffffff','#59e6ff','#31e8bc','#ff9566','#ffce36'];

// Two sprays from behind the artwork, leaving the centre clear for play.
function celebrate(burst){
  const origin=Math.min(innerWidth*.31,innerHeight*.26,240);
  for(let i=0;i<72;i++){
    const piece=document.createElement('i');
    piece.style.background=colours[i%colours.length];
    burst.append(piece);
    const side=i<36?-1:1,dx=(Math.random()*.38-.05)*innerWidth;
    const rise=(.14+Math.random()*.64)*innerHeight;
    const spin=Math.random()*1080-540,scale=.6+Math.random()*.6;
    const frames=Array.from({length:11},(_,j)=>{
      const t=j/10;
      const x=side*(origin+dx*t*(2-t))+13*Math.sin(i+10*t);
      const y=innerHeight*t*t-rise*t;
      return {opacity:Math.min(1,4*(1-t)),
        transform:`translate(${x}px,${y}px) rotate(${spin*t}deg) rotateX(${i+840*t}deg) scale(${scale})`};
    });
    piece.animate(frames,{duration:1750+Math.random()*850,delay:190+Math.random()*290,fill:'both'})
      .onfinish=()=>piece.remove();
  }
}

// Keep the score and artwork together for the lifetime of the result.
// Padel fades during free roam. The other courts wait for a rematch.
export function showResult(sport,{won,name,mode,tally,home='Your team',away='Opponents',detail,action}){
  const overlay=$('match-result'),burst=$('match-burst');
  const gym=sport==='strength';
  const words=gym?(won?['New','best!']:['Set','over']):['You',won?'won!':'lost'];
  overlay.dataset.sport=sport;
  overlay.classList.toggle('lost',!won);
  overlay.classList.remove('departing');
  $('match-sport').textContent=name.toUpperCase();
  $('match-mode').textContent=mode.toUpperCase();
  $('match-lead').textContent=words[0].toUpperCase()+' ';
  $('match-outcome').textContent=words[1].toUpperCase();
  $('match-home').textContent=home;
  $('match-away').textContent=away;
  $('match-tally').textContent=tally;
  $('match-detail').textContent=detail;
  $('match-action').textContent=action??'';
  $('match-announcement').textContent=[name+' '+mode,words.join(' '),home+' '+tally+' '+away,detail,action].filter(Boolean).join('. ');
  burst.replaceChildren();
  overlay.hidden=false;
  if(won&&!matchMedia('(prefers-reduced-motion: reduce)').matches)celebrate(burst);
  return overlay;
}

export function clearResult(sport){
  const overlay=$('match-result');
  if(overlay.dataset.sport!==sport)return;
  overlay.hidden=true;
  delete overlay.dataset.sport;
  $('match-burst').replaceChildren();
}

// A finished match continues to render its players until Space, Hit or E.
// Trigger the entrance and confetti once, even if the player waits.
export function courtFinish(sport,hud){
  const singles=sport==='tableTennis';
  let showing=false;
  function clear(){
    if(!showing)return;
    showing=false;
    hud.classList.remove('finished');
    clearResult(sport);
  }
  function update(state){
    if(state.phase!=='over'){
      clear();
      return false;
    }
    if(!showing){
      showing=true;
      hud.classList.add('finished');
      const goal=state.goal??11;
      showResult(sport,{
        won:state.winner===0,name:singles?'Table':'Beach',mode:singles?'Tennis':'Volleyball',
        home:singles?'You':'Your team',away:singles?(state.opponent??'CPU'):'CPU duo',
        tally:state.score.join(' – '),
        detail:(singles?'Singles':'Doubles')+'  ·  '+(Math.max(...state.score)>goal?'Win by two':'First to '+goal),
        action:hud.parentElement.classList.contains('touch')?'Hit to play again  ·  Leave to exit':'Space to play again  ·  E to leave'
      });
    }
    return true;
  }
  return {update,clear};
}
