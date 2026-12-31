import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,Vector3} from 'three';
import {createAvatar} from '../src/avatar.js';
import {basketball,courtAt} from '../src/basketball.js';
import {radius} from '../src/basketball-effects.js';
import {spectatorFrame} from '../src/spectator-source.js';
import {baskets,freeThrowLine,rim,sportsFront} from '../src/landmarks/sports-plan.js';

// Use a slope away from y=0 to catch confusion between local and world heights.
const shift=(x,z)=>-2.3+.01*(x-80)-.013*(z-300);
const ground=(x,z)=>shift(x,z)+.023;
function point(b,u,d){
  const c=Math.cos(b.angle),s=Math.sin(b.angle);
  const [x,z]=sportsFront.xy(b.x+c*u+s*d,b.z-s*u+c*d);
  return new Vector3(x,ground(x,z),z);
}

test('the action covers each rotated court, excluding the surrounding paths and roofs',()=>{
  for(const b of baskets){
    const at=p=>courtAt(p,shift(p.x,p.z));
    for(const sign of [-1,1]){
      assert.equal(at(point(b,sign*(b.width/2-.02),b.length-.02)).kind,'basketball');
      assert.equal(at(point(b,sign*(b.width/2+.02),3)),undefined);
    }
    for(const d of [-.1,b.length+.1])assert.equal(at(point(b,0,d)),undefined);
    const high=point(b,0,4);
    high.y+=3;
    assert.equal(at(high),undefined);
  }
});

test('each shot clears the rim or bounces out independently of the player after release',()=>{
  for(const [i,b] of baskets.entries()){
    const scene=new Group(),rig=new Group(),student=createAvatar(i
      ?{height:110,build:140,shoulders:112}:{height:90,build:80,shoulders:88});
    scene.add(rig);
    rig.add(student.rig);
    const pos=new Vector3(),state={phase:0,yaw:0,firstPerson:!!i};
    const names=['Dunk','Layup','Free throw','Jump shot','Two-hand dunk','360 dunk','Windmill dunk','Floater'];
    const rolls=[];
    let limbs,kit;
    function pose(dt,phase,effort,sprint,jump,gesture){
      student.pose(dt,phase,effort,sprint,jump,parts=>{
        limbs=parts.limbs;
        gesture(parts);
      });
    }
    const sounds=[];
    const record=(bus,name)=>{assert.equal(bus,'sports');sounds.push(name)};
    const shoot=basketball({...student,rig,pose},pos,state,ground,()=>rolls.shift(),shift,{hit:record,at:record});
    for(const score of [true,false])for(const name of names){
      sounds.length=0;
      // Always draw the first remaining shot to exercise the full rotation twice.
      rolls.push(0,score?.01:.99,i?.05:.95);
      pos.copy(point(b,-1.3,8.2));
      const court=courtAt(pos,shift(pos.x,pos.z));
      let yaw=state.camYaw=court.yaw-1.1,pitch=state.camPitch=.22;
      const attempt=shoot(court);
      kit??=scene.getObjectByName('Basketball');
      assert.equal(kit.parent,scene);
      const [ball,burst]=kit.children;
      assert.ok(ball.visible&&!burst.visible);
      let above=false,through=false,done=false,peak=0,departed,turn=0,lastYaw,wide=0;
      for(let frame=0;frame<650&&!done;frame++){
        if(frame===12){
          yaw=state.camYaw=court.yaw+.8;
          pitch=state.camPitch=-.35;
        }
        done=attempt.update(score?.01:.077);
        if(!done){
          const frame=spectatorFrame(attempt,null,null,pos);
          assert.equal(frame?.length,attempt.followThrough?23:8,name+' spectator shot');
        }
        assert.equal(state.camYaw,yaw);
        assert.equal(state.camPitch,pitch);
        assert.ok(Number.isFinite(state.yaw+state.camPitch+attempt.pivot));
        if(!departed){
          peak=Math.max(peak,pos.y-ground(pos.x,pos.z));
          if(!state.ground){
            if(lastYaw!=null)turn+=state.yaw-lastYaw;
            lastYaw=state.yaw;
            wide=Math.max(wide,ball.position.x-court.across(pos));
          }
          if(attempt.sinceRelease>=0){
            if(name==='360 dunk'&&score)assert.ok(Math.abs(turn)>5.9,'Full airborne spin');
            if(name==='Windmill dunk')assert.ok(wide>.54,'Ball sweeps outside the shoulder');
            if(name==='Two-hand dunk'){
              const hands=limbs.map(({forearm})=>kit.worldToLocal(forearm.localToWorld(new Vector3(0,-.333,0))));
              assert.ok(hands.every(h=>h.y>rim.height));
              assert.ok(Math.abs(hands[0].y-hands[1].y)<.02);
              assert.ok(Math.abs(hands[0].distanceTo(hands[1])-.284)<.01);
              if(score)assert.ok(hands.every(h=>h.distanceTo(ball.position)<.19));
            }
            if(name==='Free throw')assert.ok(Math.abs(court.down(pos)-freeThrowLine)<.25);
            // Simulate walking away, then jumping as the effects expire.
            departed=point(b,1,6);
            departed.y+=.4;
            pos.copy(departed);
            state.ground=false;
            state.vy=2;
          }
        }
        if(departed)assert.ok(pos.equals(departed));
        if(!ball.visible)continue;
        const {x,y,z}=ball.position;
        assert.ok(Number.isFinite(x+y+z));
        if(y>rim.height)above=true;
        const distance=Math.hypot(x,z-rim.depth);
        if(score&&/dunk/i.test(name)){
          const clearance=Math.hypot(y-rim.height,distance-rim.radius);
          assert.ok(clearance>radius+.011,'Dunk clipped the rim');
        }
        if(above&&y<rim.height-.1&&distance<.1)through=true;
      }
      assert.ok(done&&above&&departed);
      assert.equal(through,score);
      assert.deepEqual(sounds.filter(s=>s==='throw'||s==='swish'||s==='rim'),
        ['throw',...(!score||/dunk/i.test(name)?['rim']:[]),...(score?['swish']:[])]);
      assert.equal(ball.visible,false);
      assert.ok(burst.visible);
      assert.deepEqual(burst.children.map(m=>m.visible),[score,!score]);
      if(name==='Free throw')assert.equal(peak,0);
      else assert.ok(peak>.35);
      attempt.stop();
      assert.equal(state.camYaw,yaw);
      assert.equal(state.camPitch,pitch);
      assert.equal(kit.parent,null);
      assert.ok(pos.equals(departed));
      assert.equal(state.ground,false);
      assert.equal(state.vy,2);
    }
    student.dispose();
  }
});
