import test from 'node:test';
import assert from 'node:assert/strict';
import {campusSession,onlineEndpoint} from '../src/online-session.js';
import {looks} from '../src/appearance.js';
import {encodeLook} from '../src/online-look.js';

const id='01234567', peer='ab123456', pose=[1,2,3,0];
const origin='https://liverpool-simulator.vercel.app';
const endpoint='wss://liverpool-campus-live.example.workers.dev/campus';

function fixture(t,games){
  const calls=[],sockets=[],roster=new Map(),styles=new Map();
  const menus={screen:'title',play(){this.screen='game'}};
  const player={pos:{x:1,y:2,z:3},state:{yaw:0}};
  const avatar={style:looks[0].style};
  const ui=new Proxy({},{get:(_,name)=>(...args)=>calls.push([name,...args])});
  const peers={
    add(key,label){roster.set(key,label)},
    update(key,value,offset=0){roster.set(key,value?.slice(offset))},
    setLook(key,style){styles.set(key,style)},
    remove(key){roster.delete(key);styles.delete(key)},
    clear(){roster.clear();styles.clear()},
    tick(){}
  };
  const session=campusSession({endpoint,menus,player,peers,ui,avatar,games,connect(url){
    assert.equal(url.split('?')[0],endpoint);
    const socket={
      url,readyState:1,bufferedAmount:0,sent:[],
      close(){this.readyState=3},
      send(raw){this.sent.push(JSON.parse(raw))},
      receive(data){this.onmessage({data:JSON.stringify(data)})}
    };
    sockets.push(socket);
    return socket;
  }});
  t.after(session.leave);
  return {session,menus,roster,styles,calls,sockets,avatar,player,peers};
}

test('Long curls keep their local style when joining rooms with older look validation',t=>{
  for(const [hairCount,hair] of [[undefined,'Waves'],[25,'Long curls']]){
    const {session,sockets,avatar}=fixture(t);
    avatar.style={...avatar.style,hair:'Long curls'};
    session.join();
    sockets[0].receive({type:'welcome',id,peers:[],hairCount});
    assert.deepEqual(sockets[0].sent.find(m=>m.type==='look').look,encodeLook({...avatar.style,hair}));
    assert.equal(avatar.style.hair,'Long curls');
  }
});

test('the standalone file and previews never use the production campus',()=>{
  const config={origin,endpoint};
  assert.equal(onlineEndpoint(origin,config),endpoint);
  assert.equal(onlineEndpoint('http://127.0.0.1:8791'),'ws://127.0.0.1:8791/campus');
  for(const page of ['null','file://','http://localhost','https://preview.vercel.app',origin+'.example']){
    assert.equal(onlineEndpoint(page,config),undefined);
  }
  for(const url of [undefined,endpoint.replace('wss:','ws:'),endpoint+'?test',endpoint+'.example']){
    assert.equal(onlineEndpoint(origin,{origin,endpoint:url}),undefined);
  }
  assert.equal(onlineEndpoint(origin),undefined);
});

test('duplicate joins, cancellation and opening a guide during handshake do not enter online play',t=>{
  const {session,menus,sockets}=fixture(t);
  session.sync();
  assert.equal(sockets.length,0);
  session.join();
  session.join();
  assert.equal(sockets.length,1);
  assert.equal(menus.screen,'title');
  session.leave();
  assert.equal(sockets[0].readyState,3);
  assert.equal(sockets[0].onmessage,null);
  session.join();
  menus.guideOpen=true;
  sockets[1].receive({type:'welcome',id,peers:[]});
  assert.equal(menus.screen,'title');
  assert.equal(sockets[1].readyState,3);
  menus.guideOpen=false;
  session.join();
  menus.play();
  session.sync();
  assert.equal(sockets[2].readyState,3);
});

test('invalid and full rosters leave the title usable for retry or offline play',t=>{
  const {session,sockets,menus,calls}=fixture(t);
  for(const peers of [[{id}], [{id:peer,pose:[1,2,3]}], [{id:peer},{id:peer}], Array(20).fill({id:peer})]){
    session.join();
    sockets.at(-1).receive({type:'welcome',id,peers});
    assert.equal(sockets.at(-1).readyState,3);
    assert.equal(menus.screen,'title');
  }
  session.join();
  sockets.at(-1).onclose({code:4001});
  assert.match(calls.at(-1)[1],/full/);
  assert.equal(menus.screen,'title');
});

