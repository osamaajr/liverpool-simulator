import assert from 'node:assert/strict';
import {sportsFront as front,loop,loopPath,door} from '../src/landmarks/sports-plan.js';
import {padelAxis as padel,padelCourts} from '../src/landmarks/padel-plan.js';
import {gymAxis as gym} from '../src/landmarks/calisthenics.js';
import {stops,more} from '../src/map.js';

export async function checkSports(page,openAtlas,checkLocation,checkWalk){
  for(const name of ['Table tennis','Table tennis · Sports Centre','Roxby · Table Tennis']){
    const [,x,z]=more.find(row=>row[0]===name);
    await openAtlas();
    await page.fill('#search',name);
    await page.keyboard.press('Enter');
    await checkLocation(x,z,.06);
    const result=await page.evaluate(()=>{
      const p=window.toolkit.player,scene=p.rig.parent;
      const hud=document.getElementById('table-tennis'),guide=document.getElementById('tt-guide');
      const call=()=>document.querySelector('#tt-call strong').textContent;
      function tap(code){
        for(const type of ['keydown','keyup'])dispatchEvent(new KeyboardEvent(type,{code}));
        p.update(1/60);
      }
      const start=p.pos.clone(),heading=p.state.camYaw,prompt=p.prompt;
      tap('KeyE');
      if(hud.hidden||p.state.activity!=='tableTennis'||!p.rig.getObjectByName('Table tennis bat'))
        throw Error('Cannot join table from map');
      tap('Space');
      tap('KeyH');
      for(let j=0;j<50;j++)p.update(1/30);
      if(guide.hidden||call()!=='Serving')throw Error('Table tennis guide did not freeze the serve');
      tap('Enter');
      for(let j=0;j<155&&call()!=='Hit now';j++)p.update(1/60);
      if(call()!=='Hit now')throw Error('Missing table tennis return');
      tap('KeyQ');
      const shot=call();
      tap('KeyE');
      if(!hud.hidden||p.state.activity||scene.getObjectByName('Table tennis match')||
        p.rig.getObjectByName('Table tennis bat')||p.pos.distanceTo(start)>.03||p.state.camYaw!==heading)
        throw Error('Table tennis exit failed');
      return [prompt,shot];
    });
    assert.deepEqual(result,['Play table tennis','Topspin']);
  }
  for(const name of ['Sports and Fitness Centre','Container gym','Oxford Street basketball','Basketball and table tennis','Padel courts']){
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
      if(frames===20){
        p.look(1.1,-.27);
        dispatchEvent(new KeyboardEvent('keydown',{code:'KeyW'}));
      }
      const {camYaw,camPitch}=st;
      p.update(1/60);
      if(st.camYaw!==camYaw||st.camPitch!==camPitch||st.firstPerson!==!!i ||
         (st.firstPerson&&p.rig.visible))throw Error('Shot changed the camera');
      if(st.activity && p.prompt)throw Error('Unexpected shot message '+p.prompt);
      frames++;
    }
    const ball=p.rig.parent.children.find(c=>c.name==='Basketball');
    if(!ball?.children[0].visible||p.prompt)throw Error('Control must return while the ball is in flight');
    const release=p.pos.clone();
    for(let j=0;j<5;j++)p.update(1/60);
    dispatchEvent(new KeyboardEvent('keyup',{code:'KeyW'}));
    const moved=Math.hypot(p.pos.x-release.x,p.pos.z-release.z);
    if(moved<.27||!ball.children[0].visible)throw Error('Could not walk away immediately after release');
    const end=p.pos.clone();
    for(let j=0;j<200&&ball.parent;j++)p.update(1/60);
    if(!st.ground||ball.parent||Math.hypot(p.pos.x-end.x,p.pos.z-end.z)>.001)throw Error('Shot interrupted landing');
    if(st.camYaw!==1.1||st.camPitch!==-.27||st.firstPerson!==!!i)throw Error('Landing changed the camera');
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
  for(const {mid} of padelCourts)for(const side of [-1,1]){
    const gate=mid+.64*side;
    await checkWalk('Padel gate '+gate,padel,[[gate,12.67],[gate,10.71],[mid+6*side,6.72],[gate,10.71],[gate,12.67]]);
  }
  const matches=await page.evaluate(points=>points.map(([x,z],i)=>{
    const p=window.toolkit.player,hud=document.getElementById('padel');
    const guide=document.getElementById('padel-guide'),call=document.getElementById('padel-call');
    const key=(code,type='keydown')=>dispatchEvent(new KeyboardEvent(type,{code}));
    function tap(code){key(code);key(code,'keyup');p.update(1/60)}
    p.go(x,z);
    p.look(.35,-.14);
    const prompt=p.prompt;
    tap('KeyE');
    if(hud.hidden||p.state.activity!=='padel')throw Error('No match at '+[x,z]);
    const court=document.getElementById('court-number').textContent;
    if(guide.hidden!==Boolean(i))throw Error('Expected the guide on the first visit only');
    if(!i){
      tap('KeyT');
      tap('Enter');
      if(!guide.hidden||call.firstElementChild.textContent!=='First serve')throw Error('Guide changed the serve');
    }
    if(i)tap('KeyT');
    const quick=document.getElementById('padel-score').classList.contains('quick');
    tap('Space');
    for(let j=0;j<55;j++)p.update(1/60);
    const start=p.pos.clone();
    tap('KeyH');
    const frozen=[];
    p.rig.parent.getObjectByName('Padel match').traverse(o=>frozen.push([o.position,o.position.clone()]));
    const before=call.textContent;
    key('KeyW');
    for(let j=0;j<180;j++)p.update(1/60);
    key('KeyW','keyup');
    if(guide.hidden||!p.pos.equals(start)||before!==call.textContent||frozen.some(([pos,at])=>!pos.equals(at)))
      throw Error('The match advanced while reading the padel guide');
    tap('KeyH');
    key('KeyW');
    for(let j=0;j<18;j++)p.update(1/60);
    key('KeyW','keyup');
    if(p.pos.distanceTo(start)<.5)throw Error('Cannot move after serving');
    if(i)tap('KeyH');
    tap('KeyE');
    if(!guide.hidden||!hud.hidden||p.state.activity||p.rig.parent.getObjectByName('Padel match')||
       p.rig.getObjectByName('Padel racket')||p.state.camYaw!==.35||p.state.camPitch!==-.14||
       Math.hypot(p.pos.x-x,p.pos.z-z)>.03)throw Error('Padel exit failed');
    return [prompt,court,quick];
  }),padelCourts.map(({mid})=>padel.xy(mid+.64,12.15)));
  assert.deepEqual(matches,[['Play padel','Padel  /  01',false],['Play padel','Padel  /  02',true]]);
  // Let the CPU play out a tie-break. Finishing and quitting should have
  // different destinations, including when we entered in first person.
  await page.evaluate(([x,z])=>{
    const p=toolkit.player,$=id=>document.getElementById(id);
    const tap=code=>{
      for(const type of ['keydown','keyup'])dispatchEvent(new KeyboardEvent(type,{code}));
    };
    p.go(x,z);
    if(!p.state.firstPerson)tap('KeyC');
    tap('KeyE');
    tap('KeyT');
    for(let j=0;j<5000&&p.state.activity==='padel';j++){
      if($('padel-call').children[1].textContent.includes('Space to serve'))tap('Space');
      p.update(.08);
    }
    const last=p.pos.clone(),root=()=>p.rig.parent.getObjectByName('Padel match');
    const [home,away]=$('padel-tally').textContent.split(' – ').map(Number);
    if(!Number.isFinite(away)||Math.max(home,away)<7||Math.abs(home-away)<2||
       $('padel-outcome').textContent!==(home>away?'WON!':'LOST')||
       $('padel-result').hidden||!$('padel').hidden||p.state.activity||p.state.firstPerson||
       !p.rig.visible||p.rig.getObjectByName('Padel racket'))throw Error('Incorrect padel finish');
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
      for(let i=0;i<5;i++)p.update(.08);
      const actor=root().children[0].getObjectByProperty('isMesh',true);
      if(!(actor.material.opacity>0&&actor.material.opacity<1&&p.padelNear<6.25&&p.padelNear>.09)||
         p.rig.getObjectByProperty('isMesh',true).material.opacity!==1)throw Error('Incorrect padel fade');
    }
    for(let i=0;i<20;i++)p.update(.08);
    if(p.pos.distanceTo(last)>.001||root()||p.padelNear!==.09||p.prompt!=='Rematch')
      throw Error('Padel must release the players and keep the last position');
    tap('KeyE');
    p.update(.02);
    if(!$('padel-result').hidden||p.state.activity!=='padel'||!$('padel-score').classList.contains('quick'))
      throw Error('Padel rematch lost its format');
    tap('KeyE');
  },padel.xy(padelCourts[0].mid+.64,12.15));
  const stations=await page.evaluate(points=>points.map(([x,z])=>{
    const p=window.toolkit.player;
    function tap(code){
      for(const type of ['keydown','keyup'])dispatchEvent(new KeyboardEvent(type,{code}));
    }
    function toggle(){
      tap('KeyE');
      p.update(1/60);
    }
    p.go(x,z);
    p.look(.36,-.12);
    const prompt=p.prompt;
    toggle();
    const activity=p.state.activity;
    for(let i=0;i<256;i++)p.update(1/60);
    if(activity==='workout'&&prompt!=='Box'&&prompt!=='Monkey bars'){
      if(p.effort?.reps!==0)throw Error(prompt+' counted without input');
      dispatchEvent(new KeyboardEvent('keydown',{code:'Space'}));
      for(let i=0;i<12;i++)dispatchEvent(new KeyboardEvent('keydown',{code:'Space',repeat:true}));
      if(p.effort.taps!==1)throw Error(prompt+' counted held Space');
      dispatchEvent(new KeyboardEvent('keyup',{code:'Space'}));
      const first=p.effort.goal;
      for(let i=1;i<first;i++){
        for(let j=0;j<10;j++)p.update(1/60);
        tap('Space');
      }
      for(let i=0;i<96;i++)p.update(1/60);
      if(p.effort.reps!==1||p.effort.goal<=first)throw Error(prompt+' did not advance to a harder rep');
    }
    if(activity==='workout'&&!p.rig.visible)throw Error(prompt+' obscured the avatar');
    const counted=/[1-9] (hit|rep|crossing)/.test(p.prompt);
    if(prompt==='Incline push-ups'){
      tap('Space');
      for(let i=0;i<180;i++)p.update(1/60);
      tap('Space');
      if(!p.effort.failed||p.effort.reps!==1)throw Error('A missed lift must end the set');
      tap('KeyR');
      if(p.effort.failed||p.effort.reps||p.effort.taps||p.effort.best!==1)
        throw Error('Retry should clear fatigue and keep the record');
    }
    toggle();
    const exited=!p.state.activity&&!p.effort&&Math.hypot(p.pos.x-x,p.pos.z-z)<.03&&
      p.state.camYaw===.36&&p.state.camPitch===-.12;
    return [prompt,activity,counted,exited];
  }),[front.xy(61.65,11.74),front.xy(31.55,5.98),front.xy(33.31,7.08),
    gym.xy(-1.22,17.01),gym.xy(1.22,17.87),
    gym.xy(0,-14),gym.xy(-1.17,-9.63),gym.xy(0,-10.98),gym.xy(1.17,-10.98),
    gym.xy(1.96,-7.74),gym.xy(1.96,-7.1),gym.xy(1.08,0),gym.xy(2.03,7.52),gym.xy(-2.03,7.52)]);
  assert.deepEqual(stations,[['Sit down','bench',false,true],
    ...['Bench press','Box','Chest press','Shoulder press','Sit-ups','Incline push-ups','Triceps dips',
      'Inverted rows','Parallel bar dips','Parallel bar dips','Ring pull-ups','Monkey bars','Monkey bars']
      .map(name=>[name,'workout',true,true])]);
}
