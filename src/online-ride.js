// The Worker imports this file too. Accept only fleet identifiers, never
// arbitrary names, model URLs or client-provided performance specifications.
// The slot preserves the actual paint and fittings within a campus build.
const responses=new Set(['police car','paramedic SUV']);
const models=new Set([
  'car','bike','scooter','race','sports coupé','roadster','rally hatch',
  'classic GT','track car','speedster','motorbike','scrambler','moped',
  'luxury saloon','luxury SUV','estate','pickup','off-roader','camper van',
  'campus cart',...responses,'taxi','bus','double-decker','excavator',
  'loader','dumper','roller','van','panel van','lorry'
]);

export function validRide(packet){
  if(packet===null)return true;
  if(!Array.isArray(packet)||packet.length!==3)return false;
  const [model,slot,signals]=packet;
  if(!models.has(model)||!Number.isInteger(slot)||slot<0||slot>65535)return false;
  if((model==='race'||model==='scooter')&&slot!==0)return false;
  return signals===0||responses.has(model)&&(signals===1||signals===2);
}

export function sameRide(a,b){
  return a===b||!!a&&!!b&&a[0]===b[0]&&a[1]===b[1]&&a[2]===b[2];
}

const race=['race',0,0],scooter=['scooter',0,0],bike=['bike',0,0];
const packets=new WeakMap();

// Sent only on mount, dismount or signal change. Walking and driving share
// the existing pose stream. A driver never needs a second movement socket.
export function sampleRide(player){
  const {activity}=player.state;
  if(activity==='scooter')return scooter;
  if(activity!=='car'&&activity!=='bike')return null;
  const source=activity==='bike'?player.previewRide?.('bike'):player.drivenCar;
  if(!source)return activity==='bike'?bike:null;
  if(source.temporary)return race;
  const signals=source.signals??0;
  const last=packets.get(source);
  if(last&&last[2]===signals)return last;
  const slot=last?.[1]??Math.max(0,player.rideLibrary?.rides?.indexOf(source)??0);
  const next=[source.name??activity,slot,signals];
  if(!validRide(next))return null;
  packets.set(source,next);
  return next;
}
