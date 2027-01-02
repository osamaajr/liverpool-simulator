import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {createHash,timingSafeEqual,randomBytes} from 'node:crypto';
import {admin,historyEnabled} from '../multiplayer/admin.js';
import {createHistory} from '../multiplayer/history.js';
import {newGuest,receive,expiresAt,expired} from '../multiplayer/server-protocol.js';

const epoch=Date.UTC(2027,0,1,23,59,55);
const make=(profile,name,now=epoch)=>({...newGuest([],now,name),profile});
function fixture(t){
  const db=new DatabaseSync(':memory:');
  t.after(()=>db.close());
  const storage={
    sql:{exec(query,...args){
      const rows=db.prepare(query).all(...args);
      return {toArray:()=>rows};
    }},
    transactionSync(fn){
      db.exec('BEGIN');
      try{const result=fn();db.exec('COMMIT');return result}
      catch(error){db.exec('ROLLBACK');throw error}
    }
  };
  const states=new Map();
  let history=createHistory(storage,states);
  return {
    join(state,now=epoch){
      states.set(state.id,state);
      return history.join(state,now);
    },
    leave(state,now){
      states.delete(state.id);
      history.leave(state,now);
    },
    wake(){
      for(const [id,state] of states)states.set(id,structuredClone(state));
      history=createHistory(storage,states);
      return [...states.values()];
    },
    checkpoint:now=>history.checkpoint(now),
    report:(now=epoch,options)=>history.report(now,options)
  };
}

test('peak and elapsed time survive hibernation, checkpoints and duplicate close events',t=>{
  const h=fixture(t);
  const empty=h.report();
  assert.equal(empty.totals.since,null);
  assert.equal(empty.totals.players,0);
  assert.deepEqual(empty.players,[]);
  assert.equal(empty.pages,1);
  let a=make('secret-profile','Ada'),b=make('profile-b','Blake');
  assert.equal(h.join(a),true);
  h.join(a);
  assert.equal(h.join(b,epoch+2000),false);
  const now=epoch+7000;
  const snapshot=h.report(now);
  assert.deepEqual(snapshot.totals,{players:2,online:2,peak:2,peakAt:epoch+2000,since:epoch,sessions:2,played:12000});
  assert.equal(JSON.stringify(snapshot).includes('secret-profile'),false);
  assert.equal(snapshot.days.length,14);
  assert.deepEqual(snapshot.days.slice(-2).map(d=>d.sessions),[2,0]);
  assert.deepEqual(h.report(now),snapshot);
  assert.equal(h.checkpoint(now),true);
  [a,b]=h.wake();
  h.leave(b,now+1000);
  h.leave(b,now+2000);
  h.leave(a,now+3000);
  assert.equal(h.checkpoint(now+5000),false);
  h.wake();
  const final=h.report(now+9000);
  assert.deepEqual(final.totals,{...snapshot.totals,online:0,played:16000});
  assert.equal(final.players[0].lastSeen,now+3000);
  assert.equal(final.players[1].played,6000);
});

test('overlapping tabs count once and a fresh visit replaces a name without losing totals',t=>{
  const h=fixture(t);
  const a=make('same','John'),b=make('same','Jo');
  h.join(a);
  h.join(b,epoch+900);
  h.leave(a,epoch+3000);
  const active=h.report(epoch+4000);
  assert.equal(active.players[0].label,'Jo');
  assert.equal(active.players[0].played,4000);
  assert.equal(active.totals.peak,1);
  h.leave(b,epoch+5000);
  const c=make('same','');
  h.join(c,epoch+7000);
  const {totals,players,days}=h.report(epoch+8000);
  assert.equal(totals.sessions,2);
  assert.equal(totals.players,1);
  assert.equal(totals.played,6000);
  assert.equal(players[0].firstSeen,epoch);
  assert.equal(players[0].sessions,2);
  assert.equal(players[0].label,'Guest '+c.id.slice(0,4).toUpperCase());
  assert.equal(days.at(-1).sessions,1);
  assert.equal(h.report(epoch+8000,{search:'John'}).matches,0);
});

