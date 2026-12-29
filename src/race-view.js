import * as T from 'three';
import {clock} from './race-match.js';
import {carDetails} from './transport.js';
import {vehicleShadow} from './vehicle-shadow.js';

const $=id=>document.getElementById(id);
const gold=0xffcd38;
function canvasMap(w,h,draw){
  const canvas=document.createElement('canvas');
  canvas.width=w;canvas.height=h;
  draw(canvas.getContext('2d'));
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  return map;
}
function sign(map,w,h){
  const sprite=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false}));
  sprite.scale.set(w,h,1);
  return sprite;
}

function opponent({paint,rival}){
  const body=new T.Group(),{length,belt,radius}=rival.detail.layout;
  // Tinted windows on the second car keep the player's cabin independent.
  const mesh=new T.Mesh(rival.geometry,paint);
  mesh.receiveShadow=true;
  body.add(mesh);
  const wheels=carDetails(T,body,paint);
  wheels.load(length,rival.detail);
  const {geometry,material}=vehicleShadow(T);
  const contact=new T.Mesh(geometry,material);
  contact.scale.set(length,1,.91);contact.position.y=.042;body.add(contact);
  const red=new T.MeshBasicMaterial({color:0xfa2322});
  for(const side of [-1,1]){
    const tail=new T.Mesh(new T.BoxGeometry(.025,.056,.41),red);
    tail.position.set(-length-.04,belt-.139,.63*side);
    const lamp=new T.Mesh(new T.BoxGeometry(.021,.03,.35),new T.MeshBasicMaterial({color:0xfffae4}));
    lamp.position.set(length+.033,.576,.64*side);
    body.add(tail,lamp);
  }
  const badge=sign(canvasMap(192,96,c=>{
    c.fillStyle='#0f213c';c.beginPath();c.roundRect(4,4,184,66,12);c.fill();
    c.lineWidth=6;c.strokeStyle='#54d5ff';c.stroke();
    c.fillStyle='#54d5ff';c.beginPath();c.moveTo(73,70);c.lineTo(119,70);c.lineTo(96,95);c.fill();
    c.font='bold 48px sans-serif';c.fillStyle='white';c.textAlign='center';c.fillText('CPU',96,55);
  }),1.24,.62);
  badge.position.y=2.14;body.add(badge);
  const model=new T.Group();
  body.rotation.y=Math.PI/2;
  model.add(body);
  function drive(cpu,player,heightAt){
    const {x,z,yaw}=cpu.pose;
    const separation=Math.hypot(player.x-x,player.z-z);
    // Non-contact racing. Keep the chase camera clear during a close pass.
    model.visible=cpu.finish===null&&separation>1.6&&separation<340;
    if(!model.visible)return;
    const c=Math.cos(yaw),s=Math.sin(yaw);
    const h=(u,v)=>heightAt(x+c*u+s*v,z-s*u+c*v);
    const front=h(0,-1.59),back=h(0,1.59);
    model.position.set(x,(front+back)/2+.046,z);
    model.rotation.set(Math.atan2(front-back,3.18),yaw,Math.atan2(h(.8,0)-h(-.8,0),1.6),'YXZ');
    wheels.roll(cpu.distance/radius);
    red.color.setHex(cpu.braking?0xff3020:0xb50c1b);
    badge.scale.setScalar(Math.min(5,Math.max(1.24,separation*.077)));
    badge.scale.y*=.5;
    badge.position.y=1.83+badge.scale.y*.5;
  }
  return {model,drive};
}

