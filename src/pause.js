import {icon} from './studio-icons.js';
import {volumes} from './audio-mixer.js';

const $=id=>document.getElementById(id);
const key='liverpool-simulator.settings.v1';
const defaults={sensitivity:100,fov:62,quality:'auto',invert:false,minimap:true,hints:true,night:false};
const audioDefaults={...volumes,muted:false};

export function loadSettings(){
  const result={...defaults,...audioDefaults};
  try{
    const saved=JSON.parse(localStorage.getItem(key));
    if(saved&&typeof saved==='object'){
      for(const name of ['invert','minimap','hints','muted','night']){
        if(typeof saved[name]==='boolean')result[name]=saved[name];
      }
      for(const name of Object.keys(volumes)){
        const level=saved[name];
        if(Number.isInteger(level)&&level>=0&&level<=100)result[name]=level;
      }
      if(['auto','fast','high'].includes(saved.quality))result.quality=saved.quality;
      if(Number.isInteger(saved.sensitivity)&&saved.sensitivity%5===0&&saved.sensitivity>=25&&saved.sensitivity<=200)
        result.sensitivity=saved.sensitivity;
      if(Number.isInteger(saved.fov)&&saved.fov>=50&&saved.fov<=90)result.fov=saved.fov;
    }
  }catch{ /* Storage can be unavailable in private windows. */ }
  return result;
}

const bindings={
  walk:[
    ['Move','W A S D'],['Run','Shift'],['Jump','Space'],['Look around','Mouse / drag'],
    ['Turn camera','Q / X'],['Switch view','C'],['Sit, stand or ride','E'],
    ['Switch character','V'],['Character studio','U'],['Campus map','M'],['Return to Quadrangle','R']
  ],
  ride:[
    ['Get in or out','E'],['Accelerate or pedal','W'],['Steer','A / D'],
    ['Brake','Space'],['Reverse car / push bike back','S'],['Sprint on a bike','Shift'],
    ['Ride a scooter','W A S D'],['Boost on a scooter','Shift'],['Look around','Mouse / drag'],
    ['Horn or bell','H'],['Find a car or bike','M']
  ],
  padel:[
    ['Join or leave','E'],['How to play','H'],['Move','W A S D'],['Sprint','Shift'],['Aim','Mouse / arrows'],
    ['Serve or hit','Space / click'],['Lob','Q'],['Slice or bandeja','X'],
    ['Add power','Hold shot'],['Change format before play','T'],['Toggle court sound','B']
  ],
  fly:[
    ['Fly or drop here','F'],['Move','W A S D'],['Look around','Mouse / drag'],
    ['Rise','Space'],['Descend','C'],['Adjust speed','Wheel'],['Boost','Shift'],
    ['Campus map','M'],['Return to Quadrangle','R']
  ]
};

