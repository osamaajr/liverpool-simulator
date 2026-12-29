import {touchControls} from './touch.js';
import {pauseMenu} from './pause.js';
import {activityGuide} from './activities.js';
import {bestTime} from './race-match.js';
import {victoryBanner} from './victory.js';
import {onlineGames} from './online-games.js';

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
      if(!$('play-online'))$('status').textContent='Resume';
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
    const best=bestTime(race.track,race.result.time);
    player.finishRace();
    victory.show(race,best);
  }
  function retry({track,pace,kind}){
    victory.clear();
    if(pace.online&&!onlineGames.id){chooseTrack({kind});return}
    if(kind==='sprint')player.startSprint(track,pace);
    else player.startRace(track,pace);
  }
  function chooseTrack({kind}){
    const tab=kind==='sprint'?'activity-sprint':'activity-racing';
    player.quitRace();
    if(onlineGames.id){
      show('pause','pause-activities');
      $('pause-activities').click();
    }else{
      show('title','open-activities');
      $('open-activities').click();
    }
    $(tab).click();
  }
  $('win-retry').onclick=()=>retry(victory.race);
  $('win-tracks').onclick=()=>chooseTrack(victory.race);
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
    if(guide.open||screen==='studio'||screen==='pause'||e.repeat||e.metaKey||e.ctrlKey||e.altKey)return;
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
    else if(localDev&&e.code==='KeyF')player.fly(!player.state.flying);
  });
  addEventListener('blur',suspend);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend()});
  document.addEventListener('pointerlockchange',()=>{
    // Escape can be consumed by the browser. Ignore delayed unlocks from
    // leaving play for a dialog and release late grants to keep menus usable.
    const locked=document.pointerLockElement===canvas;
    if(screen!=='game'||$('chat-panel')?.open){
      lockedDuringPlay=false;
      if(locked)document.exitPointerLock();
      return;
    }
    if(lockedDuringPlay&&!locked)suspend();
    lockedDuringPlay=locked;
  });
  function unlockForChat(){
    lockedDuringPlay=false;
    if(document.pointerLockElement===canvas)document.exitPointerLock();
  }
  return {play,updateRace,touch,unlockForChat,get screen(){return screen},get guideOpen(){return guide.open}};
}
