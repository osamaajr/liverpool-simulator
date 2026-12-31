import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import test from 'node:test';
import {sharedFleet} from '../multiplayer/fleet.js';
import {newGuest,receive} from '../multiplayer/server-protocol.js';
import {encodeLook} from '../src/online-look.js';

const origin=[0,0,0,0];
const car=['car',12,0,'car-45a-71-8'];
const coupe=['sports coupé',28,0,'car-6938-bb1-0'];
const bus=['double-decker',177,0,'car-x3a--529-0'];
const ride=(ride,park)=>({type:'ride',ride,park});
const seat=driver=>({type:'seat',driver:driver?.id??null});

function campus(t){
  const db=new DatabaseSync(':memory:');
  t.after(()=>db.close());
  const sql={exec(query,...args){
    const rows=db.prepare(query).all(...args);
    return {toArray:()=>rows};
  }};
  const players=new Map(),saved=[],events=[];
  const wake=()=>sharedFleet({players,sql,save:state=>saved.push(state.id),broadcast:packet=>events.push(packet)});
  let fleet=wake();
  function join(pose=origin){
    const state=newGuest([...players.values()].map(p=>p.state),10000);
    state.pose=pose;
    players.set(state.id,{state});
    return state;
  }
  function send(state,message,at=0){
    const now=10000+at;
    const result=receive(state,JSON.stringify(message),now);
    if(result.drive){
      const denial=fleet.drive(state,result.drive.ride,result.drive.park,result.drive.start);
      if(denial)return denial;
    }
    if(result.board)return fleet.board(state,result.board.driver,now);
    if(result.broadcast)events.push(result.broadcast);
    return result.reply??result.close;
  }
  function close(state){
    fleet.leave(state);
    players.delete(state.id);
  }
  return {join,send,close,saved,events,
    restart(){fleet=wake()},
    peer(state){return JSON.parse(JSON.stringify(fleet.publicPeer(state)))},
    snapshot(){const rows=[];fleet.snapshot(packet=>rows.push(packet));return rows},
    writes(){return db.prepare('SELECT total_changes() AS n').get().n}
  };
}

test('the first driver owns a stable bay across array reordering and clients receive legacy-compatible ride fields',t=>{
  const {join,send,events,peer,restart,snapshot}=campus(t);
  const a=join(),b=join();
  send(a,{...ride(car),id:b.id});
  assert.deepEqual(events,[{type:'ride',id:a.id,ride:car.slice(0,3),key:car[3]}]);
  assert.deepEqual(peer(a),{id:a.id,pose:origin,ride:car.slice(0,3),key:car[3]});
  restart();
  const shifted=car.with(1,197);
  const conflict=send(b,ride(shifted));
  assert.equal(conflict.action,'ride');
  assert.equal(conflict.key,car[3]);
  assert.equal(b.ride,undefined);
  assert.equal(events.length,1);
  const end=[102.21,5.13,32.51,-.64];
  send(a,ride(null,end),400);
  assert.deepEqual(events.slice(-2),[
    {type:'ride',id:a.id,ride:null},
    {type:'park',id:a.id,ride:car,pose:end}
  ]);
  restart();
  assert.deepEqual(snapshot(),[{type:'park',ride:car,pose:end}]);
  send(b,ride(shifted),600);
  assert.deepEqual(b.ride,shifted);
  restart();
  assert.deepEqual(snapshot(),[]);
});

test('the first ride event places the chassis at the bay even when the last movement arrived moments ago',t=>{
  const {join,send,peer,events}=campus(t);
  const d=join(),start=[1,0,2,.33];
  send(d,[0,0,6,0],10);
  send(d,{...ride(bus),start},20);
  assert.deepEqual(events.at(-2).start,start);
  assert.deepEqual(events.at(-1),[d.id,...start]);
  assert.deepEqual(peer(d).pose,start);
  assert.equal(send(d,{...ride(car),start:[1,0]},600),'Invalid vehicle');
});

