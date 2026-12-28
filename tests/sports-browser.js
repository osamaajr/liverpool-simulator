import assert from 'node:assert/strict';
import {sportsFront as front,loop,loopPath,door} from '../src/landmarks/sports-plan.js';
import {line} from '../src/landmarks/exterior.js';
import {stops,more} from '../src/map.js';

export async function checkSports(page,openAtlas,checkLocation,checkWalk){
  for(const name of ['Sports and Fitness Centre','Container gym','Oxford Street basketball','Basketball and table tennis']){
    const [,x,z]=[...stops,...more].find(s=>s[0]===name);
    await openAtlas();
    await page.fill('#search',name);
    await page.keyboard.press('Enter');
    await checkLocation(x,z,.05);
  }
  const shots=await page.evaluate(points=>points.map(([x,z],i)=>{
    const p=window.toolkit.player,st=p.state;
    const first=st.firstPerson;
    p.go(x,z);
    st.firstPerson=!!i;
    p.look(-.77,.12);
    const ready=p.prompt;
    for(const type of ['keydown','keyup'])dispatchEvent(new KeyboardEvent(type,{code:'KeyE'}));
    let frames=0;
    while(st.activity==='basketball' && frames<400){
      if(frames===20)p.look(1.1,-.27);
      const {camYaw,camPitch}=st;
      p.update(1/60);
      if(st.camYaw!==camYaw||st.camPitch!==camPitch||st.firstPerson!==!!i ||
         (st.firstPerson&&p.rig.visible))throw Error('Shot changed the camera');
      if(st.activity && p.prompt)throw Error('Unexpected shot message '+p.prompt);
      frames++;
    }
    st.firstPerson=first;
    return [ready,frames>20&&!st.activity,p.prompt];
  }),[front.xy(56.46,8.6),front.xy(23.6,9.46)]);
  assert.deepEqual(shots,Array(2).fill(['Shoot ball',true,'Shoot ball']));
  const routes=[
    ['University Place',[[88,15.64],[1.1,15.64]]],
    ['Sports Centre vestibule',[[74.51,15.7],[74.51,8.94],[door,7.78],[door,2.973]]],
    ['North key to the lobby',[[56.46,10.73],[56.46,3.26],[57.41,5.86],[63.4,6.74],[door,6.74]]],
    ['South court',[[23.6,15.74],[23.6,9.46],[18.42,9.46]]],
    ['Container gym to the table',[[30.55,14.63],[30.55,7.34],[38.12,7.34],[39.13,5.49],[40.44,5.49]]],
    ['Through the north bike stands',[[74.65,6.43],[81.17,6.43],[81.17,4.86],[78.99,4.79]]]
  ];
  for(const [name,path] of routes){
    await checkWalk(name,front,path);
    await checkWalk(name+' return',front,[...path].reverse());
  }
  for(const side of [-1,1]){
    const lane=loopPath(loop.r+side*loop.lane/2,15);
    lane.push(lane[0]);
    await checkWalk('Sports Centre running loop '+side,front,side===1?lane:lane.reverse());
  }
  const padel=line([104.3,202.1],[145.1,205.4]);
  for(const mid of [10.23,30.77])for(const side of [-1,1]){
    const gate=mid+.64*side;
    await checkWalk('Padel gate '+gate,padel,[[gate,12.67],[gate,10.71],[mid+6*side,6.72],[gate,10.71],[gate,12.67]]);
  }
  const gym=line([97.6,206.62],[107.6,207.43]);
  const stations=await page.evaluate(points=>points.map(([x,z])=>{
    const p=window.toolkit.player;
    function toggle(){
      for(const type of ['keydown','keyup'])dispatchEvent(new KeyboardEvent(type,{code:'KeyE'}));
      p.update(1/60);
    }
    p.go(x,z);
    const prompt=p.prompt;
    toggle();
    const activity=p.state.activity;
    for(let i=0;i<210;i++)p.update(1/60);
    const counted=/[1-9] (hit|rep)/.test(p.prompt);
    toggle();
    const exited=!p.state.activity&&Math.hypot(p.pos.x-x,p.pos.z-z)<.03;
    return [prompt,activity,counted,exited];
  }),[front.xy(61.65,11.74),front.xy(31.55,5.98),front.xy(33.31,7.08),
    gym.xy(-1.22,17.01),gym.xy(1.22,17.87)]);
  assert.deepEqual(stations,[['Sit down','bench',false,true],
    ...['Bench press','Box','Chest press','Shoulder press'].map(name=>[name,'workout',true,true])]);
}