test('search, pagination and live filtering return bounded public fields, even for repeated names',t=>{
  const h=fixture(t);
  for(let i=0;i<23;i++){
    const state=make('internal-'+i,i===0?"O'Brien":'Robin');
    h.join(state,epoch+100*i);
    if(i<21)h.leave(state,epoch+100*i+80);
  }
  const now=epoch+5000;
  const first=h.report(now),last=h.report(now,{page:999});
  assert.equal(first.matches,23);
  assert.equal(first.players.length,20);
  assert.equal(last.players.length,3);
  assert.equal(last.page,2);
  assert.equal(new Set([...first.players,...last.players].map(p=>p.number)).size,23);
  assert.equal(h.report(now,{online:true,search:'rob'}).players.length,2);
  assert.equal(h.report(now,{search:"O'B"}).matches,1);
  assert.equal(h.report(now,{search:"' OR 1=1 --"}).matches,0);
  assert.equal(h.report(now,{search:'%'}).matches,0);
  assert.deepEqual(Object.keys(first.players[0]).sort(),['firstSeen','label','lastSeen','number','online','played','sessions']);
});

test('old clients stay out of history and pings cap stale time on a lost connection',()=>{
  for(const value of [undefined,0,true,'1',1]){
    const guest=newGuest([],epoch);
    const action=receive(guest,JSON.stringify({type:'sync',stamp:1,key:'f'.repeat(32),history:value}),epoch);
    assert.equal(action.sync.history,value===1);
    assert.equal(guest.counted,undefined);
    const ping=new Date(epoch+9000);
    const last=expiresAt(guest,ping);
    assert.equal(expired(guest,ping,last),false);
    assert.equal(expired(guest,ping,last+1),true);
  }
});

test('dashboard has no public data, requires a strong secret and rejects cross-site, query and malformed requests',async()=>{
  const key=randomBytes(32).toString('base64url');
  const digest=createHash('sha256').update(key).digest('hex');
  const subtle={digest:crypto.subtle.digest.bind(crypto.subtle),timingSafeEqual};
  let calls=0;
  const env={ADMIN_KEY_SHA256:digest,CAMPUS:{getByName(name){
    assert.equal(name,'campus');
    calls++;
    return {historyReport(args){return {args,players:[{label:'Sky'}]}}};
  }}};
  const origin='https://campus.example';
  const read=({auth=key,url=origin+'/admin/history',source=origin,method='POST',body='{}',type='application/json'}={})=>
    admin(new Request(url,{method,headers:{Authorization:'Bearer '+auth,Origin:source,'Content-Type':type},
      body:method==='POST'?body:undefined}),env,'<script nonce="__NONCE__"></script>',subtle);
  const login=await read({url:origin+'/admin',method:'GET'});
  assert.equal(login.status,200);
  const html=await login.text();
  assert.ok(!html.includes('Sky')&&!html.includes(key)&&!html.includes('__NONCE__'));
  assert.match(login.headers.get('Content-Security-Policy'),/frame-ancestors 'none'/);
  assert.equal((await read({auth:'wrong'})).status,401);
  assert.equal((await read({auth:randomBytes(32).toString('base64url')})).status,401);
  assert.equal((await read({url:origin+'/admin/history?key=x'})).status,400);
  assert.equal((await read({source:'https://untrusted.example'})).status,403);
  assert.equal((await read({method:'GET'})).status,404);
  assert.equal((await read({type:'text/plain'})).status,415);
  for(const body of ['null','[]','broken','{"page":0}','{"online":1}','{"search":123}'])
    assert.equal((await read({body})).status,400);
  env.ADMIN_KEY_SHA256=undefined;
  assert.equal(historyEnabled(env),false);
  assert.equal((await read()).status,401);
  assert.equal(calls,0);
  env.ADMIN_KEY_SHA256=digest;
  const result=await read({body:'{"page":2,"search":"  Sky  ","online":true,"raw":true}'});
  assert.equal(result.status,200);
  assert.equal(result.headers.get('Cache-Control'),'no-store');
  assert.equal(result.headers.has('Access-Control-Allow-Origin'),false);
  assert.deepEqual((await result.json()).args,{page:2,search:'Sky',online:true});
  assert.equal(calls,1);
});
