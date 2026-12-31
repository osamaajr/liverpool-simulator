// Court-specific IDs keep the touch controls and keyboard focus scoped to
// the current sport. Help and score overlays stay hidden until a match starts.
export function courtOptions(hud,prefix,title,find,solo){
  const panel=document.createElement('div');
  panel.id=prefix+'-options';
  panel.className='court-options';
  panel.innerHTML=`
    <strong></strong><p role="status"></p>
    <div>
      <button type="button"><kbd>P</kbd><span>Find player</span></button>
      <button type="button"><kbd>Space</kbd>Play CPU</button>
    </div>`;
  panel.querySelector('strong').textContent=title;
  const [online,cpu]=panel.querySelectorAll('button');
  online.id=prefix+'-find';
  cpu.id=prefix+'-solo';
  online.onclick=find;
  cpu.onclick=solo;
  hud.append(panel);
  return {
    show(note,enabled,waiting=false){
      panel.hidden=false;
      panel.querySelector('p').textContent=note;
      online.hidden=!enabled;
      online.lastElementChild.textContent=waiting?'Cancel':'Find player';
      online.blur();
    },
    hide(){panel.hidden=true},
    remove(){panel.remove()}
  };
}
