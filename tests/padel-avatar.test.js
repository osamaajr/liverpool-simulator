import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {createAvatar} from '../src/avatar.js';
import {padelPlayer} from '../src/padel-avatar.js';

const frame={dt:1/60,time:0,speed:0,dx:.4,dz:-.4,ball:{y:.75}};
function student(style){
  const avatar=createAvatar(style),pose=avatar.pose;
  avatar.pose=(...args)=>{
    const gesture=args[5];
    if(gesture)args[5]=body=>{avatar.body=body;gesture(body)};
    pose(...args);
  };
  return avatar;
}

test('padel strokes find the ball on either side and at overhead height with a fixed-length racket',()=>{
  for(const style of [{height:90,build:80,shoulders:88},{height:110,build:140,shoulders:112}]){
    const avatar=student(style),player=padelPlayer(avatar);
    avatar.rig.position.set(104,-1.72,211);
    avatar.rig.rotation.y=1.3;
    const bat=avatar.rig.getObjectByName('Padel racket');
    const world=(x,y,z)=>new T.Vector3(x,y,z).applyQuaternion(avatar.rig.quaternion).add(avatar.rig.position);
    for(const [kind,x,y,z] of [['serve',.61,.78,-.45],['drive',.66,.92,-.45],['drive',-.66,.92,-.45],
      ['slice',-.68,.49,-.42],['lob',.61,.39,-.51],['volley',-.64,1.24,-.54],
      ['smash',.28,2,-.23],['bandeja',.41,1.91,-.35],['smash',.28,2.42,-.23]]){
      let take;
      for(let i=-15;i<=30;i++){
        player.pose({...frame,swing:{kind,x,y,z,time:i/60}});
        const {pack,limbs}=avatar.body;
        assert.equal(pack.visible,false);
        const hand=limbs[1].forearm.localToWorld(new T.Vector3(0,-.333,0));
        const grip=bat.getWorldPosition(new T.Vector3());
        const centre=bat.localToWorld(new T.Vector3(0,.257,0));
        assert.ok(hand.distanceTo(grip)<.0001,'hand keeps the grip');
        assert.ok(Math.abs(grip.distanceTo(centre)-.257)<.0001);
        if(i===-7)take=centre;
        if(i===0)assert.ok(centre.distanceTo(world(x,y,z))<.065,kind+' contact');
        if(i===10)assert.ok(centre.distanceTo(take)>.35,kind+' follow-through');
        for(const {shoe} of limbs){
          const sole=shoe.localToWorld(new T.Vector3(0,-.092,0));
          const height=sole.y-avatar.rig.position.y;
          if(y<=2||i===30)assert.ok(Math.abs(height)<.001,'standing foot stays planted');
          else if(i===0)assert.ok(height>.005,'jump to reach a high smash');
        }
      }
    }
    player.dispose();
    assert.equal(avatar.body.pack.visible,true);
    assert.equal(avatar.rig.getObjectByName('Padel racket'),undefined);
    avatar.dispose();
  }
});

test('the serve follows the current player when changing characters and leaving mid-swing',()=>{
  const a=student('male'),b=student('female');
  let active=a;
  const rig=new T.Group();
  rig.position.set(120,-1,200);
  rig.rotation.y=-1.4;
  rig.add(a.rig);
  const player=padelPlayer({rig,pose:(...args)=>active.pose(...args)});
  for(const avatar of [a,b]){
    rig.remove(active.rig);
    rig.add(avatar.rig);
    active=avatar;
    player.pose({...frame,serve:true});
    const ball=player.leftHand(new T.Vector3());
    const palm=active.body.limbs[0].forearm.localToWorld(new T.Vector3(0,-.333,0));
    assert.ok(Math.abs(palm.distanceTo(ball)-.054)<.0001);
    assert.ok(ball.y>palm.y);
    player.pose({...frame,speed:3.2,vx:3.2,vz:0,swing:{kind:'drive',x:.7,y:.9,z:-.41,time:0}});
    assert.ok(active.body.hips.position.x>0);
  }
  player.dispose();
  assert.deepEqual(rig.children,[b.rig]);
  for(const avatar of [a,b]){
    assert.equal(avatar.body.pack.visible,true);
    assert.equal(avatar.body.hips.position.x,0);
    avatar.dispose();
  }
});
