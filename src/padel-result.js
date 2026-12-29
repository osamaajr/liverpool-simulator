const $=id=>document.getElementById(id);
const colours=['#e4ff4a','#ffffff','#59e6ff','#31e8bc','#ff9566','#ffce36'];

// Two sprays from behind the rackets, leaving the centre clear for play.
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

// The banner outlives the camera move. Release the match objects when
// the fade finishes, including if the player leaves or starts a rematch.
export function padelResult(court,score,transition){
  const overlay=$('padel-result'),burst=$('padel-burst');
  const won=score.winner===1,quick=score.quick;
  const tally=quick?score.points:score.sets;
  const detail=quick?'Tie-break':'Sets   '+score.history.join('   ·   ');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  $('padel-court').textContent='COURT 0'+court.number;
  $('padel-outcome').textContent=won?'WON!':'LOST';
  $('padel-tally').textContent=tally.join(' – ');
  $('padel-sets').textContent=detail;
  overlay.querySelector('.padel-announcement').textContent=
    'Padel. You '+(won?'won!':'lost.')+' Your team '+tally[0]+', opponents '+tally[1]+'. '+detail;
  overlay.classList.toggle('lost',!won);
  overlay.classList.remove('departing');
  overlay.hidden=false;
  if(won&&!reduced)celebrate(burst);

  let age=0,near=6.25;
  function clear(){
    transition?.(1);
    transition=null;
    overlay.hidden=true;
    burst.replaceChildren();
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
