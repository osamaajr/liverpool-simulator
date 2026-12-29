import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,PerspectiveCamera,Vector3} from 'three';
import {createAvatar} from '../src/avatar.js';
import {tableTennisView} from '../src/table-tennis-view.js';
import {createTennis} from '../multiplayer/tennis.js';
import {tableNames} from '../src/online-tennis-rules.js';
import {onlineTennis,playerTable} from '../src/online-tennis.js';
import {pingPongTables} from '../src/table-tennis-plan.js';
import {tableTennisMatch} from '../src/table-tennis-match.js';

const p1='11110000',p2='22220000',p3='33330000',p4='44440000';
const join=table=>({op:'join',table});
const input={op:'input',x:0,depth:.95};
const serve={...input,hit:'drive'};

function room(){
  const out=[],wins=[];
  const game=createTennis({send:(id,data)=>out.push({id,data}),record:(...args)=>wins.push(args)});
  const last=id=>out.findLast(m=>m.id===id)?.data;
  return {...game,out,wins,last};
}

test('only players at the same physical table are paired, with one game per table',()=>{
  assert.equal(tableNames.length,pingPongTables.length);
  const t=room();
  t.message(p1,join(0),0);
  t.message(p2,join(1),1);
  t.message(p1,join(1),2);
  assert.equal(t.last(p1).op,'waiting');
  assert.equal(t.last(p2).op,'waiting');
  t.message(p3,join(0),3);
  const starts=t.out.filter(m=>m.data.op==='start');
  assert.deepEqual(starts,[
    {id:p1,data:{op:'start',side:0,opponent:p3}},
    {id:p3,data:{op:'start',side:1,opponent:p1}}
  ]);
  t.message(p4,join(0),4);
  assert.equal(t.last(p4).op,'end');
  assert.equal(t.busy(p4),false);
  t.message(p4,join(1),5);
  t.message(p1,serve,10);
  assert.equal(t.last(p3).phase,'toss');
  assert.equal(t.last(p2).phase,'ready');
  t.leave(p3);
  assert.equal(t.last(p1).op,'end');
  assert.equal(t.busy(p1),false);
  assert.equal(t.busy(p4),true);
  assert.deepEqual(t.wins,[]);
});

test('expired waits, dropped peers and abandoned serves release a seat without awarding wins',()=>{
  const t=room();
  t.message(p1,join(2),0);
  t.message(p2,join(2),9000);
  assert.equal(t.last(p1).op,'end');
  assert.equal(t.last(p2).op,'waiting');
  t.message(p3,join(2),9001);
  for(let i=1;i<=11;i++){
    for(const id of [p2,p3])t.message(id,input,9001+i*2000);
  }
  assert.equal(t.last(p2).op,'end');
  assert.equal(t.busy(p3),false);
  t.message(p1,join(1),32000);
  t.message(p2,join(1),32000);
  t.message(p2,input,39500);
  t.message(p2,input,41000);
  assert.equal(t.last(p2).op,'end');
  assert.equal(t.busy(p1),false);
  t.message(p3,{op:'wait'},41001);
  assert.equal(t.last(p3).op,'end');
  assert.deepEqual(t.wins,[]);
});

test('a forged win, invalid aim, out-of-turn serve and impossible strokes are ignored',()=>{
  const t=room();
  for(const table of [null,'0',-1,.5,3,Infinity]){
    t.message(p1,join(table),0);
    assert.equal(t.busy(p1),false);
  }
  t.message(p1,join(0),0);
  t.message(p2,join(0),0);
  for(const fake of [null,{op:'win',score:[11,0]},{...serve,hit:'serve'},
    {...serve,x:Infinity},{...serve,x:.7},{...serve,depth:0},{...serve,depth:'1'}]){
    t.message(p1,fake,80);
  }
  t.message(p2,serve,1500);
  assert.equal(t.last(p1).phase,'ready');
  t.message(p1,{...serve,score:[11,0],winner:0},1600);
  assert.equal(t.last(p1).phase,'toss');
  assert.deepEqual(t.last(p1).score,[0,0]);
  assert.deepEqual(t.wins,[]);
});

test('both humans must serve and return, with aim mirrored into the same world',()=>{
  const m=tableTennisMatch(()=>.5,()=>{},{versus:true});
  m.hit();
  m.setAim(1,.5,1.1);
  for(let i=0;i<180&&!m.state.canHit;i++)m.update(1/120);
  assert.equal(m.state.receiver,1);
  m.hit('drive',0);
  assert.equal(m.state.queued,null);
  m.hit('slice',1);
  for(let i=0;i<180&&m.state.shots===1;i++)m.update(1/120);
  assert.equal(m.state.kind,'slice');
  assert.ok(Math.abs(m.state.bounce.x+.5)<.001);
  for(const table of pingPongTables){
    const far=playerTable(table,1);
    assert.deepEqual(far.xy(.5,-1.1),table.xy(-.5,1.1));
    assert.equal(far.yaw,table.yaw+Math.PI);
  }
  for(let i=0;i<360;i++)m.update(1/120);
  assert.deepEqual(m.state.score,[0,1]);
  m.hit();
  for(let i=0;i<720;i++)m.update(1/120);
  assert.deepEqual(m.state.score,[1,1]);
  assert.equal(m.state.server,1);
  assert.equal(m.state.phase,'ready');
});

