import {guestAvatars} from './guest-avatars.js';
import {createOnlineUI} from './online-ui.js';
import {campusSession,onlineEndpoint} from './online-session.js';

export function campusOnline(scene,camera,player,menus,avatar){
  const config=document.getElementById('campus-online')?.dataset;
  const endpoint=onlineEndpoint(location.origin,config);
  if(!endpoint||typeof WebSocket==='undefined')return;
  const peers=guestAvatars(scene,camera,player.pos);
  const ui=createOnlineUI({
    menus,player,
    join:()=>session.join(),
    leave:()=>session.leave(),
    send:text=>session.send(text)
  });
  const session=campusSession({endpoint,menus,player,peers,ui,avatar});
  addEventListener('pagehide',session.leave);
  return {sync:session.sync,update:session.update,hideGuests:peers.hide};
}
