import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector3} from 'three';
import {Grid} from '../src/geom.js';
import {driving} from '../src/driving.js';
import {bumpRise,crossBump,doverBump,drawBump,newtonBumps} from '../src/landmarks/speed-bumps.js';

test('Bump faces, bevels and markings follow the same profile as the player',()=>{
  const paint={};
  for(const b of [...newtonBumps,doverBump]){
    const {xy,w,l}=b;
    assert.equal(bumpRise(...xy(0,0)),.084);
    assert.equal(bumpRise(...xy(0,l+.001)),0);
    assert.equal(bumpRise(...xy(w+.001,0)),0);
    assert.ok(bumpRise(...xy(w-b.edge*.5,0))<.05);
    drawBump({paint,fill(ring,mat,top){
      // Include points between vertices so paint cannot cut through a slope.
      const avg=f=>ring.reduce((n,p)=>n+f(...p),0)/ring.length;
      const h=avg(top)-b.base-(mat===paint?.009:.004);
      assert.ok(Math.abs(h-bumpRise(avg(x=>x),avg((x,z)=>z)))<1e-8);
    }},b);
  }
});

test('Cars and bikes pitch over separate axles and return to road level',()=>{
  for(const kind of ['car','bike']){
    const b=doverBump,pos=new Vector3(),st={},car=kind==='car';
    const drive=driving({grid:new Grid(16)},null,bumpRise,pos,st);
    const [x,z]=b.xy(0,5);
    drive.enter({kind,length:2,width:.91,pickup(){},place(){}},{x,z,y:0,yaw:b.angle});
    const full=st.speed=car?15.6:10.4;
    const keys=new Set(['KeyW','ShiftLeft']);
    let up=0,down=0,high=0,low=full;
    for(let i=0;i<120;i++){
      drive.update(1/60,keys);
      up=Math.max(up,st.pitch);down=Math.min(down,st.pitch);
      high=Math.max(high,pos.y);low=Math.min(low,st.speed);
      assert.ok(Math.abs(st.bank)<1e-8);
    }
    assert.ok(up>.023&&down<-.023&&high>.038&&low<full*.85);
    assert.equal(pos.y,0);
    assert.equal(st.pitch,0);
  }
});

test('One tyre climbing the edge lifts only its corner of the car',()=>{
  const b=doverBump,pos=new Vector3(),st={};
  const drive=driving({grid:new Grid(16)},null,bumpRise,pos,st);
  const [x,z]=b.xy(b.w-.3,1.38);
  drive.enter({kind:'car',length:2,width:.91,pickup(){},place(){}},{x,z,y:0,yaw:b.angle});
  assert.ok(Math.abs(pos.y-.084/4)<1e-8);
  assert.ok(st.bank<0&&st.pitch>0);
  drive.update(1/60,new Set());
  assert.equal(st.speed,0);
  assert.ok(Math.abs(pos.y-.084/4)<1e-8);
});

test('Scooter drag depends on the climb, in either direction and at different frame rates',()=>{
  const table=newtonBumps.find(b=>!b.cushion);
  function cross(u,speed,n,b=table){
    const direction=Math.sign(speed);
    const sample=i=>b.xy(u,direction*4*(1-2*i/n));
    for(let i=0;i<n;i++){
      speed=crossBump(speed,...sample(i),b.angle,...sample(i+1),b.angle,.456,0,-.12);
    }
    return speed;
  }
  for(const b of newtonBumps.filter(b=>b.cushion)){
    assert.equal(cross(-b.side*(b.w+.21),9,100,b),9);
    assert.ok(cross(0,9,100,b)<7);
  }
  assert.equal(cross(table.w+.04,9,100),9);
  for(const lane of [-1.48,1.48])assert.ok(cross(lane,9,100)<7);
  assert.equal(cross(0,2,50),2);
  assert.ok(cross(0,9,100)<7&&cross(0,-9,100)>-7);
  assert.ok(Math.abs(cross(0,9,50)-cross(0,9,200))<.08);
});
test('Paired Great Newton cushions leave the centre channel clear',()=>{
  const pair=newtonBumps.filter(b=>b.cushion);
  assert.ok(pair.length>=2);
  for(const b of pair){
    assert.equal(bumpRise(...b.xy(-b.side*(b.w+.25),0)),0);
    assert.ok(bumpRise(...b.xy(0,0))>0);
  }
});