test('two live clients finish a match with network delay, agree on the winner and record once',()=>{
  let now=0;
  const clients=new Map(),inputs=[],frames=[],wins=[],cues=[],times=[];
  // 50 ms each way, with desktop and touch render loops drawing at 60 Hz.
  const server=createTennis({
    send(id,data){
      assert.ok(JSON.stringify(data).length<1024);
      frames.push({at:now+50,id,data});
    },
    record:(...args)=>wins.push(args)
  });
  server.message(p1,join(0),now);
  server.message(p2,join(0),now);
  for(let i=0;i<3600;i++){
    now=i*1000/60;
    while(inputs[0]?.at<=now){
      const {id,data}=inputs.shift();
      server.message(id,data,now);
    }
    while(frames[0]?.at<=now){
      const {id,data}=frames.shift();
      if(data.op==='start'){
        clients.set(id,onlineTennis(data,cmd=>{
          if(id===p1)times.push(now);
          inputs.push({at:now+50,id,data:cmd});
        },cue=>cues.push(cue)));
      }else if(data.op==='frame')clients.get(id).receive(data);
    }
    for(const [id,c] of clients){
      const s=c.state;
      if(s.phase==='ready'||(s.canHit&&id===p2))c.hit();
      c.update(1/60,null,now);
    }
    if(clients.get(p2)?.state.phase==='over')break;
  }
  const home=clients.get(p1).state,away=clients.get(p2).state;
  assert.equal(home.phase,'over');
  assert.equal(home.winner,1);
  assert.equal(away.winner,0);
  assert.deepEqual(home.score,[0,11]);
  assert.deepEqual(away.score,[11,0]);
  assert.ok(times.every((t,i)=>!i||t-times[i-1]>=1000/15-1e-6));
  assert.ok(cues.includes('bat')&&cues.includes('table'));
  assert.equal(server.busy(p1),false);
  server.message(p2,serve,now+100);
  assert.deepEqual(wins,[['tennis',p2,1]]);
});

test('mirrored cameras see the same avatars and ball in world space on a sloping table',()=>{
  const t=room(),table=pingPongTables[2];
  t.message(p1,join(2),0);
  t.message(p2,join(2),0);
  const styles=[{height:92},{height:108}];
  const ends=[p1,p2].map((id,side)=>{
    const pose=t.out.find(m=>m.id===id&&m.data.op==='start').data;
    const match=onlineTennis(pose,()=>{},()=>{});
    const camera=new PerspectiveCamera(65,1.6),avatar=createAvatar(styles[side]),scene=new Group();
    scene.add(avatar.rig);
    const pos=new Vector3(),st={yaw:.5,camYaw:.7};
    const local=playerTable(table,side);
    const view=tableTennisView(local,avatar,camera,pos,st,{shift:(x,z)=>x*.01+z*.02},match,styles[1-side]);
    const rival=scene.getObjectByName('Table tennis match').children[0];
    assert.equal(rival.scale.y,styles[1-side].height/100);
    function draw(){
      match.receive(t.last(id));
      match.update(.07);
      view.update(.07);
      return local.xy(match.ball.x,match.ball.z);
    }
    return {view,pos,st,scene,rival,avatar,camera,draw};
  });
  const [a,b]=ends;
  t.message(p1,{...serve,x:.51},10);
  for(let n=1;n<=14;n++){
    t.message(p1,{...input,x:.51},10+n*70);
    const [x,z]=a.draw(),[u,v]=b.draw();
    assert.ok(Math.hypot(x-u,z-v)<1e-6);
    assert.ok(a.pos.distanceTo(b.rival.position)<1e-6);
    assert.ok(b.pos.distanceTo(a.rival.position)<1e-6);
    assert.ok(a.pos.distanceTo(b.pos)>3.8);
    assert.ok(a.camera.position.distanceTo(b.camera.position)>8);
  }
  for(const {view,st,scene,avatar,camera} of ends){
    view.dispose();
    assert.deepEqual(st,{yaw:.5,camYaw:.7});
    assert.equal(camera.fov,65);
    assert.equal(scene.getObjectByName('Table tennis match'),undefined);
    assert.equal(avatar.rig.getObjectByName('Table tennis bat'),undefined);
    avatar.dispose();
  }
});
