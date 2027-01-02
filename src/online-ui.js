import {standings} from './online-standings.js';
import {onlineGames} from './online-games.js';
import {displayName} from './online-name.js';

const $=id=>document.getElementById(id);
const nameKey='liverpool-simulator.username.v1';
const colors=['#83ddff','#ffa98c','#d1b5ff','#8eedca','#ffafd1','#ccea89'];
const icon=path=>`<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${path}"/></svg>`;
const bubble=icon('M5 4h14q2 0 2 2v9q0 2-2 2h-8l-6 4v-4q-2 0-2-2V6q0-2 2-2Z M8 9h8m-8 4h5');
const profile=icon('M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21a8 6 0 0 1 16 0');
const cross=icon('M6 6l12 12M18 6 6 18');
const trophy=icon('M6 3h12v5a6 6 0 0 1-12 0zM6 5H2v2c0 3 2 5 6 5m10-7h4v2c0 3-2 5-6 5m-4 2v6m-5 1h10');

export function createOnlineUI({player,menus,join,send,leave}){
  const play=$('play');
  $('status').textContent='Play offline';
  play.insertAdjacentHTML('afterend',`
    <button id="play-online" aria-describedby="online-note">
      <svg aria-hidden="true" viewBox="0 0 24 24">
        <circle cx="9" cy="8" r="3.6"/><path d="M2 20v-1a7 6 0 0 1 14 0v1M16 5a3 3 0 0 1 0 6m2 3q4 1 4 6"/>
      </svg>
      <span>Play online</span>
    </button>`);
  const online=$('play-online');
  (play.closest('.actions')||play).insertAdjacentHTML('beforebegin',`
    <div id="online-profile">
      <label for="online-name">${profile} Username</label>
      <input id="online-name" placeholder="Leave blank for guest" maxlength="96" dir="auto"
        autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go" aria-describedby="online-note">
      <button id="clear-name" aria-label="Clear username">${cross}</button>
    </div>`);
  (play.closest('.actions')||online).insertAdjacentHTML('afterend',`
    <p id="online-note">Players see your name, character, location and chat. Scores are public.
      <span>When you play online, the owner keeps your latest name or guest tag, visit dates, session count and time online per browser.</span>
      <span id="online-status" role="status"></span>
    </p>`);
  const hud=document.createElement('div');
  hud.id='campus-chat';
  hud.hidden=true;
  hud.innerHTML=`
    <button id="chat-toggle" aria-haspopup="dialog" aria-controls="chat-panel" title="Campus chat">
      ${bubble}<span id="chat-count"></span><kbd>Enter</kbd>
    </button>
    <button id="scores-toggle" aria-label="Global leaderboards" title="Global leaderboards" aria-haspopup="dialog" aria-controls="chat-panel" hidden>
      ${trophy}
    </button>
    <div id="chat-preview" role="status" hidden></div>
    <dialog id="chat-panel" aria-labelledby="chat-title">
      <div class="chat-heading">
        ${bubble}<strong id="chat-title">Campus chat</strong><span id="chat-total"></span>
        <button id="chat-scores" aria-label="Leaderboards" title="Leaderboards" hidden>${trophy}</button>
        <button id="chat-close" aria-label="Close panel">${cross}</button>
      </div>
      <div id="chat-log" role="log" aria-label="Campus messages" tabindex="0"></div>
      <form>
        <input id="chat-input" maxlength="160" dir="auto" placeholder="Message everyone" aria-label="Message everyone" autocomplete="off" enterkeyhint="send" autofocus>
        <button id="chat-send" aria-label="Send">${icon('M4 4l17 8-17 8 3-8-3-8Zm3 8h14')}</button>
      </form>
      <div class="chat-options">
        ${profile}<bdi id="chat-guest"></bdi>
        <button id="chat-mute">Mute chat</button>
        <button id="chat-leave">Go offline</button>
      </div>
    </dialog>`;
  (document.querySelector('aside')||document.body).append(hud);

  const panel=$('chat-panel'),input=$('chat-input'),log=$('chat-log'),preview=$('chat-preview');
  const toggle=$('chat-toggle'),mute=$('chat-mute'),status=$('online-status');
  const scores=standings(panel);
  const field=$('online-name'),clear=$('clear-name');
  let joining=false,guest=null,lock=null,pendingNotice;
  const previews=new Map();

  function removePreview(line){
    clearTimeout(previews.get(line));
    previews.delete(line);
    line.remove();
    preview.hidden=!previews.size;
  }
  function clearPreview(){
    for(const line of previews.keys())removePreview(line);
  }
  function showPreview(line){
    if(previews.size===3)removePreview(preview.firstElementChild);
    preview.append(line);
    preview.hidden=false;
    previews.set(line,setTimeout(()=>removePreview(line),6500));
  }
  // Player content is always plain text, isolated for mixed writing directions.
  function plain(text){
    const node=document.createElement('bdi');
    node.textContent=text;
    return node;
  }
  function append(line){
    const follow=panel.open&&log.scrollHeight-log.scrollTop-log.clientHeight<24;
    log.append(line);
    if(log.childElementCount>40)log.firstElementChild.remove();
    if(follow)log.scrollTop=log.scrollHeight;
    if(!panel.open)showPreview(line.cloneNode(true));
  }
  function message(id,text,name){
    if(input.disabled)return;
    const line=document.createElement('div'),sender=plain(id===guest?'You':name);
    sender.className='chat-sender';
    sender.style.color=id===guest?'var(--yellow)':colors[parseInt(id,16)%colors.length];
    line.append(sender,' ',plain(text));
    append(line);
  }
  function presence(name,joined){
    if(input.disabled)return;
    const line=document.createElement('div');
    line.className=joined?'chat-join':'chat-departure';
    line.innerHTML=icon(joined?'M4 12h15m-6-6 6 6-6 6':'M20 12H5m6-6-6 6 6 6');
    line.append(plain(name),joined?' joined':' left');
    append(line);
  }
  function notice(text){
    const line=document.createElement('div');
    line.className='chat-notice';
    line.textContent=text;
    return line;
  }
  function setMuted(value){
    input.disabled=$('chat-send').disabled=value;
    input.placeholder=value?'Chat muted':'Message everyone';
    mute.textContent=value?'Unmute chat':'Mute chat';
    if(value){
      input.value='';
      log.replaceChildren();
      clearPreview();
    }
  }
  function showScores(enabled){
    panel.classList.toggle('show-scores',enabled);
    $('chat-title').textContent=enabled?'Leaderboards':'Campus chat';
    if(enabled)scores.show();
    else{
      scores.hide();
      if(panel.open)(input.disabled?mute:input).focus();
    }
  }
  function openChat(leaderboard=false){
    if(!guest||menus.screen!=='game'||panel.open)return;
    clearPreview();
    lock=document.pointerLockElement;
    menus.unlockForChat?.();
    menus.touch?.reset();
    player.setActive(false);
    panel.showModal();
    showScores(leaderboard);
    log.scrollTop=log.scrollHeight;
  }
  function closeChat(restoreLock){
    if(!panel.open)return;
    panel.close();
    showScores(false);
    input.value='';
    toggle.blur();
    $('scores-toggle').blur();
    if(menus.screen==='game'){
      player.setActive(true);
      if(restoreLock)lock?.requestPointerLock?.()?.catch(()=>{});
    }
    lock=null;
  }
  toggle.onclick=()=>openChat();
  $('scores-toggle').onclick=()=>openChat(true);
  $('chat-scores').onclick=()=>showScores(true);
  $('back-chat').onclick=()=>showScores(false);
  $('chat-close').onclick=()=>closeChat(true);
  $('chat-leave').onclick=()=>{closeChat(true);leave()};
  mute.onclick=()=>{
    setMuted(!input.disabled);
    if(!input.disabled)input.focus();
  };
  panel.oncancel=e=>{e.preventDefault();closeChat(true)};
  input.form.onsubmit=e=>{
    e.preventDefault();
    const text=input.value.trim();
    if(text&&!input.disabled)send(text);
    closeChat(true);
  };

  // Capture only the opening shortcut. Keep the court guides' own Enter key
  // and let the browser handle text composition, shortcuts and form submit.
  addEventListener('keydown',e=>{
    if(e.key!=='Enter'||e.repeat||e.isComposing||e.metaKey||e.ctrlKey||e.altKey||
       !guest||panel.open||menus.screen!=='game'||e.target.closest?.('button,input')||
       document.querySelector('#tt-guide:not([hidden]),#vb-guide:not([hidden]),#padel-guide:not([hidden])'))return;
    e.preventDefault();
    e.stopImmediatePropagation();
    openChat();
  },true);
  panel.onkeydown=panel.onkeyup=e=>e.stopPropagation();

  try{field.value=localStorage.getItem(nameKey)||''}catch{}
  function clearNameError(){
    field.removeAttribute('aria-invalid');
    status.textContent='';
  }
  field.oninput=clearNameError;
  clear.onclick=()=>{
    field.value='';
    clearNameError();
    field.focus();
    try{localStorage.removeItem(nameKey)}catch{}
  };
  field.onkeydown=e=>{
    e.stopPropagation();
    if(e.isComposing||e.repeat)return;
    if(e.key==='Escape')field.blur();
    if(e.key==='Enter'){e.preventDefault();online.click()}
  };
  field.onkeyup=e=>e.stopPropagation();
  online.onclick=()=>joining?leave():join(field.value);
  function setJoining(value){
    joining=value;
    field.disabled=clear.disabled=value;
    online.lastElementChild.textContent=value?'Cancel':'Play online';
    status.textContent=value?'Connecting to campus…':'';
  }
  function sync(){
    const playing=menus.screen==='game';
    // A dropped connection during pause or tab suspension still needs to
    // be visible when the player comes back.
    if(pendingNotice&&!document.hidden&&(playing||menus.screen==='title')){
      if(playing)showPreview(notice(pendingNotice));
      else status.textContent=pendingNotice;
      pendingNotice=null;
    }
    if(!playing&&panel.open)closeChat(false);
    const hidden=!playing||(!guest&&preview.hidden);
    if(hud.hidden!==hidden)hud.hidden=hidden;
  }
  function reset(){
    setJoining(false);
    closeChat(false);
    guest=pendingNotice=null;
    toggle.hidden=true;
    $('scores-toggle').hidden=$('chat-scores').hidden=true;
    $('chat-guest').textContent=$('chat-count').textContent=$('chat-total').textContent='';
    setMuted(false);
    clearPreview();
    log.replaceChildren();
    hud.hidden=true;
  }
  return {
    connecting(){clearNameError();setJoining(true)},
    nameError(text){
      status.textContent=text;
      field.setAttribute('aria-invalid','true');
      field.focus();
      field.select();
    },
    connected(id,name){
      setJoining(false);
      guest=id;
      field.value=name;
      try{
        if(name)localStorage.setItem(nameKey,name);
        else localStorage.removeItem(nameKey);
      }catch{}
      online.blur();
      toggle.hidden=false;
      $('scores-toggle').hidden=$('chat-scores').hidden=!onlineGames.id;
      $('chat-guest').textContent=displayName(id,name);
      sync();
    },
    count(n){
      $('chat-count').textContent=$('chat-total').textContent=n+' online';
      toggle.setAttribute('aria-label','Campus chat, '+n+' online');
    },
    message,presence,
    notice(text){if(!input.disabled)append(notice(text))},
    disconnected(reason){
      reset();
      pendingNotice=reason;
      sync();
    },
    sync,reset
  };
}
