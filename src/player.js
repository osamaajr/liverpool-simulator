import {walkStride,runStride} from './gait.js';
import {bodyLift,bodyTop} from './relief.js';
// Third-person, camera-relative walking and running.
import * as THREE from 'three';
import {driving,chaseDistance} from './driving.js';
import {motorInput} from './motor-events.js';
import {playerContacts} from './player-contacts.js';
import {boarding,sitInVehicle,passengerView} from './passenger.js';
import {rideViews,placeLens} from './vehicle-views.js';
import {forkAngle} from './motorcycles.js';
import {crossBump} from './landmarks/speed-bumps.js';
import {basketball,courtAt} from './basketball.js';
import {padelAt} from './landmarks/padel-plan.js';
import {padel} from './padel.js';
import {tableTennis} from './table-tennis.js';
import {volleyball} from './volleyball.js';
import {volleyballAt} from './volleyball-match.js';
import {tableTennisAt} from './table-tennis-plan.js';
import {exerciseNames,workout} from './workout.js';
import {spectatorFrame} from './spectator-source.js';
import { inside, closest, overlapsBox } from './geom.js';
import {gridPose,raceMatch} from './race-match.js';
import {onlineGames} from './online-games.js';
import {connectRace} from './online-race.js';
import {sprintAt,sprintMatch} from './sprint-match.js';

const R = 0.35, WALK = 3.45, SPRINT = 8.1, DIST = 4.15, EYE = 1.75;