test('a stopped two-seater takes a single nearby passenger, cannot be steered from that seat and admits the next person on exit',t=>{
  const {join,send,events,peer,restart,close}=campus(t);
  const d=join(),a=join([1.5,0,0,0]),b=join([-1.5,0,0,0]);
  send(d,ride(coupe));
  send(a,{...seat(d),seat:[b.id,88],id:b.id});
  assert.deepEqual(events.at(-1),{type:'seat',id:a.id,seat:[d.id,1]});
  assert.equal(send(b,seat(d)).action,'seat');
  assert.equal(send(a,ride(bus),300).action,'ride');
  const count=events.length;
  send(a,[20,1,5,0],400);
  assert.equal(events.length,count);
  send(d,[5,0,0,1.57],500);
  restart();
  assert.deepEqual(peer(a),{id:a.id,seat:[d.id,1],pose:d.pose});
  send(a,seat(null),550);
  assert.equal(a.seat,null);
  assert.deepEqual(a.pose,d.pose);
  send(b,[4,0,0,0],900);
  send(b,seat(d),950);
  assert.deepEqual(b.seat,[d.id,1]);
  close(b);
  send(a,seat(d),1100);
  assert.deepEqual(a.seat,[d.id,1]);
});

test('a late arrival sees names, ownership and seats together after a wake',t=>{
  const {join,send,restart,peer}=campus(t);
  const driver=join(),passenger=join();
  driver.name='Ellie';
  passenger.name='Ali 7';
  send(driver,ride(bus));
  send(passenger,seat(driver));
  send(driver,[15,0,20,.31],500);
  restart();
  assert.deepEqual(peer(driver),{id:driver.id,name:'Ellie',pose:driver.pose,ride:bus.slice(0,3),key:bus[3]});
  assert.deepEqual(peer(passenger),{id:passenger.id,name:'Ali 7',pose:driver.pose,seat:[driver.id,1]});
  assert.equal(newGuest([peer(driver),peer(passenger)],11000,'ali 7').error,4005);
});

test('only nearby guests can board, including at a rotated rear bus door, and movement closes boarding temporarily',t=>{
  const {join,send,events}=campus(t);
  const d=join([0,0,0,1.57]);
  send(d,ride(bus));
  assert.equal(send(d,seat(d)).action,'seat');
  for(const pose of [[10,0,0,0],[0,0,5,0],[0,3.5,0,0]]){
    assert.equal(send(join(pose),seat(d)).type,'denied');
  }
  const a=join([6,0,2,0]);
  send(a,seat(d),300);
  assert.deepEqual(a.seat,[d.id,1]);
  const b=join([3,0,-2,0]);
  send(d,[1.55,0,0,1.57],450);
  assert.match(send(b,seat(d),500).reason,/stop/);
  send(b,seat(d),890);
  assert.deepEqual(b.seat,[d.id,2]);
  send(d,ride(null),1400);
  assert.deepEqual(events.filter(m=>m.type==='seat'&&!m.seat).map(m=>m.id),[a.id,b.id]);
  assert.equal(send(b,seat(d),1600).action,'seat');
});

test('one-seat machinery, bikes and private race cars never acquire passengers',t=>{
  const {join,send}=campus(t);
  for(const model of ['bike','scooter','motorbike','excavator','race']){
    const d=join(),p=join();
    send(d,ride(model==='race'?[model,0,0]:[model,0,0,model+'-1']));
    assert.equal(send(p,seat(d)).action,'seat');
    assert.equal(p.seat,undefined);
  }
});

test('an interrupted handoff clears a loan and an orphaned passenger can step out after wake',t=>{
  const {join,send,restart,events}=campus(t);
  const d=join(),a=join();
  send(d,ride(bus));
  send(a,ride(['race',0,0]));
  assert.equal(send(a,ride(bus),300).type,'denied');
  assert.equal(a.ride,null);
  assert.deepEqual(events.at(-1),{type:'ride',id:a.id,ride:null});
  send(a,seat(d),400);
  assert.deepEqual(a.seat,[d.id,1]);
  a.seat[0]='missing';
  restart();
  assert.equal(a.seat,null);
  assert.equal(events.at(-1).seat,null);
});

test('driver disconnect releases riders and parks once at the last pose, with no SQLite writes on movement; the last departure resets campus',t=>{
  const {join,send,close,snapshot,restart,writes,saved}=campus(t);
  const d=join(),p=join(),other=join();
  send(d,ride(car));
  send(p,seat(d));
  for(let i=1;i<=120;i++)send(d,[i,0,0,0],100*i);
  assert.equal(writes(),0);
  restart();
  close(d);
  assert.equal(writes(),1);
  assert.ok(saved.includes(p.id));
  assert.equal(p.seat,null);
  assert.deepEqual(p.pose,[120,0,0,0]);
  restart();
  assert.deepEqual(snapshot(),[{type:'park',ride:car,pose:p.pose}]);
  close(p);
  close(other);
  assert.deepEqual(snapshot(),[]);
  join();
  restart();
  assert.deepEqual(snapshot(),[]);
});

