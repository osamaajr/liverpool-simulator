import {guestAvatars} from './guest-avatars.js';
import {createOnlineUI} from './online-ui.js';
import {campusSession,onlineEndpoint} from './online-session.js';
import {onlineGames} from './online-games.js';

export function campusOnline(scene,camera,player,menus,avatar){
  const config=document.getElementById('campus-online')?.dataset;
  const endpoint=onlineEndpoint(location.origin,config);
  if(!endpoint||typeof WebSocket==='undefined')return;
  const peers=guestAvatars(scene,camera,player.pos,player);
  const ui=createOnlineUI({
    menus,player,
    join:name=>session.join(name),
    leave:()=>session.leave(),
    send:text=>session.send(text)
  });
  const session=campusSession({endpoint,menus,player,peers,ui,avatar,games:onlineGames});
  addEventListener('pagehide',session.leave);
  addEventListener('blur',session.silenceMotor);
  return {sync:session.sync,update:session.update,hideGuests:peers.hide};
}