export function createPlayer({ camera, dom, heightAt, buildings, edge, avatar, sound, skids, settings={sensitivity:100,fov:62} }) {
  const shift=buildings.shift??(()=>0);
  const pos = new THREE.Vector3(0, heightAt(0, 0), 0);
  const st = { flying:false, firstPerson:false, cabView:0, yaw: 0, camYaw: 0, camPitch: -0.18, vy: 0, ground: true, phase: 0, camDist: DIST, sprint: false };
  const contacts=playerContacts(R);
  const keys=new Set(),motor=motorInput(keys),traffic=new Map();
  const drive=driving(buildings,edge,heightAt,pos,st,sound,contacts,motor);
  const shoot=basketball(avatar,pos,st,heightAt,()=>Math.random(),shift,sound);
  const drivingNow=()=>st.activity==='car'||st.activity==='bike';
  const eye=new THREE.Vector3();
  const approach=new THREE.Vector3();
  let current=null, parked=null, looseBall=null, race=null, runOut=0;
  let passengers=null;
  let padelResult=null;
  function clearPadelResult(){
    padelResult?.clear();
    padelResult=null;
  }
  const courtGames={padel,tableTennis,volleyball};
  const courtGame=()=>Object.hasOwn(courtGames,current?.kind);
  const canUseFirstPerson=()=>!current||current.kind==='basketball';
  function nearest(){
    if(!st.ground || st.flying)return null;
    const seat=passengers?.nearest(pos);
    if(seat)return {...seat,kind:'passenger'};
    if(parked?.sharedDriver||parked?.active)parked=null;
    // Let E remount the same vehicle when a rack or seat is beside the exit.
    if(parked&&parked.kind!=='car'&&pos.distanceToSquared(parked.point)<1.35**2)return parked;
    if(parked?.kind==='car'){
      const dx=pos.x-parked.point.x,dz=pos.z-parked.point.z;
      const c=Math.cos(parked.yaw),s=Math.sin(parked.yaw);
      if(Math.abs(dx*c-dz*s)<parked.width+.82&&Math.abs(dx*s+dz*c)<parked.length+.82&&
        Math.abs(pos.y-parked.point.y)<1.05)return parked;
    }
    parked=null;
    const datum=shift(pos.x,pos.z);
    const straight=sprintAt(pos,datum);
    if(straight)return {kind:'sprint',track:straight};
    const court=volleyballAt(pos,datum)??tableTennisAt(pos,datum)??padelAt(pos,datum)??courtAt(pos,datum);
    if(court)return looseBall?null:court;
    let best=null, distance=1.45**2;
    for(const target of buildings.interactions??[]){
      if(target.sharedDriver)continue;
      const {x,y,z}=target.point;
      let dx=pos.x-x,dz=pos.z-z;
      // Approach a long board, pair of rails or ladder from either end.
      if(target.halfLength){
        const s=Math.sin(target.yaw),c=Math.cos(target.yaw);
        const along=THREE.MathUtils.clamp(dx*s+dz*c,-target.halfLength,target.halfLength);
        dx-=along*s;
        dz-=along*c;
      }
      const d=dx*dx+dz*dz;
      if(d<distance && Math.abs(pos.y-y)<1.05){
        best=target;
        distance=d;
      }
    }
    return drive.nearest(best,distance);
  }
  let rideSpeed=0,scooterMotion=0,blockedExit=false,strideRise=0;
  function stepOff(){
    // Doors first, then the other side or past a bumper in a tight bay.
    const candidates=[];
    const {journey,place}=current;
    const point=journey?.point??current.point,yaw=journey?.yaw??st.yaw;
    if(drivingNow()||journey){
      const ride=journey?.ride??current;
      // Prefer the door nearest the allocated seat. Test other rows and
      // both ends too, in case the driver's side is against a wall.
      if(journey)candidates.push([Math.sign(place.x||-1)*(ride.width+.56),place.z]);
      for(const s of [1,-1]){
        for(const v of [0,.7,-.7])candidates.push([s*(ride.width+.56),v]);
        if(journey)for(let v=1.4;v<ride.length;v+=.7){
          candidates.push([s*(ride.width+.56),v],[s*(ride.width+.56),-v]);
        }
      }
      for(const s of [1,-1])for(const u of [0,.65,-.65])candidates.push([u,s*(ride.length+.52)]);
    }else{
      for(const angle of [Math.PI/2,-Math.PI/2,Math.PI,0,2.2,-2.2,.94,-.94]){
        const distance=Math.abs(Math.sin(angle))>.99?.76:1.13;
        candidates.push([distance*Math.sin(angle),distance*Math.cos(angle)]);
      }
    }
    for(const [u,v] of candidates){
      const x=point.x+u*Math.cos(yaw)+v*Math.sin(yaw);
      const z=point.z-u*Math.sin(yaw)+v*Math.cos(yaw);
      const base=journey?point.y:pos.y,y=heightAt(x,z,base);
      if(Math.abs(y-base)>.38 || (edge && !inside(edge,x,z)))continue;
      let clear=true;
      for(const b of near(x,z)){
        const localY=y-bodyLift(buildings,b,x,z);
        if(localY>=b.top || localY+1.8<b.base)continue;
        const radius=R+inset(b,x,z);
        if(inside(b.rings,x,z)||b.rings.some(r=>r.some((v,i)=>
          closest(x,z,...v,...r[(i+1)%r.length])[2]<radius*radius))){
          clear=false;break;
        }
      }
      if(clear&&contacts.free(x,y,z)){pos.set(x,y,z);return true}
    }
    return false;
  }
  function boardPassenger(journey){
    if(!passengers||current||st.flying||!st.ground)return false;
    const trip=boarding(journey,pos);
    if(!trip)return false;
    clearPadelResult();
    approach.copy(pos);
    runOut=0;
    parked=null;
    current=trip;
    jumpQueued=blockedExit=false;
    keys.clear();
    Object.assign(st,{activity:'passenger',yaw:journey.yaw,camYaw:journey.yaw,camPitch:-.24,
      camDist:chaseDistance(journey.ride),ground:true,cabView:0,sprint:false,atEdge:false,vy:0,speed:0});
    alignSeat();
    return true;
  }
  function alignSeat(){
    sitInVehicle(current,pos,st,rig);
  }
  function exitPassenger(forced=false){
    if(!current?.journey)return;
    if(!stepOff()){
      if(!forced){blockedExit=true;return}
      // An offline transition may restore parked vehicles around the bus.
      // Fall back to the last safe approach if all exits are blocked.
      pos.copy(approach);
    }
    current=null;
    keys.clear();
    blockedExit=jumpQueued=false;
    Object.assign(st,{activity:null,cabView:0,camDist:DIST,camPitch:-.18,ground:true,vy:0});
    rig.position.copy(pos);
    rig.rotation.set(0,st.yaw,0);
    if(!forced)passengers?.leave();
  }
  function leave(travelling=false){
    runOut=0;
    clearPadelResult();
    if(travelling&&looseBall){
      looseBall.stop();
      looseBall=null;
    }
    if(!current)return;
    race?.stop?.();
    if(current.journey){
      if(!travelling)return exitPassenger();
      // Travel immediately supplies the destination, so no door is needed.
      st.cabView=0;
      blockedExit=false;
      keys.clear();
      passengers?.leave();
    }else if(current.kind==='sprint'){
      race=null;
      st.sprint=false;
      keys.clear();
    }else if(current.kind==='workout'||courtGame()){
      if(courtGame())keys.clear();
      current.stop();
      pos.copy(approach);
      rig.position.copy(pos);
    }else if(current.kind==='basketball'){
      current.stop();
    }else if(drivingNow()){
      const centre=pos.clone();
      if(!travelling&&!current.temporary&&!stepOff()){blockedExit=true;return}
      sound?.releaseHorn();
      const exit=pos.clone();
      pos.copy(centre);
      drive.park();
      pos.copy(exit);
      st.sprint=blockedExit=false;
      parked=travelling||current.temporary?null:current;
      race=null;
      rig.rotation.set(0,st.yaw,0);
      keys.clear();
    }else if(current.kind==='scooter'){
      if(!travelling && (!st.ground || !stepOff())){
        blockedExit=true;
        return;
      }
      if(!st.ground){
        const base=heightAt(pos.x,pos.z,pos.y);
        current.ride(new THREE.Vector3(pos.x,base,pos.z),st.yaw);
      }
      blockedExit=false;
      if(st.cabView)drive.cycleView(current);
      current.park();
      parked=travelling?null:current;
      rideSpeed=scooterMotion=0;
      rig.rotation.set(0,st.yaw,0);
    }else{
      if(!travelling)sound?.hit('actions','cloth',.17);
      pos.copy(approach);
    }
    current=null;
    st.activity=null;
  }
  function interact(){
    runOut=0;
    if(current?.kind==='basketball')return true;
    if(current){leave();return true}
    const target=nearest();
    if(!target)return !!looseBall;
    if(target.kind==='passenger'){
      if(!target.full&&!target.moving)passengers.request(target.driver);
      return true;
    }
    const quickRematch=padelResult?.court===target&&padelResult.quick;
    clearPadelResult();
    if(target.kind==='sprint'){
      startSprint(target.track);
      return true;
    }
    if(target.kind==='car'||target.kind==='bike'){
      const spawn=drive.start(target);
      if(spawn)mount(target,spawn);
      return true;
    }
    jumpQueued=false;
    st.sprint=st.atEdge=false;
    st.vy=0;
    approach.copy(pos);
    current=target;
    st.activity=target.kind;
    parked=null;
    if(courtGame()){
      keys.clear();
      const start=courtGames[target.kind];
      current=start(target,avatar,camera,pos,st,buildings,keys,sound);
      if(target.kind==='padel'){
        st.camDist=DIST;
        if(quickRematch)current.press('KeyT');
      }
    }else if(target.kind==='workout'){
      current=workout(target,avatar,pos,st,sound);
    }else if(target.kind==='basketball'){
      current=shoot(target);
    }else if(target.kind==='scooter'){
      target.pickup();
      st.yaw=st.camYaw;
      target.ride(pos,st.yaw);
    }else{
      sound?.hit('actions','seat',.23);
      st.yaw=target.yaw;
      pos.copy(target.point);
    }
    return true;
  }
  function mount(target,spawn){
    jumpQueued=blockedExit=st.sprint=st.atEdge=false;
    keys.clear();
    parked=null;
    approach.copy(pos);
    current=target;
    drive.enter(target,spawn);
  }
  function cancelRide(){
    if(!drivingNow()&&st.activity!=='scooter')return;
    leave();
    // A lost claim must release immediately, even against a wall or
    // halfway through a scooter jump.
    if(current){
      leave(true);
      pos.copy(approach);
    }
    parked=null;
    blockedExit=false;
    st.ground=true;
    st.vy=0;
    rig.position.copy(pos);
  }
  function gridPosition(car=current){
    let spawn=race.reset();
    // A free-roam vehicle may have been left across a starting slot.
    // Back up along the same street instead of spawning inside its body.
    for(let i=1;i<=6&&!drive.canPlace(car,spawn);i++)
      spawn=gridPose(race.track,race.passed,race.side,i*3);
    spawn.y=heightAt(spawn.x,spawn.z);
    return spawn;
  }
  function startRace(track,pace){
    leave(true);
    sound?.reset();
    st.flying=false;
    const car=buildings.raceCars().player;
    const checkpoint=finish=>sound?.hit('sports','checkpoint',.16,finish?1.18:1);
    race=raceMatch(track,pace,pose=>drive.canPlace(car,pose),checkpoint);
    mount(car,gridPosition(car));
    if(pace?.online)connectRace(race,onlineGames,{checkpoint,place:()=>drive.enter(car,gridPosition(car))});
  }
  function startSprint(track,pace){
    leave(true);
    sound?.reset();
    keys.clear();
    parked=null;
    jumpQueued=blockedExit=false;
    current=race=sprintMatch(track,pace);
    if(pace?.online)connectRace(race,onlineGames);
    const {yaw}=track.pose(0);
    Object.assign(st,{activity:'sprint',flying:false,atEdge:false,ground:true,vy:0,sprint:false,
      yaw,camYaw:yaw,camPitch:-.18,camDist:DIST,phase:0});
    runStraight(0);
  }
  // Keep the car mounted with its current speed and steering. A runner
  // returns to normal foot movement with a few strides of momentum.
  function finishRace(){
    race?.stop?.();
    if(current===race){
      runOut=race.speed;
      current=null;
      st.activity=null;
    }
    race=null;
  }
  function runStraight(dt){
    const {distance}=race;
    race.advance(dt);
    const moved=race.distance-distance;
    const side=race.side??-1;
    const {x,z,yaw}=race.track.pose(race.distance,side);
    pos.set(x,heightAt(x,z),z);
    st.sprint=race.speed>.1;
    const phase=st.phase;
    st.phase=(race.distance/runStride)%1;
    if(Math.floor(phase*2)!==Math.floor(st.phase*2))sound?.step(pos,true,st.phase<.5?1:-1,0);
    rig.visible=true;
    rig.position.copy(pos);
    rig.rotation.set(0,yaw,0);
    pose(dt,st.phase,Math.min(1,race.speed/WALK),st.sprint);
    // Keep both lanes in view without requiring steering or camera input.
    // As the opponent drops behind, move the lens over to our lane so
    // they run out of frame naturally without crossing the camera.
    const lead=THREE.MathUtils.smoothstep(race.distance-race.cpu.distance,.4,4.6);
    const focus=race.track.pose(race.distance,side*(.25+.75*lead));
    const back=DIST+race.speed*.06;
    camera.position.set(focus.x+Math.sin(yaw)*back+side*.55*lead*Math.cos(yaw),pos.y+2.22,
      focus.z+Math.cos(yaw)*back-side*.55*lead*Math.sin(yaw));
    camera.lookAt(focus.x,pos.y+1.18,focus.z);
    lens(dt,moved);
  }
  function startRide(kind){
    if(!race&&(current?.name??current?.kind)===kind)return true;
    const choice=drive.quickStart(kind);
    if(!choice)return false;
    leave(true);
    st.flying=false;
    mount(choice.target,choice.spawn);
    return true;
  }
  function fly(enabled){
    if(enabled===st.flying)return;
    if(enabled){
      leave(true);
      eye.copy(camera.position);
    }else{
      // Start a normal fall beneath the lens. Keep low passes above roofs
      // even when the eye is less than one avatar height above the surface.
      if(edge && !inside(edge,eye.x,eye.z))return;
      pos.copy(eye);
      pos.y=Math.max(eye.y-EYE,heightAt(eye.x,eye.z,eye.y));
      for(const b of buildings.grid.at(eye.x,eye.z)){
        const lift=bodyLift(buildings,b,eye.x,eye.z);
        const roof=bodyTop(buildings,b,eye.x,eye.z);
        if(roof>pos.y && b.base+lift<=eye.y && inside(b.rings,eye.x,eye.z))pos.y=roof;
      }
      st.yaw=st.camYaw;
      st.camPitch=THREE.MathUtils.clamp(st.camPitch,-1.14,.99);
      st.camDist=.3;
      st.vy=0;
      st.ground=false;
    }
    st.flying=enabled;
    keys.clear();
    jumpQueued=false;
  }

  const {rig, pose} = avatar;
  // Feet may straddle a kerb or two stair treads. Sample in the direction
  // the avatar is facing, leaving collision and camera height at the root.
  const footing={
    turn:0,
    rise(right,forward){
      if(!st.ground)return 0;
      const c=Math.cos(st.yaw),s=Math.sin(st.yaw);
      const rise=heightAt(pos.x+right*c-forward*s,pos.z-right*s-forward*c,pos.y)-pos.y;
      return Math.abs(rise)<=.22?rise:0;
    }
  };
  let dragging = false, travel = 0;
  let jumpQueued = false, active = false;
  let cruiseSpeed=12;
  function flightSpeed(){
    const boost=keys.has('ShiftLeft')||keys.has('ShiftRight');
    return boost?Math.min(120,cruiseSpeed*55/12):cruiseSpeed;
  }
  addEventListener('wheel', e => {
    if(!active || !st.flying || e.ctrlKey || e.metaKey || !e.deltaY)return;
    e.preventDefault();
    // Scale proportionally so fine trackpad gestures stay precise at low speeds.
    const unit=e.deltaMode===1?32:e.deltaMode===2?100:1;
    const steps=THREE.MathUtils.clamp(-e.deltaY*unit/100,-2,2);
    cruiseSpeed=THREE.MathUtils.clamp(cruiseSpeed*1.3**steps,.25,80);
  },{passive:false});
  function press(code,repeat=false) {
    if(!active||padelResult&&repeat&&!keys.has(code))return;
    if(!repeat)sound?.resume();
    if(current?.effort&&code==='KeyR'){
      if(!repeat)current.effort.retry();
      return;
    }
    if(race&&drivingNow()&&code==='KeyR'){
      if(!repeat&&race.time>=0&&!race.result){
        if(race.recover)race.recover();
        else drive.enter(current,gridPosition());
      }
      return;
    }
    if((code==='ShiftLeft'||code==='ShiftRight')&&current?.shiftAction==='pops'){
      if(!repeat&&current.effects.burst())motor.burst();
      return;
    }
    if(code==='KeyH'&&(drivingNow()||current?.kind==='scooter')){
      if(!repeat){
        sound?.horn(current);
        if(st.activity==='car'){
          keys.add(code);
          motor.tap();
        }
      }
      return;
    }
    if(code==='KeyL'&&current?.response){
      if(!repeat)current.signals=(current.signals+1)%3;
      return;
    }
    if(code==='KeyC'&&current?.journey){
      if(!repeat){
        st.cabView=st.cabView?0:1;
        st.camYaw=st.yaw;
        st.camPitch=st.cabView?-.12:-.24;
      }
      return;
    }
    if(code==='KeyC'&&rideViews(current)){
      if(!repeat)drive.cycleView(current);
      return;
    }
    if(code==='KeyC' && !st.flying && canUseFirstPerson() && !repeat){
      st.firstPerson=!st.firstPerson;
      if(st.firstPerson)st.camPitch=0;
      return;
    }
    if(code==='KeyE' && !st.flying && (repeat || interact()))return;
    if(courtGame()){
      if(!repeat)current.press(code);
      keys.add(code);
      return;
    }
    if (code === 'Space') {
      if((current?.kind==='workout'||current?.kind==='sprint')&&!repeat&&!keys.has('Space'))current.tap();
      if (!current && !runOut && !st.flying && !repeat && st.ground) jumpQueued = true;
    }
    keys.add(code);
  }
  function release(code) {
    keys.delete(code);
    if(code==='KeyH')sound?.releaseHorn();
    if(courtGame())current.release?.(code);
  }
  addEventListener('keydown', e => {
    if (!active || e.metaKey || e.ctrlKey || e.altKey) return;
    if(courtGame()&&e.target.matches?.('#padel button, #table-tennis button, #volleyball button')&&
       ['Space','Enter','NumpadEnter'].includes(e.code))return;
    if(e.code==='Space'||(courtGame()&&e.code.startsWith('Arrow')))e.preventDefault();
    press(e.code,e.repeat);
  });
  addEventListener('keyup', e => release(e.code));
  addEventListener('blur', () => { sound?.releaseHorn(); current?.effects?.reset(); keys.clear(); dragging = false; jumpQueued = false; });
  dom.addEventListener('mousedown', e => {
    if (active && e.button === 0) {
      sound?.resume();
      dragging = true; travel = 0;
      if(courtGame())current.press('Mouse0');
    }
  });
  addEventListener('mouseup', e => {
    dragging = false;
    if(e.button===0&&courtGame())current.release?.('Mouse0');
  });
  dom.addEventListener('click', async e => {
    if (e.pointerType==='touch' || !active || travel > 5 || document.pointerLockElement === dom) return;
    try { await dom.requestPointerLock?.(); } catch { /* Drag to orbit if locked input is unavailable. */ }
  });
  addEventListener('mousemove', e => {
    if (!active || (!dragging && document.pointerLockElement !== dom)) return;
    travel += Math.abs(e.movementX) + Math.abs(e.movementY);
    turn(e.movementX,e.movementY);
  });
  function turn(dx,dy) {
    if(!active)return;
    if(current?.kind==='sprint')return;
    if(drivingNow())drive.orbit();
    const rate=.003*settings.sensitivity/100;
    if(courtGame()){
      current.aim(dx*rate*7,dy*rate*8);
      return;
    }
    st.camYaw -= dx*rate;
    st.camPitch = THREE.MathUtils.clamp(st.camPitch-dy*rate*(settings.invert?-1:1),st.flying?-1.56:-1.14,st.flying?1.56:.99);
  }

  // ---- collision: push the circle out of nearby footprint edges (only below the roof)
  // Leave room for projecting sills beyond the OSM wall footprint.
  const margins = {w182089737:.255,w193390738:.055,w264210365:.54,w264213451:.45,w264212444:.4};
  const neighbours = new Set();
  const offsets=[[1.1,1.1],[-1.1,1.1],[1.1,-1.1],[-1.1,-1.1]];
  function near(x,z){
    neighbours.clear();
    for (const [a,b] of offsets) for (const r of buildings.grid.at(x+a,z+b)) neighbours.add(r);
    return neighbours;
  }
  function inset(b,x,z){
    return b.id==='w264213447' && x>-4.38 ? .51 : margins[b.id]??0;
  }
  function collide() {
    for (const b of near(pos.x, pos.z)) {
      const radius=R+inset(b,pos.x,pos.z);
      if(!overlapsBox(b.rings,pos.x-radius,pos.z-radius,pos.x+radius,pos.z+radius))continue;
      const localY=pos.y-bodyLift(buildings,b,pos.x,pos.z);
      if (pos.y >= bodyTop(buildings,b,pos.x,pos.z) || localY + 1.8 < b.base) continue;
      let best = null;
      for (const r of b.rings) for (let i = 0; i < r.length; i++) {
        const c = closest(pos.x, pos.z, ...r[i], ...r[(i + 1) % r.length]);
        if (!best || c[2] < best[2]) best = c;
      }
      if (!best) continue;
      const d = Math.sqrt(best[2]), into = inside(b.rings, pos.x, pos.z);
      if (!into && d >= radius) continue;
      const nx = (pos.x - best[0]) / (d || 1), nz = (pos.z - best[1]) / (d || 1), s = into ? -1 : 1; // inside: out past the nearest edge
      pos.x = best[0] + nx * s * radius; pos.z = best[1] + nz * s * radius;
    }
  }
  const cameraBodies=[];
  function solid(x,y,z) {
    for (const b of cameraBodies) {
      const localY=y-bodyLift(buildings,b,x,z);
      if(y >= bodyTop(buildings,b,x,z)+.12 || localY <= b.base-.15)continue;
      if(inside(b.rings,x,z))return true;
      const pad=inset(b,x,z);
      if(pad && (inside(b.rings,x-pad,z)||inside(b.rings,x+pad,z)||
        inside(b.rings,x,z-pad)||inside(b.rings,x,z+pad)))return true;
    }
    return false;
  }

  // The chase camera takes many samples within each 16 m cell. Reject
  // outlines outside the entire segment once per cell, then retain the
  // original probe spacing, cell membership and first wall hit.
  function clearance(pivot,dir,want,floor){
    const endX=pivot.x+want*dir.x,endZ=pivot.z+want*dir.z;
    const x0=Math.min(pivot.x,endX),x1=Math.max(pivot.x,endX);
    const z0=Math.min(pivot.z,endZ),z1=Math.max(pivot.z,endZ);
    let previous;
    for(let t=.3;t<=want;t+=.25){
      const x=pivot.x+t*dir.x,z=pivot.z+t*dir.z;
      const cell=buildings.grid.at(x,z);
      if(cell!==previous){
        previous=cell;
        cameraBodies.length=0;
        for(const b of cell){
          // The projecting sill applies only east of its threshold.
          const pad=inset(b,x1,z1);
          if(overlapsBox(b.rings,x0-pad,z0-pad,x1+pad,z1+pad))cameraBodies.push(b);
        }
      }
      if(solid(x,Math.max(pivot.y+t*dir.y,floor),z))return Math.max(.3,t-.3);
    }
    return want;
  }

  const fwd = new THREE.Vector3(), right = new THREE.Vector3(), move = new THREE.Vector3();
  function update(dt) {
    dt = THREE.MathUtils.clamp(dt, 0, 0.08);
    integrate(dt);
    if(race?.dismiss)leave();
    // Advance the burst once per rendered frame, including grid countdowns.
    current?.effects?.update(dt,current,st,sound);
    st.skid=skids?.(dt,current,st,traffic)??0;
    if(padelResult&&padelResult.update(dt,st.firstPerson))clearPadelResult();
    sound?.update(dt,st.flying?eye:pos,st,current,scooterMotion,keys,race,traffic);
  }
  function integrate(dt){
    const riding=st.activity==='scooter';
    // Keep collision steps shorter than the player radius at boost speed.
    if((riding||drivingNow()) && dt>.021){
      const n=Math.ceil(dt/.02);
      for(let i=0;i<n;i++)integrate(dt/n);
      return;
    }
    if(buildings.parkingArms)for(const lift of buildings.parkingArms)lift(dt,pos,st,current,traffic);
    if(looseBall?.update(dt)){
      looseBall.stop();
      looseBall=null;
    }
    if(current?.kind==='sprint'){
      runStraight(dt);
      return;
    }
    if(courtGame()){
      const result=current.update(dt);
      if(current.kind==='padel'&&result){
        // A completed match hands off in place. Only a manual exit
        // restores the saved approach at the entrance.
        padelResult=result;
        current=null;
        keys.clear();
        jumpQueued=dragging=false;
        Object.assign(st,{activity:null,ground:true,vy:0,phase:0,sprint:false});
        follow(0,0);
      }
      return;
    }
    if(current?.kind==='workout'){
      current.update(dt);
      follow(dt,0);
      return;
    }
    st.camYaw += (Number(keys.has('KeyQ')) - Number(keys.has('KeyE') || keys.has('KeyX'))) * dt * 2.15;
    if(current?.kind==='basketball'){
      current.update(dt);
      if(current.sinceRelease<0){
        follow(dt,0);
        return;
      }
      // The shot keeps playing independently of walking, jumping and turning.
      looseBall=current;
      current=null;
      st.activity=null;
      dt=looseBall.sinceRelease;
    }
    if(current?.journey){
      alignSeat();
      pose(dt,0,0,false,0,'car',current.place.cabin,!!st.cabView);
      follow(dt,0);
      return;
    }
    if(drivingNow()){
      if(race)race.advance(dt,pos,st,step=>drive.update(step,keys));
      else drive.update(dt,keys);
      if(st.speed)blockedExit=false;
      if(st.activity==='bike'){
        rig.rotation.set(st.pitch,st.yaw,st.bank,'YXZ');
        rig.position.set(0,.013,.174).applyEuler(rig.rotation).add(pos);
        pose(dt,st.phase,Math.abs(st.speed)/10,st.sprint,0,'bike',st.backstep,st.cabView===1);
      }else if(current.cabin){
        rig.rotation.set(st.pitch,st.yaw,st.bank,'YXZ');
        rig.position.set(current.cabin.x??0,0,current.cabin.driver).applyMatrix4(current.frame);
        pose(dt,st.speed,current.motorcycle?forkAngle(st):st.steer,false,0,'car',current.cabin,st.cabView===1);
      }
      follow(dt,Math.abs(st.speed)*dt);
      return;
    }
    fwd.set(-Math.sin(st.camYaw), 0, -Math.cos(st.camYaw)); right.set(-fwd.z, 0, fwd.x);
    if(st.flying){
      camera.rotation.set(st.camPitch,st.camYaw,0,'YXZ');
      camera.getWorldDirection(fwd);
    }
    move.set(0, 0, 0);
    if (keys.has('KeyW') || keys.has('ArrowUp')) move.add(fwd);
    if (keys.has('KeyS') || keys.has('ArrowDown')) move.sub(fwd);
    if (keys.has('KeyD') || keys.has('ArrowRight')) move.add(right);
    if (keys.has('KeyA') || keys.has('ArrowLeft')) move.sub(right);
    if(st.flying){
      move.y+=Number(keys.has('Space'))-Number(keys.has('KeyC'));
      eye.addScaledVector(move.normalize(),dt*flightSpeed());
      lens(dt,0);
      camera.position.copy(eye);
      rig.visible=false;
      return;
    }
    if(current && !riding){
      rig.position.copy(pos);
      rig.rotation.y=st.yaw;
      pose(dt,0,0,false,0,current.kind);
      follow(dt,0);
      return;
    }
    if(move.lengthSq())runOut=0;
    st.sprint = runOut>WALK || (move.lengthSq() > 0 && (keys.has('ShiftLeft') || keys.has('ShiftRight')));
    const x0 = pos.x, z0 = pos.z, yaw0=st.yaw;
    if(riding){
      // In rider view the bars steer independently of looking around.
      // Camera-relative strafing here would feed each turn back into itself.
      const driving=move.lengthSq()>0;
      let demand=driving?(st.sprint?13:9):0;
      if(st.cabView){
        const turn=Number(keys.has('KeyA')||keys.has('ArrowLeft'))-Number(keys.has('KeyD')||keys.has('ArrowRight'));
        const delta=turn*2.45*dt;
        st.yaw+=delta;
        st.camYaw+=delta;
        demand=keys.has('KeyS')||keys.has('ArrowDown')?-2:keys.has('KeyW')||keys.has('ArrowUp')?demand:0;
      }
      rideSpeed=THREE.MathUtils.damp(rideSpeed,demand,demand?5:12,dt);
      if(Math.abs(rideSpeed)<.015)rideSpeed=0;
      if(driving&&!st.cabView){
        const delta=Math.atan2(-move.x,-move.z)-st.yaw;
        st.yaw+=THREE.MathUtils.clamp(Math.atan2(Math.sin(delta),Math.cos(delta)),-8*dt,8*dt);
      }
      pos.x-=Math.sin(st.yaw)*rideSpeed*dt;
      pos.z-=Math.cos(st.yaw)*rideSpeed*dt;
    }else if(runOut>0){
      // At top speed it takes 3.14 m to stop, inside either run-off.
      const next=Math.max(0,runOut-20*dt);
      const travel=(runOut*runOut-next*next)/40;
      pos.x-=Math.sin(st.yaw)*travel;
      pos.z-=Math.cos(st.yaw)*travel;
      runOut=next;
    }else if (move.lengthSq() > 0) {
      move.normalize().multiplyScalar((st.sprint ? SPRINT : WALK) * dt);
      pos.add(move);
      const want = Math.atan2(-move.x, -move.z); // turn toward where it walks
      st.yaw += Math.atan2(Math.sin(want - st.yaw), Math.cos(want - st.yaw)) * Math.min(1, dt * 12);
    }
    // Slide along the perimeter without crossing it, including while jumping.
    st.atEdge = false;
    if (edge && !inside(edge,pos.x,pos.z)) {
      st.atEdge=true;
      if(inside(edge,x0,pos.z)) pos.x=x0;
      else if(inside(edge,pos.x,z0)) pos.z=z0;
      else {pos.x=x0;pos.z=z0}
    }
    if (jumpQueued && st.ground) {
      sound?.step(pos,st.sprint,0,0,.8);
      st.vy = 5.85; st.ground = false;
    }
    jumpQueued = false;
    // Integrate a ballistic arc. Resolve descending landings on seats before lateral contacts.
    const prevY = pos.y,wasGrounded=st.ground;
    const gravity=looseBall?.airborne?looseBall.gravity:16;
    pos.y += (st.vy - gravity * dt / 2) * dt;
    st.vy -= gravity * dt;
    let ground = heightAt(pos.x, pos.z, prevY);
    for (const b of buildings.grid.at(pos.x,pos.z)) {
      const top=bodyTop(buildings,b,pos.x,pos.z);
      if (prevY >= top && top > ground && inside(b.rings,pos.x,pos.z)) ground = top;
    }
    // Stay planted on the next tread or a descending ramp. A slow frame
    // at sprint speed can cross two treads. Jumps still use the full arc.
    // A lateral collision can shift the previous foot position a few
    // millimetres down a crossfall after the vertical contact was solved.
    const followSteps = st.ground && prevY > ground && Math.abs(prevY-heightAt(x0,z0,prevY)) < .008
      && prevY - ground <= (Math.hypot(pos.x-x0,pos.z-z0) > .37 ? .43 : .22);
    st.ground = pos.y <= ground || followSteps;
    const landing=!wasGrounded&&st.ground&&st.vy< -1.3;
    if(landing&&!riding){
      sound?.step(pos,false,0,0,1.15+Math.min(.58,-st.vy*.08));
    }
    if (st.ground) {pos.y = ground; st.vy = 0;}
    collide();
    contacts.walk(pos,x0,z0,collide,edge,riding);
    if(edge && !inside(edge,pos.x,pos.z)) {pos.x=x0;pos.z=z0;st.atEdge=true}
    const moved = Math.hypot(pos.x - x0, pos.z - z0);
    const phase=st.phase;
    st.phase = (phase + moved / (st.sprint ? runStride : walkStride)) % 1;
    // A riser often falls between two foot contacts. Remember the largest
    // single change during the stride, discounting the surveyed hillside.
    if(riding||!wasGrounded||!st.ground||!moved)strideRise=0;
    else{
      if(Math.abs(pos.y-prevY)>.05)
        strideRise=Math.max(strideRise,Math.abs(pos.y-prevY-(shift(pos.x,pos.z)-shift(x0,z0))));
      if(Math.floor(phase*2)!==Math.floor(st.phase*2)){
        sound?.step(pos,st.sprint,st.phase<.5?1:-1,strideRise);
        strideRise=0;
      }
    }
    rig.position.copy(pos);
    rig.rotation.y = st.yaw;
    if(riding){
      if(moved>.001)blockedExit=false;
      if(st.ground){
        const before=rideSpeed;
        rideSpeed=crossBump(rideSpeed,x0,z0,yaw0,pos.x,pos.z,st.yaw,.456,0,-.12);
        if(before>rideSpeed)sound?.bump(before);
        if(dt>0){
          if(moved<dt*Math.abs(rideSpeed)*.1&&scooterMotion>2)sound?.impact(scooterMotion);
          scooterMotion=Math.min(Math.abs(rideSpeed),moved/dt);
        }
      }
      const pitch=current.ride(pos,st.yaw,st.ground);
      // Match the deck at the rider's feet, slightly behind its midpoint.
      rig.rotation.set(pitch,st.yaw,0,'YXZ');
      rig.position.y=current.point.y-.12*Math.sin(pitch);
    }
    footing.turn=dt>0?(st.yaw-yaw0)/(dt*8):0;
    pose(dt, st.phase, Math.min(1, moved / Math.max(1e-5, dt * WALK)), st.sprint,
      st.ground ? 0 : Math.min(1, .3 + (pos.y-ground)*1.6),st.activity??looseBall?.followThrough,footing,riding&&st.cabView===1);

    follow(dt,moved);
  }

  function lens(dt,moved){
    const fov = settings.fov + (camera.aspect < 1 ? 13 : 0) + (st.cabView ? 14 : st.sprint && moved > 0 ? 4 : 0);
    if (Math.abs(camera.fov - fov) > 0.05) { camera.fov += (fov - camera.fov) * Math.min(1, dt * 6); camera.updateProjectionMatrix(); }
  }

  function follow(dt,moved){
    lens(dt,moved);
    if(st.cabView){
      if(current.journey)return passengerView(camera,rig,st,current.place);
      // Keep the lens in the vehicle's frame, including roll and road grade.
      // The normal chase-camera wall test would push it through the windscreen.
      placeLens(camera,rig,current,st);
      return;
    }
    if(st.firstPerson && canUseFirstPerson()){
      camera.position.set(pos.x,pos.y+(avatar.eyeHeight??1.65),pos.z);
      camera.rotation.set(st.camPitch,st.camYaw,0,'YXZ');
      rig.visible=false;
      return;
    }
    // camera: orbit the pivot, pull in when blocked
    // Cap the shoulder drop on elevated plazas so the lens stays above the paving.
    const datum=shift(pos.x,pos.z),localY=pos.y-datum;
    const vehicle=current?.journey?.ride??(drivingNow()?current:null);
    const tall=vehicle?.kind==='car'&&vehicle.height>1.85;
    const pivotY = current?.kind==='basketball'?current.pivot:
      !current&&looseBall?.airborne?looseBall.pivot:
      tall?pos.y+vehicle.height*.72-EYE:
      vehicle?pos.y+(vehicle.kind==='car'?-.32:-.35):current && current.kind!=='scooter' ? pos.y-.9 : pos.y - Math.min(.32, Math.max(localY,0)*.32);
    const training=current?.kind==='workout';
    const pivot = training?current.focus:new THREE.Vector3(pos.x, pivotY + EYE, pos.z);
    const dir = new THREE.Vector3(Math.sin(st.camYaw) * Math.cos(st.camPitch), -Math.sin(st.camPitch), Math.cos(st.camYaw) * Math.cos(st.camPitch));
    const want = training?2.64:vehicle?chaseDistance(vehicle)+.048*Math.abs(st.speed):DIST * (st.sprint ? 1.12 : 1);
    const free=clearance(pivot,dir,want,Math.min(datum,pos.y)+.48);
    // Raise the chase view if backing towards a wall or a parked car.
    if(tall&&free<vehicle.length+1.8)dir.y=Math.max(dir.y,(vehicle.height*.32+.45)/free+.26);
    else if(vehicle&&free<3.4)dir.y=Math.max(dir.y,(2.8-free)*.68+.38);
    st.camDist = free < st.camDist ? free : st.camDist + (free - st.camDist) * Math.min(1, dt * 3);
    camera.position.copy(pivot).addScaledVector(dir, st.camDist);
    // On the descent the steps behind the player rise into the follow camera.
    // Limit the probe to the flight being used so it can still pass underneath.
    if(localY>0 && buildings.cathedralFloor(pos.x,pos.z,localY)>0){
      const floor=shift(camera.position.x,camera.position.z)+buildings.cathedralFloor(camera.position.x,camera.position.z,localY+st.camDist*.58);
      camera.position.y=Math.max(camera.position.y,floor+.42);
    }
    rig.visible = vehicle?.kind==='car' ? !!vehicle.cabin : st.camDist > 1.2;
    // Keep the camera above ground even when looking up the clock tower.
    if(st.camPitch>.28||localY<0){
      camera.position.y=Math.max(camera.position.y,pivotY+.48,heightAt(camera.position.x,camera.position.z,pos.y)+.22);
      camera.lookAt(camera.position.clone().sub(dir));
    }else camera.lookAt(pivot);
  }

  return {
    get prompt(){
      if(race)return '';
      if(blockedExit)return current?.journey?'Wait for a clear exit':'Move to a clear space first';
      if(current?.journey)return 'Leave '+(current.journey.ride.name??'car');
      if(st.cabView||current?.kind==='basketball'||courtGame())return '';
      if(current?.kind==='workout')return current.label;
      if(drivingNow())return st.activity==='car'&&!current.motorcycle?'Exit '+(current.name??'car'):'Dismount';
      if(current)return current.kind==='scooter'?'Dismount':'Stand up';
      const target=nearest();
      if(target?.kind==='passenger'){
        if(target.full)return 'No seats available';
        if(target.moving)return 'Wait for the vehicle to stop';
        return 'Board '+target.model;
      }
      if(target?.kind==='workout')return exerciseNames[target.id];
      if(target?.kind==='sprint')return 'Race 100 m against CPU';
      if(target?.kind==='basketball')return 'Shoot ball';
      if(target?.kind==='volleyball')return 'Play beach volleyball';
      if(target?.kind==='tableTennis')return 'Play table tennis';
      if(target?.kind==='padel')return target===padelResult?.court?'Rematch':'Play padel';
      if(target?.kind==='car'||target?.kind==='bike'){
        if(!drive.start(target))return '';
        if(target.motorcycle)return 'Ride '+target.name;
        return target.kind==='car'?'Drive '+(target.name??'car'):'Ride bike';
      }
      return !target?'':target.kind==='scooter'?'Ride scooter':'Sit down';
    },
    get flightSpeed(){return flightSpeed()},
    get effort(){return current?.effort??null},
    get padelNear(){return st.activity==='padel'&&current?.match?6.25:padelResult?.near??.09},
    get race(){return race},
    spectatorFrame(){return spectatorFrame(current,looseBall,race,pos,heightAt)},
    // Match equipment by the surveyed point, not a brittle array index.
    workoutAt(id,point){
      return buildings.interactions?.find(station=>station.kind==='workout'&&station.id===id&&
        station.point.distanceToSquared(point)<.04);
    },
    get terrainShift(){return shift},
    startRace,startSprint,finishRace,press,release,turn,
    quitRace(){if(race||current?.temporary)leave()},
    get drivenCar(){return st.activity==='car'?current:null},
    get currentRide(){return drivingNow()||st.activity==='scooter'?current:null},
    get passenger(){return current?.journey??null},
    setPassengers(service){
      if(!service)exitPassenger(true);
      passengers=service;
    },
    contacts,boardPassenger,cancelRide,traffic,motor,
    exitPassenger(){exitPassenger(true)},
    // Interpolation can move the driver's rig after local physics has
    // run. Match the vehicle before drawing the passenger or their view.
    syncPassenger(){
      if(!current?.journey)return;
      const {point,yaw,pitch=0,bank=0}=current.journey;
      if(pos.equals(point)&&st.yaw===yaw&&rig.rotation.x===pitch&&rig.rotation.z===bank)return;
      alignSeat();
      follow(0,0);
    },
    get rideLibrary(){return buildings.rideLibrary},
    get nextView(){return current?.journey&&!st.cabView?'Passenger':rideViews(current)?.[st.cabView]?.name??'Outside'},
    // Use the same clear bay and paint finish as Start, without mounting.
    previewRide(kind){
      if(kind==='scooter')return {preview:buildings.scooterPreview,speed:13};
      if(!race&&(current?.name??current?.kind)===kind)return current;
      return drive.quickStart(kind)?.target??buildings.rides.find(v=>(v.name??v.kind)===kind);
    },
    rig, get pos(){return st.flying?eye:pos}, state: st, update, fly, startRide,
    get eyeHeight(){return avatar.eyeHeight},
    setActive(value) {
      // Let the finish chime ring out if play stops on the final checkpoint.
      sound?.sync(value,!value&&race?.result&&drivingNow()?'checkpoint':undefined);
      active=value; keys.clear(); jumpQueued=false; dragging=false;
      if(!active)current?.effects?.reset();
      if(!active&&courtGame())current.cancel?.();
    },
    go(x, z) { leave(true); sound?.reset(); strideRise=0; parked=null; st.flying=false; keys.clear(); st.camDist=DIST; pos.set(x, heightAt(x, z), z); st.vy = 0; st.ground=true; jumpQueued=false; },
    look(yaw, pitch = st.camPitch) { st.camYaw = yaw; st.camPitch = pitch; },
  };
}