test('changing signal mode keeps passengers; switching too quickly first parks the original, then retries the new claim',t=>{
  const {join,send,snapshot,events}=campus(t);
  const d=join(),p=join();
  const police=['police car',23,0,'car-577-13-0'];
  send(d,ride(police));
  send(p,seat(d));
  send(d,ride(police.with(2,1)),400);
  assert.deepEqual(p.seat,[d.id,1]);
  const end=[10,1,51,-.42];
  assert.equal(send(d,ride(bus,end),425).type,'retry-ride');
  assert.deepEqual(snapshot(),[{type:'park',ride:police,pose:end}]);
  assert.equal(p.seat,null);
  send(d,ride(bus),650);
  assert.equal(events.at(-1).key,bus[3]);
  assert.equal(events.filter(e=>e.type==='park').length,1);
});

test('bad park poses and passenger targets cannot mutate the vehicle or leak private data in a late roster',t=>{
  const {join,send,events,peer}=campus(t);
  const a=join();
  a.profile='private';
  a.look=encodeLook('male');
  send(a,ride(car));
  assert.ok(send(a,ride(null,[0,0,0,12]),300));
  assert.ok(send(a,ride(null,{x:2,y:0,z:0}),600));
  assert.ok(send(a,{type:'seat',driver:[]},900));
  assert.deepEqual(a.ride,car);
  assert.equal(events.length,1);
  assert.ok(!JSON.stringify(peer(a)).includes('private'));
  assert.ok(JSON.stringify({type:'welcome',peers:Array(19).fill(peer(a))}).length<12288);
});

test('the server only relays allowed activity changes, with retries for an immediate landing',t=>{
  const {join,send,events,peer}=campus(t);
  const a=join();
  send(a,{type:'action',id:'spoof',action:'jump'});
  send(a,{type:'action',action:'jump'},10);
  send(a,{type:'action',action:'private text'},20);
  assert.deepEqual(events,[{type:'action',id:a.id,action:'jump'}]);
  assert.equal(send(a,{type:'action',action:null},30).type,'retry-action');
  assert.equal(peer(a).action,'jump');
  send(a,{type:'action',action:null},100);
  assert.equal(peer(a).action,undefined);
  assert.deepEqual(events.at(-1),{type:'action',id:a.id,action:null});
});

test('motor events belong to the driver, only persistent controls survive a wake and parking clears them',t=>{
  const {join,send,events,peer,restart,writes}=campus(t);
  const driver=join(),rider=join([1.5,0,0,0]);
  const motor=bits=>({type:'motor',bits,id:rider.id});
  send(rider,motor(5));
  send(driver,ride(coupe));
  send(rider,seat(driver));
  assert.equal(rider.seat[0],driver.id);
  const count=events.length;
  for(const bad of [undefined,null,true,'5',-1,1.5,2**18])send(driver,motor(bad));
  send(rider,motor(5));
  assert.equal(events.length,count);
  const pulse=5|512;
  send(driver,motor(pulse));
  assert.deepEqual(events.at(-1),{type:'motor',id:driver.id,bits:pulse});
  send(driver,motor(5));
  assert.equal(events.length,count+1);
  send(driver,motor(pulse));
  assert.equal(events.length,count+2);
  restart();
  assert.equal(peer(driver).motor,5);
  assert.equal(peer(rider).motor,undefined);
  assert.equal(writes(),0);
  send(driver,ride(null,origin),500);
  send(driver,ride(car),850);
  assert.equal(peer(driver).motor,undefined);
});

test('signal changes keep the same engine state and bursts share a bounded one-second budget',t=>{
  const {join,send,peer,events}=campus(t),driver=join();
  const ambulance=['paramedic SUV',3,0,'car-51-7-8'];
  send(driver,ride(ambulance));
  const tap={type:'motor',bits:257};
  for(let i=0;i<12;i++)send(driver,tap,i*20);
  send(driver,ride(ambulance.with(2,2)),320);
  assert.equal(peer(driver).motor,1);
  assert.deepEqual(send(driver,tap,500),{type:'retry-motor'});
  assert.equal(events.filter(event=>event.type==='motor').length,12);
  send(driver,{type:'motor',bits:0},1100);
  assert.equal(peer(driver).motor,0);
  assert.equal(events.at(-1).bits,0);
});
