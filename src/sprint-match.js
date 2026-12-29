import {at,axis,offset,station,track} from './sprint-track.js';

const {start,length,lane}=track;
export const topSpeed=11.2;
// Reaction and acceleration time constants are in seconds. Every rival
// runs its own pace, independent of the player's position and tap rate.
export const sprintPaces=[
  {name:'Easy',speed:7.8,reaction:.22,ramp:.55},
  {name:'Sport',speed:10.55,reaction:.17,ramp:.46},
  {name:'Pro',speed:topSpeed,reaction:.13,ramp:.39}
];

// Always put the player on the left in the chase view. Measure the race
// from the white lines on the rubber, excluding the run-off at each end.
export const straights=[-1,1].map(direction=>{
  const north=direction<0;
  const yaw=axis.angle+(north?0:Math.PI);
  function pose(distance,side=0){
    const [x,z]=at(-direction*side*lane/2,start+(north?length:0)+direction*distance);
    return {x,z,yaw};
  }
  const samples=Array.from({length:length+1},(_,i)=>{
    const {x,z}=pose(i);
    return [x,z];
  });
  return {name:'100 m sprint',id:north?'chatham-north':'chatham-south',direction:north?'Northbound':'Southbound',
    length,pose,samples,gates:[pose(length)]};
});

export function sprintAt({x,y,z},datum=0){
  if(Math.abs(y-datum)>.5||Math.abs(offset(x,z))>track.half+.55)return null;
  const d=station(x,z)-start;
  // Include the approach pavements and the Chatham Street map arrival.
  if(d>=-8&&d<=3.5)return straights[1];
  if(d>=length-3.5&&d<=length+9)return straights[0];
  return null;
}

export function sprintMatch(track=straights[0],pace=sprintPaces[1]){
  const cpu={speed:0,distance:0,finish:null,pose:track.pose(0,1)};
  const race={kind:'sprint',track,pace,cpu,time:-3,distance:0,speed:0,first:true,passed:0,
    result:null,lastTap:-Infinity,tap,advance};
  let energy=0;
  function tap(){
    if(race.time<0||race.result||race.atLine)return;
    race.lastTap=race.time;
    // Each fresh press gives a short push. Cap the reserve so a fast burst
    // can't bank a whole race, then smooth it into a continuous stride.
    energy=Math.min(1.2,energy+.4);
  }
  function move(runner,target,dt){
    const before=runner.speed;
    runner.speed+=(target-before)*(1-Math.exp(-dt/.32));
    if(runner.speed<.01&&target<.01)runner.speed=0;
    const step=(before+runner.speed)*.5*dt;
    const left=track.length-runner.distance;
    runner.distance+=Math.min(step,left);
    // Compare crossing instants even when both runners finish in one frame.
    return step>=left?race.time+dt*left/step:null;
  }
  function advance(dt){
    if(race.result||race.atLine)return;
    if(race.time<0){
      const wait=Math.min(dt,-race.time);
      dt-=wait;
      race.time+=wait;
      if(race.time< -1e-9)return;
      race.time=0;
    }
    while(dt>1e-9){
      const step=Math.min(dt,.01);
      // Sample at the middle of each interval so frame rate has little
      // influence on the time for a given tapping rhythm.
      const decay=Math.exp(-step);
      const finish=move(race,topSpeed*Math.min(1,energy*decay),step);
      energy*=decay*decay;
      if(pace.online){
        race.time+=step;
        race.first=cpu.finish===null&&race.distance>=cpu.distance;
        // Hold the exact finishing pose until the Worker confirms the time.
        if(finish!==null){race.atLine=true;break}
        dt-=step;
        continue;
      }
      if(cpu.finish===null){
        const drive=1-Math.exp(-Math.max(0,race.time+step*.5-pace.reaction)/pace.ramp);
        cpu.finish=move(cpu,pace.speed*drive,step);
      }else cpu.speed=0;
      race.time=finish??race.time+step;
      race.first=cpu.finish===null&&race.distance>=cpu.distance;
      // A slower player can still set a time. End an abandoned run once
      // the rival has finished and the player has stopped tapping.
      const idle=cpu.finish!==null&&race.time-Math.max(cpu.finish,race.lastTap)>=3;
      if(finish!==null||idle){
        race.passed=finish===null?0:1;
        race.first=finish!==null&&(cpu.finish===null||finish<=cpu.finish);
        race.result={time:finish,cpu:cpu.finish,won:race.first};
        break;
      }
      dt-=step;
    }
    if(!pace.online)cpu.pose=track.pose(cpu.distance,1);
  }
  return race;
}
