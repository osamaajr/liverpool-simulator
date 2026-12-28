import test from 'node:test';
import assert from 'node:assert/strict';
import {makeBall,strike,stepBall,ballRadius,settleBall} from '../src/padel-physics.js';

const ball=properties=>Object.assign(makeBall(),properties);
test('a dead ball falls back on the serving side of the net and slows on the floor',()=>{
  const b=ball({y:.68,z:.04,vz:-14,vx:1});
  assert.equal(next(b).reason,'Net');
  for(let i=0;i<360;i++)settleBall(b,1/120);
  assert.ok(b.z>0&&b.z<10);
  assert.equal(b.y,ballRadius);
  assert.ok(Math.hypot(b.vx,b.vz)<.05);
});
function next(b,dt=1/120){
  for(let t=0;t<5;t+=dt){
    const event=stepBall(b,dt);
    if(event)return event;
  }
  assert.fail('No contact within five seconds');
}

test('padel ball passes a 2.54 m vertical drop and loses pace in flight',()=>{
  const b=ball({z:-3,y:2.54});
  assert.deepEqual(next(b),{type:'floor'});
  while(b.vy>0)stepBall(b,1/240);
  assert.ok(b.y>=1.35&&b.y<=1.45);
  strike(b,-1,'drive',2,7);
  const speed=b.vz;
  stepBall(b,1/90);
  assert.ok(b.vz>0&&b.vz<speed);
});

test('each stroke lands on its mark from either half with different pace and lift',()=>{
  for(const side of [-1,1]){
    const shots={};
    for(const kind of ['serve','drive','slice','volley','lob','smash','bandeja']){
      const y=['smash','bandeja'].includes(kind)?2.15:.85;
      const b=ball({x:side*1.8,z:side*7.6,y});
      strike(b,side,kind,-side*2,-side*6.4);
      let top=y;
      while(b.vy>0){
        assert.equal(stepBall(b,1/240),null);
        top=Math.max(top,b.y);
      }
      assert.deepEqual(next(b,.001),{type:'floor'});
      assert.ok(Math.hypot(b.x+side*2,b.z+side*6.4)<.025);
      shots[kind]={top,speed:Math.abs(b.vz),rise:b.vy};
    }
    assert.ok(shots.lob.top>4&&shots.lob.top>shots.drive.top);
    assert.ok(shots.smash.speed>shots.bandeja.speed);
    assert.ok(shots.slice.rise<shots.drive.rise);
  }
});

test('serve must bounce diagonally inside the box including both lines',()=>{
  for(const side of [-1,1]){
    for(const [x,z,legal] of [[-2,6,true],[0,6.95,true],[1.2,5,false],[-2,7.1,false]]){
      const b=ball({x:1.3,z:side*7.5,y:.8});
      strike(b,side,'serve',x,-side*z);
      const e=next(b);
      assert.equal(e.type,'floor');
      assert.equal(e.winner,legal?undefined:-side);
    }
  }
});

test('a net cord is live on returns, a let on a good serve, and a fault outside the box',()=>{
  for(const kind of ['drive','serve']){
    const b=ball({kind,z:.06,x:-1,y:.904,vz:-12,serveX:1});
    assert.deepEqual(next(b),{type:'net'});
    assert.ok(b.vz<0&&b.vz>-12);
    const fault={...b,serveX:-1};
    const e=next(b);
    assert.equal(e.type,'floor');
    if(kind==='serve'){
      assert.ok(e.let&&!e.winner);
      assert.equal(next(fault).winner,-1);
    }else assert.ok(!e.let&&!e.winner);
  }
  const low=ball({y:.77,z:-.03,vz:15,side:-1});
  assert.equal(next(low).winner,1);
  const wide=ball({x:4.8,y:.897,z:.03,vz:-15});
  assert.equal(next(wide).winner,-1,'tape rises at the posts');
  const cord=ball({kind:'serve',serveX:1,tape:true,x:-4.9,z:-4,y:.039,vx:-2,vz:-4,vy:-2});
  assert.ok(next({...cord,z:-6.1}).let,'cord into the box then glass');
  assert.equal(next(cord).winner,-1,'cord into the box then mesh');
});

test('glass is live after a bounce or off the hitter’s own wall, with no second bounce',()=>{
  const b=ball({x:2,z:8,y:.7});
  strike(b,1,'drive',-1,-8);
  assert.deepEqual(next(b),{type:'floor'});
  assert.deepEqual(next(b),{type:'glass'});
  assert.ok(b.vz>0&&b.bounces===1);
  const late={...b};
  assert.equal(next(late).winner,1);
  assert.equal(late.bounces,2);
  strike(b,-1,'slice',2,7);
  assert.equal(b.bounces,0);
  assert.equal(b.side,-1);
  assert.deepEqual(next(b),{type:'floor'});
  const direct=ball({y:1,z:-9.95,vz:-20});
  assert.equal(next(direct).winner,-1);
  const own=ball({y:1,z:9.95,vz:20});
  assert.deepEqual(next(own),{type:'glass'});
  assert.ok(own.vz<0);
});

test('fence, gate and high exits distinguish clean winners, service faults and errors',()=>{
  const hit=state=>next(ball({y:1,x:4.92,z:-4,vx:13,...state}));
  assert.deepEqual(hit({bounces:1}),{type:'mesh'});
  assert.equal(hit({z:3}).winner,-1);
  assert.equal(hit({bounces:1,kind:'serve'}).winner,-1);
  assert.deepEqual(hit({bounces:1,z:-7,kind:'serve'}),{type:'glass'});
  assert.equal(hit({bounces:1,z:-.6}).winner,1);
  assert.equal(hit({bounces:1,z:-.6,kind:'serve'}).winner,-1);
  assert.equal(hit({y:3.4}).winner,-1);
  assert.equal(hit({y:3.4,bounces:1}).winner,1);
  assert.deepEqual(hit({y:3.4,x:0,vx:0,z:-9.95,vz:-13,bounces:1}),{type:'mesh'});
  assert.equal(hit({y:4.2,x:0,vx:0,z:-9.95,vz:-13,bounces:1}).winner,1);
});

test('one step can resolve a corner after the bounce without tunnelling or diverging',()=>{
  const b=ball({x:4.89,z:-9.91,y:.05,vz:-12,vx:11,vy:-7});
  const predicted={...b};
  assert.deepEqual(stepBall(b,1/90),{type:'glass'});
  for(let i=0;i<4;i++)stepBall(predicted,1/360);
  assert.equal(b.bounces,1);
  assert.ok(b.vx<0&&b.vz>0&&b.y>ballRadius);
  for(const key of ['x','y','z','vx','vy','vz'])assert.ok(Math.abs(predicted[key]-b[key])<.0001);
});
