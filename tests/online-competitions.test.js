import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {createLeaderboards,profileId} from '../multiplayer/leaderboards.js';
import {competitions} from '../multiplayer/competitions.js';
import {receive,newGuest} from '../multiplayer/server-protocol.js';
import {createOnlineGames} from '../src/online-games.js';
import {boards,formatScore} from '../src/online-boards.js';
import {straights} from '../src/sprint-match.js';

function database(t){
  const db=new DatabaseSync(':memory:');
  t.after(()=>db.close());
  return {exec(query,...args){
    const rows=db.prepare(query).all(...args);
    return {toArray:()=>rows};
  }};
}

test('records survive a restart, keep only personal bests, accumulate wins and never return a profile',async t=>{
  const storage=database(t),first=createLeaderboards(storage);
  const key=await profileId('0123456789abcdef'.repeat(2));
  const board='race:grove';
  first.record(board,key,'11112222',65432);
  first.record(board,key,'22223333',69432);
  first.record('tennis',key,'11112222',1);
  first.record('tennis',key,'22223333',1);
  first.record('tennis',key,'11112222',99999);
  first.record('unknown',key,'11112222',1);
  const next=createLeaderboards(storage);
  assert.equal(next.read('unknown',key),undefined);
  assert.equal(next.read(board,key).personal,65432);
  assert.equal(next.read(board,key).leaders[0].guest,'11112222');
  assert.equal(next.read('tennis',key).personal,2);
  assert.equal(next.read('tennis',key).leaders[0].guest,'22223333');
  assert.equal(next.read('tennis','outsider').leaders[0].mine,0);
  assert.ok(!JSON.stringify(next.read('tennis',key)).includes(key));
  assert.equal(formatScore('tennis',2),'2 wins');
  assert.equal(formatScore(board,65432),'1:05.43');
  assert.equal(boards.size,8);
  assert.equal(boards.get('padel'),'Padel doubles');
  first.record('padel',key,'22223333',1);
  first.record('padel',key,'22223333',999);
  assert.equal(formatScore('padel',next.read('padel',key).personal),'1 win');
  for(let i=0;i<14;i++)next.record(board,'player'+i,('0000000'+i).slice(-8),64000-i);
  const result=next.read(board,key);
  assert.equal(result.leaders.length,10);
  assert.equal(result.leaders[0].score,63987);
  assert.equal(result.personal,65432);
  assert.equal(next.read('race:tour',key).leaders.length,0);
});

test('a single campus routes matches privately, rejects simultaneous seats and ignores claimed results',t=>{
  const sent=[],sql=database(t);
  const [a,b]=['aaaa1111','bbbb2222'];
  const games=competitions({sql,profile:id=>id+'profile',send:(id,game,data)=>sent.push({id,game,data})});
  const track=straights[0],board='race:'+track.id;
  const join={op:'join',ticket:1,track:track.id};
  games.message(a,'race',join,1000);
  games.message(a,'tennis',{op:'join',table:0},1100);
  assert.equal(sent.at(-1).data.op,'end');
  games.message(b,'race',join,1200);
  assert.equal(sent.at(-1).data.op,'start');
  const start=sent.at(-1).data.start;
  games.message(b,'boards',{board,op:'record',score:1},1300);
  assert.equal(sent.at(-1).data.leaders.length,0);
  for(let step=0;step<=100;step++){
    for(const [id,side] of [[a,-1],[b,1]]){
      const {x,z}=track.pose(step,side);
      games.move(id,[x,0,z,0],start+100*step+(id===a?0:10));
    }
  }
  games.message(a,'boards',{board},start+10100);
  assert.equal(sent.at(-1).id,a);
  assert.deepEqual(sent.at(-1).data.leaders.map(r=>[r.guest,r.score,r.mine]),[[a,10000,1],[b,10010,0]]);
  games.message(b,'tennis',{op:'join',table:0},start+10200);
  games.message(a,'tennis',{op:'join',table:0},start+10300);
  games.leave(b,start+10400);
  assert.equal(sent.at(-1).id,a);
  assert.equal(sent.at(-1).data.op,'end');
  games.message(a,'boards',{board:'tennis'},start+10500);
  assert.deepEqual(sent.at(-1).data.leaders,[]);
});

test('vehicle changes, profile bootstrap and match routing keep client identities out of public packets',()=>{
  const state=newGuest([],5000);
  const input=msg=>receive(state,JSON.stringify(msg),6000);
  const ride=['race',0,0];
  assert.deepEqual(input({type:'ride',ride,id:'spoof'}),{broadcast:{type:'ride',id:state.id,ride}});
  assert.deepEqual(input({type:'ride',ride}),{});
  assert.deepEqual(input({type:'ride',ride:null}),{reply:{type:'retry-ride'}});
  assert.ok(input({type:'ride',ride:['untrusted',1,0]}).close);
  assert.equal(receive(state,'{"type":"ride","ride":null}',6400).broadcast.ride,null);
  const key='abcdef09'.repeat(4);
  assert.equal(input({type:'sync',key,stamp:100}).sync.key,key);
  assert.ok(!JSON.stringify(state).includes(key));
  assert.ok(input({type:'sync',key,stamp:100}).close);
  const data={op:'join',table:0};
  assert.deepEqual(input({type:'play',game:'tennis',data,id:'spoof'}),{game:'tennis',data});
  const join=input({type:'play',game:'race',stamp:300,data:{op:'join',track:'grove',ticket:1}});
  assert.deepEqual(join.reply,{type:'sync',stamp:300,time:6000});
  assert.ok(input({type:'play',game:'record',data}).close);
  const query={type:'play',game:'boards',data:{board:'tennis'}};
  assert.equal(input(query).game,'boards');
  assert.equal(input(query).reply.data.retry,true);
});

test('the competition bridge isolates subscriptions and clears every player reference at disconnect',()=>{
  const games=createOnlineGames(),sent=[],received=[],hidden=[];
  assert.equal(games.send('race',{}),false);
  games.connect('12345678',msg=>{sent.push(msg);return true},(...args)=>hidden.push(args),5000);
  games.setStyle('other','sports');
  games.hide('other',true);
  assert.deepEqual(hidden,[['other',true]]);
  const off=games.on('tennis',data=>received.push(data));
  games.dispatch('race',{op:'finish'});
  games.dispatch('tennis',{op:'start'});
  assert.ok(games.send('race',{op:'leave'}));
  assert.deepEqual(sent,[{type:'play',game:'race',data:{op:'leave'}}]);
  games.clock(performance.now()-50,8000);
  games.clock(performance.now()-500,9000);
  assert.ok(games.now()>=8025&&games.now()<9000);
  games.disconnect();
  games.disconnect();
  off();
  games.dispatch('tennis',{op:'start'});
  assert.equal(games.id,null);
  assert.equal(games.style('other'),undefined);
  assert.deepEqual(received,[{op:'start'},null]);
});
