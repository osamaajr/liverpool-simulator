import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,Vector3} from 'three';
import {createAvatar} from '../src/avatar.js';
import {basketball,courtAt} from '../src/basketball.js';
import {radius} from '../src/basketball-effects.js';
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

test('all four shots can score through the net or bounce out, then clear the court',()=>{
  for(const [i,b] of baskets.entries()){
    const scene=new Group(),rig=new Group(),student=createAvatar(i
      ?{height:110,build:140,shoulders:112}:{height:90,build:80,shoulders:88});
    scene.add(rig);
    rig.add(student.rig);
    const pos=new Vector3(),state={phase:0,yaw:0,firstPerson:!!i};
    const names=['Dunk','Layup','Free throw','Jump shot'];
    const rolls=[];
    const shoot=basketball({...student,rig},pos,state,ground,()=>rolls.shift(),shift);
    let last,kit;
    for(const score of [true,false])for(const name of names){
      const choices=names.filter(n=>n!==last);
      rolls.push((choices.indexOf(name)+.5)/choices.length,score?.01:.99,.95);
      pos.copy(point(b,-1.3,8.2));
      const court=courtAt(pos,shift(pos.x,pos.z));
      let yaw=state.camYaw=court.yaw-1.1,pitch=state.camPitch=.22;
      const attempt=shoot(court);
      last=name;
      kit??=scene.getObjectByName('Basketball');
      assert.equal(kit.parent,scene);
      const [ball,burst]=kit.children;
      assert.ok(ball.visible&&!burst.visible);
      let above=false,through=false,done=false,peak=0;
      for(let frame=0;frame<650&&!done;frame++){
        if(frame===12){
          yaw=state.camYaw=court.yaw+.8;
          pitch=state.camPitch=-.35;
        }
        done=attempt.update(score?.01:.077);
        assert.equal(state.camYaw,yaw);
        assert.equal(state.camPitch,pitch);
        assert.ok(Number.isFinite(state.yaw+state.camPitch+attempt.pivot));
        peak=Math.max(peak,pos.y-ground(pos.x,pos.z));
        if(!ball.visible)continue;
        const {x,y,z}=ball.position;
        assert.ok(Number.isFinite(x+y+z));
        if(y>rim.height)above=true;
        const distance=Math.hypot(x,z-rim.depth);
        if(score&&name==='Dunk'){
          const clearance=Math.hypot(y-rim.height,distance-rim.radius);
          assert.ok(clearance>radius+.011,'Dunk clipped the rim');
        }
        if(above&&y<rim.height-.1&&distance<.1)through=true;
      }
      assert.ok(done&&above);
      assert.equal(through,score);
      assert.equal(ball.visible,false);
      assert.ok(burst.visible);
      assert.deepEqual(burst.children.map(m=>m.visible),[score,!score]);
      if(name==='Free throw'){
        assert.equal(peak,0);
        assert.ok(Math.abs(court.down(pos)-freeThrowLine)<.25);
      }else assert.ok(peak>.35);
      attempt.stop();
      assert.equal(state.camYaw,yaw);
      assert.equal(state.camPitch,pitch);
      assert.equal(kit.parent,null);
      assert.equal(pos.y,ground(pos.x,pos.z));
      assert.ok(state.ground);
    }
    student.dispose();
  }
});