function checkpoints(){
  const gate=new T.Group();
  const glow=canvasMap(128,128,c=>{
    const g=c.createLinearGradient(0,0,128,0);
    for(const [t,a] of [[0,0],[.32,.21],[.48,.93],[.52,.93],[.68,.21],[1,0]])
      g.addColorStop(t,'rgba(255,255,255,'+a+')');
    c.fillStyle=g;c.fillRect(0,0,128,128);
  });
  const pillar=new T.MeshBasicMaterial({map:glow,color:gold,transparent:true,depthWrite:false,side:T.DoubleSide});
  const bright=new T.MeshBasicMaterial({color:gold});
  const veil=new T.MeshBasicMaterial({color:gold,transparent:true,opacity:.105,side:T.DoubleSide,depthWrite:false});
  const screen=new T.Mesh(new T.PlaneGeometry(7.8,5.4),veil);
  screen.position.y=2.5;gate.add(screen);
  for(const side of [-1,1]){
    const beam=new T.Mesh(new T.PlaneGeometry(2.05,5.55),pillar);
    beam.position.set(side*3.9,2.43,0);
    const post=new T.Mesh(new T.BoxGeometry(.082,5.55,.082),bright);
    post.position.copy(beam.position);
    gate.add(beam,post);
  }
  const top=new T.Mesh(new T.BoxGeometry(7.88,.097,.097),bright);
  top.position.y=5.18;gate.add(top);
  const flag=canvasMap(768,96,c=>{
    c.fillStyle='white';c.fillRect(0,0,768,96);c.fillStyle='#0b1628';
    for(let i=0;i<24;i++)for(let j=0;j<3;j++)if((i+j)%2===0)c.fillRect(i*32,j*32,32,32);
  });
  const finish=new T.Mesh(new T.PlaneGeometry(7.8,.975),new T.MeshBasicMaterial({map:flag,side:T.DoubleSide}));
  finish.position.y=4.65;gate.add(finish);
  const arrow=new T.Shape();
  arrow.moveTo(0,-1);arrow.lineTo(1.06,.04);arrow.lineTo(1.06,.72);
  arrow.lineTo(0,-.23);arrow.lineTo(-1.06,.72);arrow.lineTo(-1.06,.04);
  const geometry=new T.ShapeGeometry(arrow).rotateX(Math.PI/2);
  const markers=new T.Group();
  const ink=new T.MeshBasicMaterial({color:0x16243a,side:T.DoubleSide});
  const fill=new T.MeshBasicMaterial({color:gold,side:T.DoubleSide});
  for(let i=0;i<8;i++){
    const marker=new T.Mesh(geometry,ink),face=new T.Mesh(geometry,fill);
    face.scale.set(.86,1,.77);face.position.y=.017;
    marker.add(face);markers.add(marker);
  }
  let last=null;
  function draw(race,heightAt){
    const {track,passed,distance}=race;
    const target=track.gates[passed];
    gate.visible=!!target;
    if(target&&last!==target){
      last=target;
      gate.position.set(target.x,heightAt(target.x,target.z),target.z);
      gate.rotation.y=target.yaw;
      finish.visible=passed===track.gates.length-1;
      for(const mat of [pillar,bright,veil])mat.color.setHex(finish.visible?0x64ffcd:gold);
    }
    // Fixed stations, not camera-relative decals, so they pass under the car.
    const start=Math.floor(distance/9)*9;
    for(const [i,marker] of markers.children.entries()){
      const d=start+i*9;
      marker.visible=d<track.length;
      if(!marker.visible||marker.userData.station===d&&marker.userData.track===track)continue;
      marker.userData.station=d;marker.userData.track=track;
      const {x,z,yaw}=track.pose(d);
      const a=track.pose(d+1),b=track.pose(d-1);
      marker.position.set(x,heightAt(x,z)+.14,z);
      marker.rotation.set(Math.atan2(heightAt(a.x,a.z)-heightAt(b.x,b.z),2),yaw,0,'YXZ');
    }
  }
  return {gate,markers,draw};
}

function display(race){
  const {time,track,passed,cpu,distance}=race;
  const set=(id,value)=>{
    const el=$(id);
    if(el.textContent!==value)el.textContent=value;
  };
  set('race-title',track.name);
  set('race-place',race.first?'1':'2');
  set('race-gate',String(passed));
  set('race-count',' / '+track.gates.length);
  set('race-clock',clock(time));
  $('race-progress').style.width=(100*distance/track.length)+'%';
  $('cpu-progress').style.left=(100*cpu.distance/track.length)+'%';
  const gap=distance-cpu.distance;
  set('race-gap',cpu.finish!==null?'CPU finished  ·  '+clock(cpu.finish):
    Math.abs(gap)<1?'Side by side':Math.round(Math.abs(gap))+' m '+(gap>0?'ahead of CPU':'behind CPU'));
  const turn=track.turns.find(t=>t.at>distance-3);
  const call=$('race-call');
  const metres=Math.max(0,Math.ceil((turn?.at??track.length)-distance));
  call.firstElementChild.textContent=!turn?'⚑':turn.left?'↰':'↱';
  call.lastElementChild.textContent=(turn?.street??'Finish')+'  ·  '+(metres>4?metres+' m':'Now');
  call.classList.toggle('near',metres<45);
  const signal=$('race-signal');
  const message=time<0?String(Math.ceil(-time)):time<.84?'GO!':
    race.offCourse?'Off course  ·  R to recover':race.wrongWay?'Wrong way  ·  R to recover':'';
  if(signal.textContent!==message){
    signal.classList.toggle('warning',time>=.84);
    signal.textContent=message;
    signal.getAnimations().forEach(a=>a.cancel());
    if(message&&time<.84&&!matchMedia('(prefers-reduced-motion: reduce)').matches)
      signal.animate([{transform:'scale(1.4)',opacity:.3},{transform:'scale(1)',opacity:1}],{duration:170});
  }
}

export function raceView(scene,cars,heightAt){
  const root=new T.Group();
  scene.add(root);
  let rival,course;
  function update(race,player){
    if(root.visible!==!!race){
      $('race-hud').hidden=!race;
      root.visible=!!race;
    }
    if(!race)return;
    if(!rival){
      rival=opponent(cars());
      course=checkpoints();
      root.add(rival.model,course.gate,course.markers);
    }
    course.draw(race,heightAt);
    rival.drive(race.cpu,player,heightAt);
    display(race);
  }
  return {update};
}
