import {validRide} from './online-ride.js';
import {validPose,samplePose,samePose} from './online-motion.js';
import {passengerSeats} from './vehicle-seats.js';

// A parking message refers to the vehicle centre, even after the player
// has stepped out, teleported or switched to a different activity.
export function parkedPose(ride){
  if(!ride?.point||ride.active)return;
  const pose=samplePose({pos:ride.point,state:ride});
  if(validPose(pose))return pose;
}

export function sharedFleet(player,peers,send,notice){
  const byBay=new Map(),drivers=new Map(),seats=new Map();
  let self,requested,exiting=false;

  function connect(id){
    self=id;
    // Capture the stable identity of every ride once. Nothing here runs on
    // the per-frame path and an offline launch never walks the fleet.
    const library=player.rideLibrary;
    for(const list of [library?.rides,library?.scooters]){
      for(const ride of list??[]){
        if(!ride.bay)continue;
        ride.resetBay?.();
        byBay.set(ride.bay,ride);
      }
    }
    player.setPassengers?.({nearest,request,leave});
  }

  function match(packet){
    const source=byBay.get(packet[3]);
    if(source&&(source.name||source.kind)===packet[0])return source;
  }

  function release(id){
    const source=drivers.get(id);
    if(!source)return;
    drivers.delete(id);
    if(source.sharedDriver===id)source.parkShared(peers.lastPose(id));
  }

  function ride(id,packet,key){
    if(id===self)return;
    const full=key&&packet?[...packet,key]:packet;
    if(!validRide(full))return;
    const source=full&&match(full);
    if(drivers.get(id)!==source){
      release(id);
      if(source){
        // Both clients may have pressed Use in the same animation frame.
        // Arrival order at the Worker decides which one keeps the controls.
        if(source===player.currentRide)player.cancelRide();
        source.reserve(id);
        drivers.set(id,source);
      }
    }
    peers.setRide(id,full,source);
  }

  function park({ride,pose,id}){
    if(!ride||!validRide(ride)||!validPose(pose))return;
    const source=match(ride);
    if(!source||source.active||id===self||source.sharedDriver&&source.sharedDriver!==id)return;
    // Dismount already restored the last pose. Only rebuild the collision
    // footprint a second time if the final stop was between movement samples.
    if(id&&!source.sharedDriver&&samePose(pose,parkedPose(source)))return;
    source.parkShared(pose);
    if(drivers.get(id)===source)drivers.delete(id);
  }

  function nearest(pos){
    let best,closest=Infinity;
    for(const [driver,source] of drivers){
      const capacity=passengerSeats(source.name||source.kind);
      if(!capacity)continue;
      const anchor=peers.driver(driver);
      if(!anchor)continue;
      const {point,yaw}=anchor;
      const x=pos.x-point.x,z=pos.z-point.z,c=Math.cos(yaw),s=Math.sin(yaw);
      const across=Math.abs(x*c-z*s)-source.width,along=Math.abs(x*s+z*c)-source.length;
      if(across>1.12||along>1.12||Math.abs(point.y-pos.y)>1.1)continue;
      const d=Math.max(0,across)**2+Math.max(0,along)**2;
      if(d>=closest)continue;
      closest=d;
      let taken=0;
      for(const seat of seats.values())if(seat[0]===driver)taken++;
      best={driver,model:source.name||source.kind,full:taken>=capacity,moving:anchor.speed>2};
    }
    return best;
  }

  function request(driver){
    if(requested||!drivers.has(driver))return;
    if(send({type:'seat',driver}))requested=driver;
    else notice('Please try boarding again.');
  }
  function leave(){
    requested=null;
    seats.delete(self);
    exiting=!send({type:'seat',driver:null});
  }
  function seat(id,placement,pose){
    if(!placement){
      seats.delete(id);
      if(id===self){
        requested=null;
        player.exitPassenger?.();
      }else{
        peers.setSeat(id,null);
        if(validPose(pose))peers.update(id,pose);
      }
      return;
    }
    const [driver,index]=placement;
    const source=driver===self?player.currentRide:drivers.get(driver);
    if(id===self){
      const anchor=peers.driver(driver);
      const accepted=requested===driver&&source&&anchor&&player.boardPassenger?.({
        driver,seat:index,ride:source,point:anchor.point,
        get yaw(){return anchor.yaw},
        get pitch(){return anchor.pitch},
        get bank(){return anchor.bank}
      });
      requested=null;
      if(!accepted)return leave();
    }else if(source){
      peers.setSeat(id,{driver,index,source,local:driver===self});
    }
    seats.set(id,placement);
  }
  function denied({action,key,reason}){
    if(action==='seat')requested=null;
    if(action==='ride'&&player.currentRide?.bay===key&&key)player.cancelRide();
    notice(reason);
  }
  function remove(id){
    if(requested===id)requested=null;
    if(player.passenger?.driver===id)player.exitPassenger();
    seats.delete(id);
    for(const [passenger,[driver]] of seats)if(driver===id)seat(passenger,null);
    release(id);
  }
  function disconnect(){
    player.setPassengers?.(null);
    for(const id of drivers.keys())release(id);
    seats.clear();
    byBay.clear();
    requested=self=null;
    exiting=false;
  }
  function flush(){
    if(exiting)leave();
    return !exiting&&!player.passenger;
  }
  return {connect,disconnect,ride,park,seat,remove,denied,flush};
}
