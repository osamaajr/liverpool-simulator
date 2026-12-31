import {passengerSeats} from '../src/vehicle-seats.js';
import {samePose} from '../src/online-motion.js';

// Retain one changed position per bay for the lifetime of the occupied campus.
// Cap the join snapshot even if someone continually invents vehicle keys.
const maxBays=2048;
const stoppedMs=400;

// Older clients understand three ride fields. Keep the stable bay separate
// on the wire so a deployment never makes drivers invisible to them.
function riding(ride){
  return {ride:ride.slice(0,3),key:ride[3]};
}

function denied(action,reason,key){
  return {type:'denied',action,reason,key};
}

function withinReach(guest,driver){
  if(!guest.pose||!driver.pose)return false;
  const [x,y,z,yaw]=driver.pose;
  const dx=guest.pose[0]-x,dz=guest.pose[2]-z;
  const c=Math.cos(yaw),s=Math.sin(yaw);
  const model=driver.ride[0];
  const bus=model==='bus'||model==='double-decker';
  // Allow a little for interpolation near doors, including the rear doors
  // of a long bus. A guest on a different storey cannot board.
  return Math.abs(guest.pose[1]-y)<=1.65&&Math.abs(dx*c-dz*s)<=3.5&&
    Math.abs(dx*s+dz*c)<=(bus?8.5:5.4);
}

export function sharedFleet({players,sql,save,broadcast}){
  // On wake, rebuild active drivers and seats from socket attachments.
  // The parked fleet is sparse. Never store a movement sample in SQLite.
  const drivers=new Map(),parked=new Map();
  for(const {state} of players.values()){
    if(state.ride?.[3])drivers.set(state.ride[3],state.id);
    // Recover if a driver socket was already gone when the campus woke.
    if(state.seat&&!players.get(state.seat[0])?.state.ride?.[3])disembark(state);
  }
  sql.exec('CREATE TABLE IF NOT EXISTS campus_parking (bay TEXT PRIMARY KEY, packet TEXT NOT NULL)');
  if(players.size){
    for(const row of sql.exec('SELECT bay, packet FROM campus_parking').toArray()){
      parked.set(row.bay,JSON.parse(row.packet));
    }
  }else sql.exec('DELETE FROM campus_parking');

  function publicPeer(state){
    const {id,name,look,action,ride,seat}=state;
    const driver=seat&&players.get(seat[0])?.state;
    return {id,name,look,pose:driver?.pose??state.pose,action:action??undefined,seat:seat??undefined,
      ...(ride?riding(ride):{}),...(ride&&state.motor!==undefined?{motor:state.motor}:{})};
  }

  function snapshot(send){
    for(const [key,packet] of parked)if(!drivers.has(key))send(packet);
  }

  function disembark(state,pose){
    state.seat=null;
    state.pose=pose??state.pose;
    state.lastMove=0;
    save(state);
    broadcast({type:'seat',id:state.id,seat:null,pose:state.pose});
  }

  function board(state,driverId,now){
    if(driverId===null){
      if(state.seat)disembark(state,players.get(state.seat[0])?.state.pose);
      return;
    }
    if(state.ride||state.seat||driverId===state.id)return denied('seat','Exit your current ride first.');
    const driver=players.get(driverId)?.state;
    if(!driver?.ride?.[3])return denied('seat','This ride is unavailable.');
    const capacity=passengerSeats(driver.ride[0]);
    if(!capacity)return denied('seat','This vehicle has one seat.');
    if(!withinReach(state,driver))return denied('seat','Move closer to the vehicle.');
    if(now-driver.lastDriving<stoppedMs)return denied('seat','Wait for the vehicle to stop.');
    const taken=new Set();
    for(const {state:other} of players.values()){
      if(other.seat?.[0]===driverId)taken.add(other.seat[1]);
    }
    let index=1;
    while(taken.has(index))index++;
    if(index>capacity)return denied('seat','All seats are taken.');
    state.seat=[driverId,index];
    broadcast({type:'seat',id:state.id,seat:state.seat});
  }

  function park(state,pose){
    const {id,ride}=state;
    const key=ride[3];
    drivers.delete(key);
    state.ride=null;
    for(const {state:passenger} of players.values()){
      if(passenger.seat?.[0]===id)disembark(passenger,pose);
    }
    broadcast({type:'ride',id,ride:null});
    pose??=parked.get(key)?.pose;
    if(!pose)return;
    const packet={type:'park',ride:[ride[0],ride[1],0,key],pose};
    const prior=parked.get(key);
    if(!prior||!samePose(prior.pose,pose)||prior.ride[1]!==ride[1]){
      sql.exec('INSERT OR REPLACE INTO campus_parking (bay, packet) VALUES (?, ?)',key,JSON.stringify(packet));
      parked.set(key,packet);
    }
    broadcast({...packet,id});
  }

  function drive(state,ride,position,start){
    const {id}=state;
    const key=ride?.[3];
    if(state.seat)return denied('ride','Leave the passenger seat first.',key);
    const previous=state.ride;
    if(!ride||previous?.[3]!==key)state.motor=undefined;
    if(previous?.[3]&&previous[3]!==key)park(state,position??state.pose);
    else if(previous&&!previous[3]&&key){
      // A loan can end at the exact moment a contested claim is denied.
      state.ride=null;
      broadcast({type:'ride',id,ride:null});
    }
    if(!ride)return;
    if(key){
      const owner=drivers.get(key);
      if(owner&&owner!==id)return denied('ride','Another player is driving that vehicle.',key);
      const prior=parked.get(key);
      if((prior&&prior.ride[0]!==ride[0])||(owner&&previous[0]!==ride[0])){
        return denied('ride','Vehicle changed. Refresh the game.',key);
      }
      if(!owner&&!prior&&parked.size+drivers.size>=maxBays){
        return denied('ride','Choose a previously used vehicle.',key);
      }
      if(!owner)state.lastDriving=undefined;
      drivers.set(key,id);
    }
    state.ride=ride;
    const message={type:'ride',id,...riding(ride)};
    if(start&&key!==previous?.[3]){
      // Publish the new chassis at its actual location in the same event
      // as the claim. Legacy clients still consume the compact pose below.
      state.pose=message.start=start;
      state.lastMove=state.lastRide;
    }
    broadcast(message);
    if(message.start)broadcast([id,...start]);
  }

  function leave(state){
    if(players.size===1){
      drivers.clear();
      if(parked.size)sql.exec('DELETE FROM campus_parking');
      parked.clear();
      return;
    }
    if(state.ride?.[3])park(state,state.pose);
    if(state.seat)broadcast({type:'seat',id:state.id,seat:null});
  }
  return {publicPeer,snapshot,board,drive,leave};
}
