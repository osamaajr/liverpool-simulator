import {touchControls} from './touch.js';
import {pauseMenu} from './pause.js';
import {activityGuide} from './activities.js';
import {bestTime,clock} from './race-match.js';
import {victoryBanner} from './victory.js';

const $=id=>document.getElementById(id);

// The map and studio can both be opened from the title, play or pause.
// Only choosing a destination or starting a ride bypasses the return screen.
export function gameMenus({player,canvas,atlas,avatar,location,localDev,settings,apply,resumed,preview}){
  const main=document.querySelector('main'),hud=document.querySelector('aside');
  let screen='title',origin,lockedDuringPlay=false;
  const pause=pauseMenu({settings,apply,localDev,play,openMap,customize,title:()=>show('title','play')});
  const guide=activityGuide({player,atlas,play,openMap,customize,preview});

  const touch=touchControls(canvas,player,openMap,suspend);

  const victory=victoryBanner();

  function show(next,focus){
    victory.clear();
    if(screen==='pause')pause.close();
    if(screen==='results')$('race-results').close();
    screen=next;
    lockedDuringPlay=false;
    const playing=next==='game';
    touch?.reset();
    player.setActive(playing);
    main.hidden=next!=='title';
    hud.hidden=!playing;
    $('atlas').hidden=next!=='map';
    if(next==='map')$('dispatch').textContent='Drive';
    if(playing){
      $('status').textContent='Resume';
      resumed();
      document.activeElement?.blur();
      if(document.pointerLockElement===canvas)lockedDuringPlay=true;
      else if(!touch)canvas.requestPointerLock?.()?.catch(()=>{}); // Drag to look if the browser declines.
    }else{
      if(document.pointerLockElement===canvas)document.exitPointerLock();
      if(next==='pause'){
        atlas.draw();
        pause.open(player.state,location(),focus);
      }else if(next==='map')atlas.open();
      else if(next==='title')$(focus).focus();
    }
  }
  function play(){show('game')}
  function openMap(){
    origin=screen;
    show('map');
  }
  function closeMap(){show(origin,origin==='title'?'open-map':'pause-map')}
  function customize(){
    origin=screen;
    show('studio');
    avatar.edit(saved=>show(origin,origin==='title'?(saved?'play':'customize'):'pause-studio'));
  }
  function suspend(){
    if(screen==='game')show('pause');
    // Keep an open map or unsaved outfit intact when switching windows.
    else if((screen==='map'||screen==='studio')&&origin==='game')origin='pause';
  }
  function updateRace(seconds){
    const race=player.race;
    if(!race?.result){
      if(race)victory.clear();
      else victory.update(seconds);
      return;
    }
    const {track,pace,result,cpu,distance,kind}=race;
    const sprint=kind==='sprint';
    const best=bestTime(track,result.time);
    if(result.won){
      player.finishWin();
      victory.show(race,best);
      return;
    }
    show('results');
    $('race-event').textContent=track.name+' · '+(sprint?track.direction+' · ':'')+pace.name;
    $('race-tracks').textContent=sprint?'Sprint options':'Change track';
    $('race-verdict').textContent='Second place';
    $('race-time').textContent=result.time===null?Math.floor(distance)+' m · DNF':clock(result.time);
    const gap=track.length-cpu.distance;
    $('rival-time').textContent=result.cpu===null?(gap<1?'< 1':Math.round(gap))+' m behind':clock(result.cpu);
    $('race-record').textContent=result.time===null?'Keep tapping Space to reach the finish line.':
      best===null?'First finish':result.time<best?'New personal best  ·  −'+clock(best-result.time):'Personal best  '+clock(best);
    const results=$('race-results');
    results.showModal();
    // The last stride often lands just after crossing. Keep stray Space
    // presses off the retry button until the player chooses an action.
    if(sprint)$('race-verdict').focus();
  }
  function retry({track,pace,kind}){
    victory.clear();
    if(kind==='sprint')player.startSprint(track,pace);
    else player.startRace(track,pace);
    if(screen!=='game')play();
  }
  function chooseTrack({kind}){
    const tab=kind==='sprint'?'activity-sprint':'activity-racing';
    player.quitRace();
    show('title','open-activities');
    $('open-activities').click();
    $(tab).click();
  }
  $('race-retry').onclick=()=>retry(player.race);
  $('race-tracks').onclick=()=>chooseTrack(player.race);
  $('win-retry').onclick=()=>retry(victory.race);
  $('win-tracks').onclick=()=>chooseTrack(victory.race);
  $('race-exit').onclick=()=>{player.quitRace();play()};
  $('race-results').oncancel=e=>{e.preventDefault();$('race-exit').click()};
  $('customize').onclick=customize;
  $('play').onclick=play;
  $('open-map').onclick=openMap;
  $('close-map').onclick=closeMap;
  $('dispatch').onclick=()=>{
    if(player.startRide($('vehicle').value))play();
    else $('dispatch').textContent='Blocked';
  };
  $('vehicle').onchange=()=>{$('dispatch').textContent='Drive'};
  for(const button of $('transport').querySelectorAll('button')){
    button.onclick=()=>{if(player.startRide(button.dataset.kind))play()};
  }
  addEventListener('keydown',e=>{
    if(guide.open||screen==='results'||screen==='studio'||screen==='pause'||e.repeat||e.metaKey||e.ctrlKey||e.altKey)return;
    if(screen==='map'){
      if(e.code==='Escape'||(e.code==='KeyM'&&e.target!==$('search'))){
        e.preventDefault();closeMap();
      }else if(e.code==='Enter'&&e.target===$('search')){
        e.preventDefault();
        const matches=[...$('places').querySelectorAll('button:not([hidden])')];
        const exact=matches.find(b=>b.textContent.toLowerCase()===e.target.value.trim().toLowerCase());
        (exact??matches[0])?.click();
      }
      return;
    }
    if(victory.race){
      if(e.code==='KeyR'){e.preventDefault();retry(victory.race);return}
      if(e.code==='KeyT'){e.preventDefault();chooseTrack(victory.race);return}
      if(e.code==='KeyE'||e.code==='KeyF')victory.clear();
    }
    if(e.code==='KeyM'){e.preventDefault();openMap()}
    else if(e.code==='KeyU'){e.preventDefault();customize()}
    else if(screen==='title'){
      if(e.code==='Enter'&&e.target.tagName!=='BUTTON')play();
    }else if(e.code==='Escape'){e.preventDefault();suspend()}
    else if(e.code==='KeyN')pause.toggleNight();
    else if(!player.state.flying&&e.code==='KeyV')avatar.cycle();
    else if(localDev&&e.code==='KeyF')player.fly(!player.state.flying);
  });
  addEventListener('blur',suspend);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend()});
  document.addEventListener('pointerlockchange',()=>{
    // Escape can be consumed by the browser. Ignore delayed unlocks from
    // leaving play for a dialog and release late grants to keep menus usable.
    const locked=document.pointerLockElement===canvas;
    if(screen!=='game'){
      if(locked)document.exitPointerLock();
      return;
    }
    if(lockedDuringPlay&&!locked)suspend();
    lockedDuringPlay=locked;
  });
  return {play,updateRace,touch,get screen(){return screen}};
}
