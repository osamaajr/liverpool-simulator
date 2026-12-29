export const paces=[
  {name:'Easy',speed:16.4,grip:.86,acceleration:7.4},
  {name:'Sport',speed:19.5,grip:.97,acceleration:7.8},
  {name:'Pro',speed:21.75,grip:1.06,acceleration:8.2}
];
export const gateRadius=5.6;
export function clock(seconds){
  const cs=Math.max(0,Math.round(seconds*100));
  return Math.floor(cs/6000)+':'+String(Math.floor(cs/100)%60).padStart(2,'0')+'.'+String(cs%100).padStart(2,'0');
}
export function bestTime(track,time){
  const key='liverpool-simulator.racing.v1.'+track.id;
  try{
    const value=Number(localStorage.getItem(key));
    const best=Number.isFinite(value)&&value>0?value:null;
    if(time>0&&(!best||time<best))localStorage.setItem(key,String(time));
    return best;
  }catch{return null}
}

// Signed travel through a gate, tested on the swept segment. Crossing
// backwards or driving parallel to the finish cannot win the race.
export function crossing(gate,from,to){
  const s=Math.sin(gate.yaw),c=Math.cos(gate.yaw);
  const a=(from.x-gate.x)*s+(from.z-gate.z)*c;
  const b=(to.x-gate.x)*s+(to.z-gate.z)*c;
  if(a<=0||b>0)return null;
  const t=a/(a-b);
  const x=from.x+(to.x-from.x)*t-gate.x,z=from.z+(to.z-from.z)*t-gate.z;
  return Math.abs(x*c-z*s)<=gateRadius?t:null;
}

export function projectCourse({gates,samples},passed,pos){
  // Project only between the gates currently in play. The shared
  // start/finish of a circuit must never count as a completed lap.
  const lo=gates[passed-1]?.s??0,hi=gates[passed].s;
  let best=Infinity,station=lo;
  for(let i=Math.floor(lo);i<hi;i++){
    const [x,z]=samples[i],[u,v]=samples[i+1];
    const dx=u-x,dz=v-z;
    const t=Math.max(0,Math.min(1,((pos.x-x)*dx+(pos.z-z)*dz)/(dx*dx+dz*dz)));
    const dist=(pos.x-x-t*dx)**2+(pos.z-z-t*dz)**2;
    if(dist<best){best=dist;station=i+t}
  }
  return {distance:Math.max(lo,Math.min(hi,station)),missSq:best};
}

// Cars are non-contact, but lined up in opposite lanes on the grid.
// A reset backs up in three-metre steps if a parked car blocks the gate.
export function gridPose(track,passed,side=-1,back=0){
  const station=track.gates[passed-1]?.s??0;
  return track.pose(station-back,passed?0:side*1.38);
}

export function raceMatch(track,pace=paces[1],clear=()=>true,onCheckpoint){
  const cpu={distance:0,speed:0,braking:false,finish:null,pose:track.pose(0,1.38)};
  const race={track,pace,cpu,time:-3,passed:0,distance:0,offCourse:false,wrongWay:false,
    result:null,advance,reset,first:true};
  const {gates,length}=track;
  function reset(){
    race.offCourse=race.wrongWay=false;
    race.distance=gates[race.passed-1]?.s??0;
    return gridPose(track,race.passed,race.side);
  }
  // Pick an open side for a pass. Look far enough ahead to merge back
  // before a parked vehicle, crossing island or narrow corner.
  let lane=1.38;
  function overtake(dt,player){
    const s=cpu.distance;
    let target=0;
    if(Math.abs(s-race.distance)<14&&!race.offCourse&&track.speeds[Math.floor(s)]>15){
      const line=track.pose(race.distance);
      const offset=(player.x-line.x)*Math.cos(line.yaw)-(player.z-line.z)*Math.sin(line.yaw);
      const side=Math.abs(offset)<.4?Math.sign(lane)||1:offset>0?-1:1;
      const choice=side*Math.max(1.25,2.25-Math.abs(offset));
      if(clear(track.pose(s+Math.max(4,cpu.speed*.76),choice)))target=choice;
    }
    lane+=Math.max(-2.25*dt,Math.min(2.25*dt,target-lane));
    if(lane&&!clear(track.pose(s,lane)))lane=0;
    cpu.pose=track.pose(s,lane);
  }
  function rival(dt,player){
    if(cpu.finish!==null)return;
    // The opponent reads the upcoming bend before committing to a speed.
    // Its clock runs independently, even if the player stops or recovers.
    const target=Math.min(pace.speed,track.speeds[Math.floor(cpu.distance)]*pace.grip);
    const before=cpu.speed;
    cpu.speed+=Math.max(-11*dt,Math.min(pace.acceleration*dt,target-before));
    cpu.braking=cpu.speed<before;
    const travel=(cpu.speed+before)*.5*dt;
    if(cpu.distance+travel>=length){
      cpu.finish=race.time+dt*(length-cpu.distance)/travel;
      cpu.distance=length;
    }else cpu.distance+=travel;
    overtake(dt,player);
  }
  function locate(pos,yaw){
    const {distance,missSq}=projectCourse(track,race.passed,pos);
    race.distance=distance;
    race.offCourse=missSq>8**2;
    race.wrongWay=Math.cos(yaw-track.pose(race.distance).yaw)<-.32;
    race.first=cpu.finish===null&&race.distance>=cpu.distance;
  }
  function advance(dt,pos,state,drive){
    if(race.result)return;
    if(race.time<0){
      const wait=Math.min(dt,-race.time);
      race.time+=wait;
      dt-=wait;
    }
    if(!dt)return;
    if(pace.online){
      // Local steering stays immediate. The Worker counts gates and finishes.
      drive(dt);
      locate(pos,state.yaw);
      return;
    }
    const from={x:pos.x,z:pos.z};
    drive(dt);
    rival(dt,pos);
    const t=crossing(gates[race.passed],from,pos);
    if(t!==null){
      race.passed++;
      const finish=race.passed===gates.length;
      onCheckpoint?.(finish);
      if(finish){
        race.time+=t*dt;
        race.distance=length;
        race.first=cpu.finish===null||race.time<=cpu.finish;
        race.result={time:race.time,cpu:cpu.finish,won:race.first};
        return;
      }
    }
    race.time+=dt;
    locate(pos,state.yaw);
  }
  return race;
}
