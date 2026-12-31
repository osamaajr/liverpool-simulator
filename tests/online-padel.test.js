import assert from 'node:assert/strict';
import {test} from 'node:test';
import {Group,PerspectiveCamera,Vector3} from 'three';
import {createPadel} from '../multiplayer/padel.js';
import {createAvatar} from '../src/avatar.js';
import {rng} from '../src/geom.js';
import {padelCourts} from '../src/landmarks/padel-plan.js';
import {padelMatch} from '../src/padel-match.js';
import {padelView} from '../src/padel-view.js';
import {onlinePadel} from '../src/online-padel.js';
import {validControls,inputInterval} from '../src/online-padel-rules.js';
import {serveLimit,stale} from '../src/online-tennis-rules.js';

const join=(court=1,ticket=1)=>({op:'join',court,ticket});
const idle={op:'input',x:0,z:-6,keys:0,ticket:1};
const silent=()=>{};

test('two humans control opposite lanes and can return serves and slices in doubles',()=>{
  const match=padelMatch(()=>.5,silent,{versus:true});
  function until(shots){
    for(let i=0;i<180&&match.state.shots<shots;i++)match.update(1/60);
    assert.equal(match.state.shots,shots);
  }
  match.press('Space',2);
  match.press('KeyT');
  assert.equal(match.state.phase,'ready');
  assert.equal(match.state.score.quick,true);
  match.press('Space');
  match.release('Space');
  until(1);
  assert.equal(match.state.receiver,2);
  match.press('KeyX',2);
  match.press('Space',0);
  match.cancel(0);
  until(2);
  assert.equal(match.ball.kind,'slice');
  match.press('KeyQ',0);
  until(3);
  assert.equal(match.ball.kind,'lob');
  const right=new Set(['KeyD']);
  match.update(.2,right,right);
  assert.ok(match.players[0].vx>0);
  assert.ok(match.players[2].vx<0);
});

test('separate courts guard seats, tickets, malformed actions, departures and idle serves',()=>{
  const replies=[];
  const game=createPadel({send:(id,data)=>replies.push({id,...data}),record:assert.fail});
  const last=id=>replies.findLast(p=>p.id===id);
  game.message('a',join(),0);
  game.message('b',join(2),0);
  game.message('c',join(3),0);
  assert.equal(last('c').reason,'Unknown court');
  game.message('c',join(),0);
  assert.equal(last('c').phase,'ready');
  assert.equal(last('b').op,'waiting');
  game.message('d',join(),0);
  assert.equal(last('d').reason,'Court in use');
  game.message('a',{op:'leave',ticket:2},1);
  assert.equal(game.busy('a'),true);
  for(const bad of [{x:Infinity},{z:0},{hit:'toString'},{keys:32},{release:'KeyT'},{cancel:1}]){
    const data={...idle,hit:'Space',...bad};
    assert.equal(validControls(data),false);
    game.message('a',data,10);
  }
  game.message('c',{...idle,hit:'Space',winner:-1},13);
  assert.equal(last('a').phase,'ready');
  for(let i=1000;i<=serveLimit;i+=1000){
    for(const id of ['a','c'])game.message(id,idle,i);
    game.message('b',{op:'wait',ticket:1},i);
  }
  game.message('a',idle,serveLimit+1);
  assert.equal(last('c').reason,'Serve timed out');
  assert.equal(game.busy('c'),false);
  game.message('c',join(2,2),serveLimit+1);
  assert.equal(last('b').phase,'ready');
  game.leave('b');
  assert.equal(last('c').reason,'Opponent left');
  assert.equal(game.busy('c'),false);
  game.message('b',join(1,2),serveLimit+3);
  game.message('a',join(1,2),serveLimit+stale+4);
  assert.equal(last('b').reason,'Connection timed out');
  assert.equal(last('a').op,'waiting');
});

test('each camera sees the same avatars in the world, from opposite ends',()=>{
  const frames={};
  const game=createPadel({send:(id,data)=>{if(data.op==='frame')frames[id]=data},record:assert.fail});
  game.message('a',join(),0);
  game.message('b',join(),0);
  const rendered=['a','b'].map((id,side)=>{
    const match=onlinePadel({side},silent,silent);
    match.receive(frames[id]);
    match.update(1/60,null,0);
    const scene=new Group(),pos=new Vector3(),camera=new PerspectiveCamera(),avatar=createAvatar({});
    scene.add(avatar.rig);
    const buildings={padelEnds:[{},{},{}],shift:(x,z)=>x*.003+z*.007};
    const view=padelView(padelCourts[0],avatar,camera,pos,{},buildings,match,{},side);
    view.update(1/60,match.state);
    const [partner,rival,other]=scene.getObjectByName('Padel match').children;
    return {view,pos,camera,avatar,partner,rival,other};
  });
  const [a,b]=rendered;
  assert.ok(a.pos.distanceTo(b.rival.position)<1e-5);
  assert.ok(b.pos.distanceTo(a.rival.position)<1e-5);
  assert.ok(b.partner.position.distanceTo(a.other.position)<1e-5);
  assert.ok(a.partner.position.distanceTo(b.other.position)<1e-5);
  assert.ok(a.camera.position.distanceTo(b.camera.position)>25);
  for(const {view,avatar} of rendered){view.dispose();avatar.dispose()}
});

test('a full tie-break with 100ms round-trip delay awards one win, mirrors scores and bounds traffic',()=>{
  const clients=new Map(),frames=[],inputs=[],wins=[],cues=[],last=new Map();
  let now=0;
  const game=createPadel({random:rng(42),
    send(id,data){
      assert.ok(JSON.stringify(data).length<700);
      frames.push({id,data,at:now+50});
    },
    record:(...args)=>wins.push(args)});
  for(const id of ['a','b'])game.message(id,join(),now);
  for(let i=0;i<12000;i++){
    now=i*1000/60;
    while(inputs[0]?.at<=now){
      const {id,data}=inputs.shift();
      game.message(id,data,now);
    }
    while(frames[0]?.at<=now){
      const {id,data}=frames.shift();
      if(data.op==='start'){
        const send=cmd=>{
          assert.ok(!last.has(id)||now-last.get(id)>=inputInterval);
          last.set(id,now);
          const input={...cmd,ticket:1};
          assert.ok(validControls(input));
          inputs.push({id,data:input,at:now+50});
        };
        clients.set(id,onlinePadel(data,send,cue=>cues.push(cue)));
      }
      if(data.op==='frame')clients.get(id).receive(data);
      // The activity discards in-flight input replies once it receives match point.
      if(data.op==='end')assert.equal(clients.get(id).state.phase,'over',data.reason);
    }
    for(const [id,m] of clients){
      const s=m.state;
      if(s.phase==='ready'&&s.server===0&&!s.choice){
        if(id==='a')m.aim(8*m.players[0].lane,0);
        m.press('Mouse0');m.release('Mouse0');
      }
      if(id==='b'&&s.phase==='live'&&m.ball.side<0&&!s.choice)m.press('KeyX');
      m.update(1/60,null,now);
    }
    if(clients.get('a')?.state.phase==='over')break;
  }
  const home=clients.get('a').state,away=clients.get('b').state;
  assert.equal(home.phase,'over');
  assert.deepEqual(home.score.points,[...away.score.points].reverse());
  assert.equal(home.score.winner,-away.score.winner);
  assert.deepEqual(wins,[['padel',home.score.winner===1?'a':'b',1]]);
  assert.ok(cues.includes('strike'));
  assert.equal(game.busy('a'),false);
  assert.equal(game.busy('b'),false);
});
