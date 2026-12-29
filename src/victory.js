import {clock} from './race-match.js';

const colours=['#ffca25','#fff1a4','#ff773b','#ff4677','#22e6fb','#51ffc1','#ffffff'];

export function victoryBanner(){
  const $=id=>document.getElementById(id);
  const overlay=$('victory'),canvas=$('confetti');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let race=null,age=0,pieces=[];

  // Two bursts from the sidelines. Launch velocities use viewport units
  // so the arc survives a resize. Keep the paper itself in screen pixels.
  function launch(){
    const rand=Math.random;
    pieces=Array.from({length:168},(_,i)=>({
      side:i%2?1:-1,delay:(i%3===0?.35:0)+rand()*.14,
      vx:.14+rand()*1.11,vy:1.48+rand()*1.42,
      spin:rand()*8-4,phase:rand()*Math.PI*2,
      w:5+rand()*5,h:7+rand()*11,colour:colours[i%colours.length]
    }));
  }
  function stopConfetti(){
    if(!pieces.length)return;
    pieces=[];
    canvas.width=canvas.height=0;
  }
  function draw(){
    if(!pieces.length)return;
    if(reduced.matches||age>=3.1){stopConfetti();return}
    const ctx=canvas.getContext('2d');
    if(!ctx){stopConfetti();return}
    const w=innerWidth,h=innerHeight;
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
    ctx.resetTransform();
    ctx.clearRect(0,0,w,h);
    ctx.globalAlpha=Math.min(1,(3.1-age)*2);
    for(const p of pieces){
      const t=age+.09-p.delay;
      if(t<0)continue;
      const flight=(1-Math.exp(-1.6*t))/1.6;
      const angle=p.phase+p.spin*t;
      const x=w*((p.side>0?0:1)+p.side*(p.vx*flight-.015))+14*Math.sin(angle*2);
      const y=h*(.68-p.vy*flight+.26*t*t)+9*Math.sin(angle*3);
      if(y<-20||y>h+20)continue;
      const c=Math.cos(angle),s=Math.sin(angle);
      ctx.setTransform(c,s,-s,c,x,y);
      ctx.fillStyle=p.colour;
      const height=p.h*Math.cos(p.phase+10*t);
      ctx.fillRect(-p.w/2,-height/2,p.w,height);
    }
  }
  function show(match,best){
    race=match;
    age=0;
    const {result,track,cpu}=match,gap=track.length-cpu.distance;
    const {won,time}=result,sprint=match.kind==='sprint';
    const dnf=time===null;
    overlay.classList.toggle('lost',!won);
    overlay.classList.toggle('sprint',sprint);
    $('win-outcome').textContent=won?'WON!':'LOST';
    overlay.querySelector('.win-label').textContent=won?'You won!':'You lost.';
    $('win-event').textContent=track.name+'  ·  '+(sprint?track.direction+'  ·  ':'')+match.pace.name;
    $('win-time').textContent=dnf?Math.floor(match.distance)+' m · DNF':clock(time);
    const rival=match.pace.online?match.pace.name:'CPU';
    $('win-gap').textContent=won?(gap<1?'Photo finish':Math.round(gap)+' m ahead'):rival+' '+clock(result.cpu);
    $('win-best').textContent=dnf?'':best===null?'Personal best':
      time<best?'New best  −'+clock(best-time):'Best '+clock(best);
    $('win-tracks').querySelector('span').textContent=sprint?'Sprint options':'Change track';
    overlay.classList.remove('departing');
    overlay.hidden=false;
    if(won&&!reduced.matches){launch();draw()}
    else stopConfetti();
  }
  function clear(){
    if(!race)return;
    race=null;
    overlay.hidden=true;
    stopConfetti();
  }
  function update(dt){
    if(!race)return;
    age+=dt;
    if(age>=5.6){clear();return}
    if(age>=5.2)overlay.classList.add('departing');
    draw();
  }
  return {show,clear,update,get race(){return race}};
}