test('apply roster, changes and chat only to known guests and keep playing on a lost socket',t=>{
  const {session,sockets,calls,roster,styles,menus}=fixture(t);
  session.join();
  const ws=sockets[0];
  ws.receive({type:'welcome',id,peers:[{id:peer,look:encodeLook(looks[1].style),pose}]});
  assert.equal(menus.screen,'game');
  assert.deepEqual(roster.get(peer),pose);
  assert.deepEqual(styles.get(peer),looks[1].style);
  assert.deepEqual(calls.at(-1),['count',2]);
  session.update(.016);
  session.update(.016);
  assert.deepEqual(ws.sent,[{type:'look',look:encodeLook(looks[0].style)},pose]);
  ws.receive({type:'look',id:peer,look:encodeLook(looks[2].style)});
  assert.deepEqual(styles.get(peer),looks[2].style);
  ws.receive([peer,2,2,2,1]);
  assert.deepEqual(roster.get(peer),[2,2,2,1]);
  ws.receive({type:'chat',id:peer,text:'hi'});
  assert.deepEqual(calls.at(-1),['message',peer,'hi','Guest AB12']);
  ws.receive({type:'leave',id:peer});
  ws.receive([peer,...pose]);
  ws.receive({type:'chat',id:peer,text:'late'});
  assert.equal(roster.size,0);
  assert.deepEqual(calls.at(-1),['count',1]);
  ws.receive({type:'join',id:peer});
  assert.equal(roster.size,1);
  ws.onerror();
  assert.equal(menus.screen,'game');
  assert.equal(roster.size,0);
  assert.match(calls.at(-1)[1],/offline/);
  session.send('disconnected');
  assert.equal(ws.sent.length,2);
});

test('named login retries, roster, chat and exactly one notice per actual arrival or departure',t=>{
  const {session,sockets,calls,roster,menus}=fixture(t);
  session.join('bad<>name');
  assert.equal(calls.at(-1)[0],'nameError');
  assert.equal(sockets.length,0);
  session.join('Alex');
  sockets[0].onclose({code:4005});
  assert.match(calls.at(-1)[1],/in use/);
  assert.equal(menus.screen,'title');
  session.join(' Zoë   7 ');
  const ws=sockets[1];
  assert.equal(ws.url,endpoint+'?name=Zo%C3%AB+7');
  ws.receive({type:'welcome',id,name:'Zoë 7',peers:[{id:peer,name:'Mina'}]});
  assert.deepEqual(calls.at(-2),['connected',id,'Zoë 7']);
  assert.equal(roster.get(peer),'Mina');
  ws.receive({type:'chat',id:peer,name:'Impostor',text:'hi'});
  assert.deepEqual(calls.at(-1),['message',peer,'hi','Mina']);
  for(let i=0;i<2;i++)ws.receive({type:'leave',id:peer});
  for(let i=0;i<2;i++)ws.receive({type:'join',id:peer,name:'Osama'});
  ws.receive({type:'join',id});
  ws.receive({type:'leave',id:peer});
  assert.deepEqual(calls.filter(([type])=>type==='presence'),[
    ['presence','Mina',false],['presence','Osama',true],['presence','Osama',false]
  ]);
});

test('only a successful online welcome sends the history flag in the private sync',t=>{
  const {session,sockets}=fixture(t,{connect(){},disconnect(){}});
  session.join('Sky');
  const ws=sockets[0];
  assert.equal(ws.sent.length,0);
  assert.equal(new URL(ws.url).search,'?name=Sky');
  ws.receive({type:'welcome',version:2,id,peers:[],time:5000});
  const saved=ws.sent.filter(m=>m.history);
  assert.equal(saved.length,1);
  assert.equal(saved[0].type,'sync');
  assert.equal(saved[0].history,1);
  assert.match(saved[0].key,/^[a-f0-9]{32}$/);
});

test('activity snapshots send on change, clear on exit and require a compatible room',t=>{
  let now=300,frame=[1,0];
  t.mock.method(performance,'now',()=>now);
  const games={connect(){},disconnect(){}};
  const {session,player,peers,sockets}=fixture(t,games);
  const received=[];
  peers.setFrame=(id,data)=>received.push([id,data]);
  player.spectatorFrame=()=>frame;
  session.join();
  const ws=sockets[0];
  ws.receive({type:'welcome',version:2,id,peers:[{id:peer}],time:900,spectate:1,padel:1});
  assert.equal(games.padelEnabled,true);
  assert.equal(ws.sent.find(m=>m.type==='sync').spectate,1);
  const tick=()=>{now+=100;session.update(.1)};
  tick();tick();
  frame=[1,3];tick();
  ws.receive({type:'retry-frame'});tick();
  ws.receive({type:'retry-frame'});
  frame=null;tick();tick();
  assert.deepEqual(ws.sent.filter(m=>m.type==='frame').map(m=>m.frame),[[1,0],[1,3],[1,3],null]);
  for(const [id,frame] of [['f00d1234',[1,0]],[peer,[1,-7]],[peer,[1,0]],[peer,null]]){
    ws.receive({type:'frame',id,frame});
  }
  assert.deepEqual(received,[[peer,[1,0]],[peer,null]]);
  games.setStyle=()=>{};
  ws.receive({type:'leave',id:peer});
  let samples=0;
  player.spectatorFrame=()=>{samples++;return [1,2]};
  tick();tick();
  assert.equal(samples,0);
  ws.receive({type:'join',id:peer});
  tick();
  assert.equal(samples,1);
  assert.deepEqual(ws.sent.at(-1),{type:'frame',frame:[1,2]});
  session.leave();
  assert.equal(games.padelEnabled,false);
  const old=fixture(t,games);
  old.session.join();
  old.player.spectatorFrame=()=>[1,0];
  old.sockets[0].receive({type:'welcome',id,version:2,peers:[],time:0});
  old.session.update(.1);
  assert.equal(old.sockets[0].sent.some(m=>m.type==='frame'),false);
  assert.equal(games.padelEnabled,false);
});
