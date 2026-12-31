import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {guestAvatars} from '../src/guest-avatars.js';
import {sampleActivity} from '../src/online-activity.js';
import {sceneType,seats,exercises,validFrame,header} from '../src/spectator-frame.js';
import {spectatorFrame} from '../src/spectator-source.js';
import {padelMatch} from '../src/padel-match.js';
import {tableTennisMatch} from '../src/table-tennis-match.js';
import {volleyballMatch} from '../src/volleyball-match.js';
import {sprintMatch} from '../src/sprint-match.js';
import {rng} from '../src/geom.js';

function watch(t,player,camera){
  const old=globalThis.document;
  globalThis.document={createElement:()=>({getContext:()=>({
    measureText(){return {width:144}},beginPath(){},roundRect(){},fill(){},stroke(){},fillText(){}
  })})};
  const scene=new T.Scene(),guests=guestAvatars(scene,camera,null,player);
  t.after(()=>{
    guests.clear();
    if(old===undefined)delete globalThis.document;
    else globalThis.document=old;
  });
  function sample(id,frame,pose=[3,1,-7,0]){
    const peer=guests.add(id,'Student');
    guests.setFrame(id,frame);
    guests.update(id,pose);
    for(let n=0;n<6;n++)guests.tick(1/60);
    return peer;
  }
  return {scene,guests,sample};
}

const courts={tableTennis:tableTennisMatch,padel:padelMatch,volleyball:volleyballMatch};
test('each match stays within the spectator budget through serves, rallies and points',()=>{
  for(const [kind,start] of Object.entries(courts)){
    const match=start(rng(1)),keys=new Set();
    let swing=false;
    for(let i=0;i<1200;i++){
      if(i%11===0){
        if(match.hit)match.hit();
        else match.press('Space');
      }
      if(i%11===6)match.release?.('Space');
      match.update(1/60,keys);
      const frame=spectatorFrame({kind,match});
      assert.ok(frame&&validFrame(frame),kind+' '+match.state.phase);
      assert.ok(JSON.stringify(frame).length<=480);
      swing||=frame[header+4]!==0;
    }
    assert.ok(swing,kind+' includes a visible stroke');
  }
});

test('invalid or oversized data cannot create actors, poses or arbitrary props',()=>{
  assert.equal(validFrame(null),true);
  for(const bad of [undefined,true,{},[],[0],[1,-1],[1,4],[2,0,0,-1],[2,4,1.2,7],
    [2,exercises.length,0,0],[3,0],[4,1],[5,2],[6,0,0,1,0,0,0,1,0],[7,NaN,1,1,1,1,1],
    [8,1,1,1,1,Infinity,1],Array(80).fill(0)])assert.equal(validFrame(bad),false);
  const a=spectatorFrame({kind:'padel',match:padelMatch()});
  for(const [index,value] of [[1,1],[2,4],[4,2],[5,-2401],[header,801],[header+4,50]]){
    const bad=a.slice();
    bad[index]=value;
    assert.equal(validFrame(bad),false);
  }
  assert.equal(spectatorFrame({kind:'padel',match:null}),null);
  assert.equal(spectatorFrame({kind:'padel',match:{state:{phase:'waiting'}}}),null);
});

test('all seat types snap to the real chair, bend knees and let go on exit',t=>{
  const {sample,guests}=watch(t);
  const {root,avatar}=sample('a',null);
  const hips=avatar.rig.children[0],standing=hips.position.y;
  for(const [id,activity] of seats.entries()){
    assert.equal(sampleActivity({activity}),'seat');
    const frame=spectatorFrame({kind:activity});
    assert.deepEqual(frame,[sceneType.seat,id]);
    guests.update('a',[id,1,-4,Math.PI]);
    guests.setFrame('a',frame);
    guests.tick(1/60);
    assert.equal(root.position.x,id);
    assert.ok(hips.position.y<standing-.6);
    assert.equal(avatar.rig.getObjectByName('leftShoe').parent.rotation.x,activity==='stool'?-1.97:-1.42);
  }
  guests.setFrame('a',null);
  guests.tick(.1);
  assert.ok(hips.position.y>.8);
});

test('a late station pose resolves the right exercise once, including after moving to another rail',t=>{
  let lookups=0;
  const {sample,guests}=watch(t,{workoutAt(id,point){
    lookups++;
    assert.equal(id,'dips');
    if(point.x>0)return {id,point:point.clone(),yaw:0};
  }});
  const frame=spectatorFrame({kind:'workout',station:{id:'dips'},elapsed:0,phase:.1});
  const peer=sample('a',frame,[0,0,-3,0]);
  assert.equal(lookups,1);
  assert.ok(!peer.view);
  guests.update('a',[1,0,-3,0]);
  guests.tick(.1);
  assert.equal(lookups,2);
  assert.ok(peer.view);
  const hips=peer.avatar.rig.children[0],first=hips.position.y;
  guests.setFrame('a',[sceneType.workout,exercises.indexOf('dips'),0,480]);
  guests.tick(.1);
  assert.equal(lookups,2);
  assert.ok(Math.abs(hips.position.y-first)>.1);
  guests.update('a',[1.64,0,-3,0]);
  guests.tick(.1);
  assert.equal(lookups,3);
  guests.setFrame('a',null);
  assert.ok(!peer.view);
});

