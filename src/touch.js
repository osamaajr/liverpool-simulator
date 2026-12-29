// The outer ring holds sprint. A radial dead zone and 8 sectors keep
// movement identical to keyboard input, including diagonal speed.
export function stickKeys(x,y) {
  const r=Math.hypot(x,y), keys=[];
  if(r<.18)return keys;
  const cutoff=r*Math.sin(Math.PI/8);
  if(Math.abs(x)>cutoff)keys.push(x<0?'KeyA':'KeyD');
  if(Math.abs(y)>cutoff)keys.push(y<0?'KeyW':'KeyS');
  if(r>=.85)keys.push('ShiftLeft');
  return keys;
}

export function touchControls(canvas,player,openMap,pause) {
  if(!matchMedia('(pointer: coarse)').matches)return null;
  const root=document.getElementById('touch-controls');
  const stick=document.getElementById('touch-stick');
  const buttons=root.querySelectorAll('[data-key]');
  root.hidden=false;
  root.parentElement.classList.add('touch');
  document.getElementById('touch-map').onclick=openMap;
  document.getElementById('touch-pause').onclick=pause;

  // Capture each finger independently. Cancellation, tab changes and
  // opening menus must all release the same actions as lifting a finger.
  const held=new Map();
  function track(target,start,move,end) {
    target.addEventListener('pointerdown',e=>{
      if(e.pointerType==='mouse'&&target===canvas)return;
      if(held.has(target)||root.parentElement.hidden)return;
      e.preventDefault();
      target.setPointerCapture(e.pointerId);
      held.set(target,{id:e.pointerId,end});
      start(e);
    });
    if(move)target.addEventListener('pointermove',e=>{
      if(held.get(target)?.id===e.pointerId)move(e);
    });
    function up(e) {
      if(held.get(target)?.id!==e.pointerId)return;
      held.delete(target);
      end();
    }
    for(const type of ['pointerup','pointercancel','lostpointercapture'])target.addEventListener(type,up);
  }
  function reset() {
    for(const {end} of held.values())end();
    held.clear();
  }
  let originX,originY,radius,keys=[];
  function steer(next) {
    for(const code of keys)if(!next.includes(code))player.release(code);
    for(const code of next)if(!keys.includes(code))player.press(code);
    keys=next;
  }
  function drag(e) {
    const x=e.clientX-originX,y=e.clientY-originY;
    // Full throttle should not also trigger the performance car button.
    const next=stickKeys(x/radius,y/radius);
    steer(player.drivenCar?.shiftAction?next.filter(key=>key!=='ShiftLeft'):next);
    const scale=.62*radius/Math.max(radius,Math.hypot(x,y));
    stick.firstElementChild.style.transform='translate('+x*scale+'px,'+y*scale+'px)';
  }
  track(stick,e=>{
    const bounds=stick.getBoundingClientRect();
    radius=bounds.width/2;
    originX=bounds.left+radius;
    originY=bounds.top+radius;
    drag(e);
  },drag,()=>{
    steer([]);
    stick.firstElementChild.style.transform='';
  });
  let lastX,lastY;
  track(canvas,e=>{lastX=e.clientX;lastY=e.clientY},e=>{
    player.turn(e.clientX-lastX,e.clientY-lastY);
    lastX=e.clientX;lastY=e.clientY;
  },()=>{});
  for(const button of buttons) {
    const key=button.dataset.key;
    track(button,()=>player.press(key),null,()=>player.release(key));
    button.onclick=e=>{
      if(e.detail===0){player.press(key);player.release(key)}
    };
  }

  function update(verb) {
    const {activity}=player.state;
    const volley=activity==='volleyball';
    const court=activity==='padel'||activity==='tableTennis'||volley;
    const tap=activity==='workout'||activity==='sprint';
    const riding=['bike','car','scooter'].includes(activity);
    const passenger=activity==='passenger';
    const labels={
      KeyC:(!activity||riding||passenger)&&'View',
      KeyE:activity?'Leave':verb&&'Use',
      ShiftRight:player.drivenCar?.shiftAction==='drift'?'Drift':player.drivenCar?.shiftAction==='pops'&&'Pops',
      KeyR:player.effort?.failed?'Retry':player.race&&riding&&'Reset',
      KeyH:riding?'Horn':court&&'Help',
      KeyL:player.drivenCar?.response&&'Lights',
      KeyQ:court&&(volley?'Tip':activity==='padel'?'Lob':'Spin'),
      KeyX:court&&(volley?'Spike':'Slice'),
      Space:court?'Hit':player.effort?.failed?false:tap?'Tap':activity==='car'||activity==='bike'?'Brake':!activity&&'Jump'
    };
    if(stick.hidden!==(tap||passenger))stick.hidden=tap||passenger;
    for(const button of buttons) {
      const label=labels[button.dataset.key];
      if(button.hidden!==!label)button.hidden=!label;
      if(label&&button.textContent!==label)button.textContent=label;
    }
  }
  return {reset,update};
}