export function pauseMenu({settings,apply,play,openMap,customize,title,localDev}){
  const dialog=$('pause'),actions=$('pause-actions'),options=$('preferences'),controls=$('bindings');
  const audio=$('audio-options');
  const modes=controls.querySelectorAll('[data-mode]');
  let mode;
  for(const b of dialog.querySelectorAll('[data-symbol]'))b.prepend(icon(b.dataset.symbol));
  for(const id of ['pause-controls','pause-settings','pause-audio'])$(id).append(icon('next'));

  function refresh(){
    for(const el of dialog.querySelectorAll('input')){
      if(el.type==='radio')el.checked=settings.quality===el.value;
      else if(el.type==='checkbox')el.checked=settings[el.id];
      else{
        el.value=settings[el.id];
        el.style.setProperty('--fill',100*(el.valueAsNumber-el.min)/(el.max-el.min)+'%');
        const text=el.value+(el.id==='fov'?'°':'%');
        el.previousElementSibling.value=text;
        el.setAttribute('aria-valuetext',text);
      }
    }
    $('help').hidden=!settings.hints;
    $('map').hidden=!settings.minimap;
  }
  function save(){
    refresh();
    apply();
    try{
      localStorage.setItem(key,JSON.stringify(settings));
      $('session-only').hidden=true;
    }catch{$('session-only').hidden=false}
  }
  refresh();
  options.oninput=audio.oninput=({target:el})=>{
    if(el.type==='radio')settings.quality=el.value;
    else settings[el.id]=el.type==='checkbox'?el.checked:el.valueAsNumber;
    save();
  };
  $('defaults').onclick=()=>{Object.assign(settings,defaults);save()};
  $('audio-defaults').onclick=()=>{Object.assign(settings,audioDefaults);save()};

  function showKeys(which){
    for(const button of modes)button.setAttribute('aria-pressed',button.dataset.mode===which);
    $('shortcuts').replaceChildren();
    for(const [description,keys] of [...bindings[which],['Day / night','N']]){
      const dt=document.createElement('dt'),dd=document.createElement('dd'),kbd=document.createElement('kbd');
      dt.textContent=description;kbd.textContent=keys;
      dd.append(kbd);$('shortcuts').append(dt,dd);
    }
  }
  for(const button of modes){
    button.hidden=button.dataset.mode==='fly'&&!localDev;
    button.onclick=()=>showKeys(button.dataset.mode);
  }

  function panel(name,focus){
    $('pause-title').textContent=name;
    options.hidden=name!=='Settings';
    audio.hidden=name!=='Audio';
    controls.hidden=name!=='Controls';
    actions.hidden=name!=='Paused';
    $('pause-back').hidden=!actions.hidden;
    $('defaults').hidden=options.hidden;
    $('audio-defaults').hidden=audio.hidden;
    if(!dialog.open)dialog.showModal();
    dialog.scrollTop=0;
    $(focus).focus({preventScroll:true});
  }
  function back(){
    if(!actions.hidden)play();
    else panel('Paused',!audio.hidden?'pause-audio':options.hidden?'pause-controls':'pause-settings');
  }
  $('resume').onclick=play;
  $('pause-map').onclick=openMap;
  $('pause-studio').onclick=customize;
  $('pause-main').onclick=title;
  $('pause-settings').onclick=()=>panel('Settings','pause-title');
  $('pause-audio').onclick=()=>panel('Audio','pause-title');
  $('pause-controls').onclick=()=>{showKeys(mode);panel('Controls','pause-title')};
  $('pause-return').onclick=back;
  dialog.oncancel=e=>{e.preventDefault();back()};
  dialog.onkeydown=e=>{
    if(e.metaKey||e.altKey||e.ctrlKey)return;
    if(e.key==='Escape'){
      e.preventDefault();
      if(!e.repeat)back();
    }else if(!actions.hidden){
      if(e.key==='ArrowDown'||e.key==='ArrowUp'){
        e.preventDefault();
        const buttons=[...actions.children],i=buttons.indexOf(document.activeElement);
        buttons[(i+(e.key==='ArrowUp'?-1:1)+buttons.length)%buttons.length].focus();
      }else if(!e.repeat&&e.code==='KeyM')openMap();
      else if(!e.repeat&&e.code==='KeyU')customize();
    }
    // Closing the dialog can switch the active screen during this same key.
    e.stopPropagation();
  };
  return {
    toggleNight(){settings.night=!settings.night;save()},
    close:()=>dialog.close(),
    open(state,place,focus='resume'){
      const {activity,flying}=state;
      const ride={bike:'Cycling',car:'Driving',scooter:'On a scooter'}[activity];
      mode=flying?'fly':ride?'ride':activity==='padel'?'padel':'walk';
      const sport={basketball:'Basketball',workout:'Working out',padel:'Padel doubles'}[activity];
      $('pause-mode').textContent=flying?'In flight':ride||sport||(activity?'Seated':'On foot');
      $('pause-place').textContent=place;
      $('pause-radar').getContext('2d').drawImage($('map'),0,0);
      panel('Paused',focus);
    }
  };
}