test('solo spectators see the real opponents, racket swings and ball at rotated court positions',t=>{
  const {sample,guests}=watch(t);
  for(const [kind,start] of Object.entries(courts)){
    const match=start(rng(2)),frame=spectatorFrame({kind,match});
    const {root}=sample('a',frame,[3,1,-7,Math.PI/2]);
    const court=root.getObjectByName('Guest court'),ball=court.getObjectByName('Guest ball');
    const cpus=court.children.filter(c=>c.isGroup);
    assert.equal(cpus.length,match.players.length-1);
    const [a,b]=match.players;
    const point=cpus[0].getWorldPosition(new T.Vector3());
    assert.ok(Math.abs(point.x-3-(b.z-a.z))<.011);
    assert.ok(Math.abs(point.z+7+(b.x-a.x))<.011);
    const bat=kind==='tableTennis'?'Table tennis bat':'Padel racket';
    if(kind!=='volleyball')assert.ok(root.getObjectByName(bat));
    const first=ball.position.z;
    const next=frame.slice();
    next[7]+=100;
    guests.setFrame('a',next);
    guests.tick(.05);
    assert.ok(Math.abs(ball.position.z-first-.5)<.001);
    guests.tick(.05);
    assert.ok(Math.abs(ball.position.z-first-1)<.001);
    root.updateMatrixWorld();
    root.traverse(part=>assert.ok(part.matrixWorld.elements.every(Number.isFinite),part.name));
    guests.setFrame('a',null);
    assert.equal(root.getObjectByName(bat),undefined);
    assert.equal(root.getObjectByName('Guest court'),undefined);
  }
});

test('online pairs present a single ball and neither human gets a CPU double',t=>{
  const {scene,sample,guests}=watch(t);
  for(const kind of ['tableTennis','padel']){
    const activity={kind,match:courts[kind](),opponent:'other'};
    const first=sample('a',spectatorFrame({...activity,side:0}));
    const second=sample('b',spectatorFrame({...activity,side:1}));
    function count(){
      return scene.children.map(root=>root.getObjectByName('Guest court')).filter(Boolean)
        .flatMap(court=>court.children);
    }
    assert.equal(count().filter(c=>c.isGroup).length,kind==='padel'?2:0);
    assert.equal(count().filter(c=>c.name==='Guest ball').length,1);
    assert.ok(first.root.visible&&second.root.visible);
    guests.hideGuest('a',true);
    assert.equal(count().length,0);
    guests.hideGuest('a',false);
    guests.clear();
  }
});

test('offscreen courts defer CPU builds and re-enter with the latest sample',t=>{
  const camera=new T.PerspectiveCamera(65,1,.1,100);
  const {sample,guests}=watch(t,null,camera);
  const match=padelMatch(),frame=spectatorFrame({kind:'padel',match});
  const {root}=sample('a',frame,[0,0,55,0]);
  assert.equal(root.getObjectByName('Guest court'),undefined);
  camera.rotation.y=Math.PI;
  guests.tick(.01);
  assert.ok(root.getObjectByName('Guest ball'));
  guests.remove('a');
  assert.equal(root.getObjectByName('Guest ball'),undefined);
});

test('spectators watch the shot and burst even after the shooter can move',t=>{
  const {sample}=watch(t);
  const pos=new T.Vector3(3,1,-7),point=new T.Vector3(5,4,-5);
  const shot={point,spin:1,yaw:.25,burst:-.1,scored:true};
  const {root}=sample('a',spectatorFrame(null,{shot},null,pos),[3,1,-7,.6]);
  const [ball,burst]=root.getObjectByName('Basketball').children;
  assert.ok(ball.visible&&!burst.visible);
  assert.ok(ball.getWorldPosition(new T.Vector3()).distanceTo(point)<.01);
  shot.burst=.08;
  sample('a',spectatorFrame(null,{shot},null,pos));
  assert.ok(!ball.visible&&burst.visible);
  sample('a',null);
  assert.equal(root.getObjectByName('Basketball'),undefined);
});

test('the CPU race car shares its shell and wheels and leaves with the driver',t=>{
  const geometry=new T.BoxGeometry(),paint=new T.MeshBasicMaterial();
  const rival={geometry,detail:{layout:{length:2,radius:.3,axle:1.38},spokes:geometry}};
  const {sample,guests}=watch(t,{rideLibrary:{raceCars:()=>({rival,paint})}});
  const cpu={pose:{x:4,z:-3,yaw:.1},speed:13,distance:0,finish:null};
  const frame=spectatorFrame(null,null,{cpu,pace:{}},new T.Vector3(3,1,-7),()=>1);
  const {root}=sample('a',frame,[3,1,-7,.7]);
  const car=root.getObjectByName('Guest CPU race car');
  assert.equal(car.geometry,geometry);
  assert.equal(car.children.filter(o=>o.rotation.z<0).length,4);
  assert.ok(car.getWorldPosition(new T.Vector3()).distanceTo(new T.Vector3(4,1.046,-3))<.01);
  guests.remove('a');
  assert.equal(car.parent,null);
  geometry.dispose();paint.dispose();
});

test('nearby solo sprints include a rival, online and distant races skip it',t=>{
  const {sample}=watch(t);
  const race=sprintMatch(),pose=race.cpu.pose,pos=new T.Vector3(pose.x+1,1,pose.z);
  const frame=()=>spectatorFrame(null,null,race,pos,()=>1);
  const {root}=sample('a',frame());
  assert.equal(root.children.filter(c=>c.isGroup).length,2);
  pos.z+=100;
  assert.equal(frame(),null);
  pos.z-=100;
  race.pace={online:true};
  assert.equal(frame(),null);
});
