import * as T from 'three';
import {clock,gateRadius} from './race-match.js';
import {createAvatar} from './avatar.js';
import {runStride} from './gait.js';
import {topSpeed} from './sprint-match.js';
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

function cpuBadge(width){
  return sign(canvasMap(192,96,c=>{
    c.fillStyle='#0f213c';c.beginPath();c.roundRect(4,4,184,66,12);c.fill();
    c.lineWidth=6;c.strokeStyle='#54d5ff';c.stroke();
    c.fillStyle='#54d5ff';c.beginPath();c.moveTo(73,70);c.lineTo(119,70);c.lineTo(96,95);c.fill();
    c.font='bold 48px sans-serif';c.fillStyle='white';c.textAlign='center';c.fillText('CPU',96,55);
  }),width,width/2);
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
  const badge=cpuBadge(1.24);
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

export const runnerStyle={skin:'#935638',hair:'Fade',bag:'None',jacket:'Track top',top:'#008cd6',
  sleeves:'#e3f6ff',pants:'Shorts',bottom:'#152943',shoes:'Runners',shoeTrim:'#00b7f4',wrist:'Sport band'};

function sprinter(shadow){
  const root=new T.Group();
  let runner,badge;
  function createRival(){
    runner=createAvatar(runnerStyle);
    badge=cpuBadge(.46);
    const contact=shadow.clone();
    contact.visible=true;
    contact.position.y=.052;
    contact.scale.setScalar(1);
    runner.rig.add(badge,contact);
    root.add(runner.rig);
  }
  const splits=[25,50,75].map(m=>{
    const map=canvasMap(192,104,c=>{
      c.fillStyle='#10223a';c.fillRect(0,0,192,104);
      c.fillStyle='#ffcc43';c.fillRect(0,0,192,10);
      c.font='italic bold 66px sans-serif';c.textAlign='center';
      c.fillStyle='white';c.fillText(m+' m',96,80);
    });
    const marker=new T.Mesh(new T.PlaneGeometry(.62,.34),new T.MeshBasicMaterial({map}));
    root.add(marker);
    return {m,marker};
  });
  let last=null;
  function run(race,heightAt,dt){
    const {cpu,track}=race;
    if(last!==track){
      last=track;
      for(const {m,marker} of splits){
        const {x,z,yaw}=track.pose(m,2.52);
        marker.position.set(x,heightAt(x,z)+.19,z);
        marker.rotation.set(-.22,yaw,0,'YXZ');
      }
    }
    // The guest avatar already draws the other online runner.
    if(race.pace.online){
      if(runner)runner.rig.visible=false;
      return;
    }
    if(!runner)createRival();
    const {x,z,yaw}=cpu.pose;
    const lead=cpu.distance-race.distance;
    runner.rig.visible=lead> -6;
    runner.rig.position.set(x,heightAt(x,z),z);
    runner.rig.rotation.y=yaw;
    const size=lead<0?Math.max(0,.46+.1*lead):Math.max(.46,(lead+4)*.052);
    badge.scale.set(size,size/2,1);
    badge.position.y=1.96+size/4;
    runner.pose(dt,(cpu.distance/runStride+.5)%1,Math.min(1,cpu.speed/3.45),cpu.speed>.1);
  }
  return {root,run};
}

// Map along the semicircle so the chequers stay square and the glow
// fades across the width of the arc, including at the road surface.
function arc(inner,outer,repeats=1){
  const n=96,geometry=new T.RingGeometry(inner,outer,n,1,0,Math.PI);
  const uv=geometry.attributes.uv;
  for(let i=0;i<=n;i++){
    uv.setXY(i,repeats*i/n,0);
    uv.setXY(i+n+1,repeats*i/n,1);
  }
  return geometry;
}

function carGate(glow,flag){
  const root=new T.Group();
  const edge=new T.MeshBasicMaterial({side:T.DoubleSide});
  const halo=new T.MeshBasicMaterial({map:glow,transparent:true,depthWrite:false,side:T.DoubleSide,
    polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1});
  const core=new T.MeshBasicMaterial();
  const finish=new T.Mesh(arc(gateRadius-.76,gateRadius-.12,3),new T.MeshBasicMaterial({map:flag,side:T.DoubleSide}));
  root.add(new T.Mesh(arc(gateRadius-1.3,gateRadius+1.3),halo),
    new T.Mesh(arc(gateRadius-.12,gateRadius+.12),edge),
    new T.Mesh(new T.TorusGeometry(gateRadius,.066,8,96,Math.PI),core),finish);
  function setFinish(final){
    finish.visible=final;
    edge.color.setHex(final?0x17eab2:0xffaf07);
    halo.color.setHex(final?0x64ffcd:gold);
    core.color.setHex(final?0xd6fff7:0xfff8ce);
  }
  return {root,setFinish};
}

function sprintGate(glow,flag){
  const gate=new T.Group();
  gate.scale.set(.4,.61,1);
  const pillar=new T.MeshBasicMaterial({map:glow,color:0x64ffcd,transparent:true,depthWrite:false,side:T.DoubleSide});
  const bright=new T.MeshBasicMaterial({color:0x64ffcd});
  for(const side of [-1,1]){
    const beam=new T.Mesh(new T.PlaneGeometry(5.55,2.05).rotateZ(Math.PI/2),pillar);
    beam.position.set(side*3.9,2.43,0);
    const post=new T.Mesh(new T.BoxGeometry(.082,5.55,.082),bright);
    post.position.copy(beam.position);
    gate.add(beam,post);
  }
  const top=new T.Mesh(new T.BoxGeometry(7.88,.097,.097),bright);
  top.position.y=5.18;gate.add(top);
  const finish=new T.Mesh(new T.PlaneGeometry(7.8,.975),new T.MeshBasicMaterial({map:flag,side:T.DoubleSide}));
  finish.position.y=4.65;gate.add(finish);
  return gate;
}

function checkpoints(){
  const gate=new T.Group();
  const glow=canvasMap(128,128,c=>{
    const g=c.createLinearGradient(0,0,0,128);
    for(const [t,a] of [[0,0],[.32,.21],[.48,.93],[.52,.93],[.68,.21],[1,0]])
      g.addColorStop(t,'rgba(255,255,255,'+a+')');
    c.fillStyle=g;c.fillRect(0,0,128,128);
  });
  const flag=canvasMap(768,96,c=>{
    c.fillStyle='white';c.fillRect(0,0,768,96);c.fillStyle='#0b1628';
    for(let i=0;i<24;i++)for(let j=0;j<3;j++)if((i+j)%2===0)c.fillRect(i*32,j*32,32,32);
  });
  flag.wrapS=T.RepeatWrapping;
  const arch=carGate(glow,flag),foot=sprintGate(glow,flag);
  gate.add(arch.root,foot);
  const arrow=new T.Shape();
  arrow.moveTo(0,-1);arrow.lineTo(1.06,.04);arrow.lineTo(1.06,.72);
  arrow.lineTo(0,-.23);arrow.lineTo(-1.06,.72);arrow.lineTo(-1.06,.04);
  const geometry=new T.ShapeGeometry(arrow).rotateX(Math.PI/2);
  const pool=new T.PlaneGeometry(4,4).rotateX(-Math.PI/2);
  const light=canvasMap(256,256,c=>{
    // Only the blurred light falls on the texture. The solid arrow is a mesh.
    c.translate(-128,128);c.scale(64,64);c.shadowOffsetX=256;
    c.beginPath();
    for(const p of arrow.getPoints())c.lineTo(p.x,p.y);
    c.closePath();
    c.fillStyle=c.shadowColor='white';
    for(const blur of [32,22,12]){c.shadowBlur=blur;c.fill()}
  });
  const markers=new T.Group();
  const ink=new T.MeshBasicMaterial({color:0x16243a,side:T.DoubleSide});
  const base=new T.Color(gold),peak=new T.Color(0xfffce2);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  for(let i=0;i<8;i++){
    const marker=new T.Mesh(geometry,ink);
    const face=new T.Mesh(geometry,new T.MeshBasicMaterial({color:gold,side:T.DoubleSide}));
    face.scale.set(.86,1,.77);face.position.y=.017;
    const halo=new T.Mesh(pool,new T.MeshBasicMaterial({map:light,color:0xffb112,transparent:true,
      blending:T.AdditiveBlending,depthWrite:false}));
    halo.position.y=.008;
    marker.add(face,halo);markers.add(marker);
  }
  let last=null;
  function draw(race,heightAt){
    const {track,passed,distance}=race;
    const target=track.gates[passed];
    const sprint=race.kind==='sprint';
    gate.visible=!!target;
    markers.visible=!sprint;
    if(target&&last!==target){
      last=target;
      gate.position.set(target.x,heightAt(target.x,target.z),target.z);
      gate.rotation.y=target.yaw;
      foot.visible=sprint;
      arch.root.visible=!sprint;
      if(!sprint)arch.setFinish(passed===track.gates.length-1);
    }
    if(sprint)return;
    // Use fixed stations for the pulse phase too, so the light travels
    // down the route without jumping when a marker is recycled.
    const start=Math.floor(distance/9)*9;
    for(const [i,marker] of markers.children.entries()){
      const d=start+i*9;
      marker.visible=d<track.length;
      if(!marker.visible)continue;
      const [face,halo]=marker.children;
      const pulse=reduced.matches ? .35 : (.5+.5*Math.cos(2*Math.PI*(race.time-d/36)))**2;
      face.material.color.lerpColors(base,peak,pulse);
      halo.material.opacity=.16+.84*pulse;
      halo.scale.setScalar(1+.20*pulse);
      if(marker.userData.station===d&&marker.userData.track===track)continue;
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
  const sprint=race.kind==='sprint';
  set('race-title',sprint?track.name+'  ·  '+race.pace.name:track.name);
  set('race-place',race.waiting?'–':race.first?'1':'2');
  set('race-unit',sprint?'Distance':'Gate');
  set('race-gate',String(sprint?Math.floor(distance):passed));
  set('race-count',sprint?' m':' / '+track.gates.length);
  set('race-clock',clock(time));
  $('race-progress').style.width=(100*distance/track.length)+'%';
  $('cpu-progress').style.left=(100*cpu.distance/track.length)+'%';
  const gap=distance-cpu.distance;
  const rival=race.pace.online?race.pace.name:'CPU';
  set('race-gap',race.waiting?'Choose the same course to join':cpu.finish!==null?rival+' finished  ·  '+clock(cpu.finish):
    Math.abs(gap)<1?(race.pace.online?'Rival  ·  '+rival:'Side by side'):
      Math.round(Math.abs(gap))+' m '+(gap>0?'ahead of ':'behind ')+rival);
  const call=$('race-call'),meter=$('sprint-meter');
  call.hidden=sprint;
  meter.hidden=!sprint;
  if(sprint){
    set('sprint-speed',race.speed.toFixed(1));
    meter.classList.toggle('pressed',time-race.lastTap<.09);
    meter.style.setProperty('--speed',race.speed/topSpeed);
  }else{
    const turn=track.turns.find(t=>t.at>distance-3);
    const metres=Math.max(0,Math.ceil((turn?.at??track.length)-distance));
    call.firstElementChild.textContent=!turn?'⚑':turn.left?'↰':'↱';
    call.lastElementChild.textContent=(turn?.street??'Finish')+'  ·  '+(metres>4?metres+' m':'Now');
    call.classList.toggle('near',metres<45);
  }
  const signal=$('race-signal');
  const message=race.signal||(time<0?String(Math.ceil(-time)):time<.84?'GO!':
    race.offCourse?'Off course  ·  R to recover':race.wrongWay?'Wrong way  ·  R to recover':'');
  if(signal.textContent!==message){
    signal.classList.toggle('warning',!!race.signal||time>=.84);
    signal.style.backgroundColor=race.waiting?'var(--shell)':'';
    signal.textContent=message;
    signal.getAnimations().forEach(a=>a.cancel());
    if(message&&!race.signal&&time<.84&&!matchMedia('(prefers-reduced-motion: reduce)').matches)
      signal.animate([{transform:'scale(1.4)',opacity:.3},{transform:'scale(1)',opacity:1}],{duration:170});
  }
}

export function raceView(scene,cars,heightAt,shadow){
  const root=new T.Group();
  scene.add(root);
  let rival,course,runner;
  function update(race,player,dt){
    if(root.visible!==!!race){
      $('race-hud').hidden=!race;
      root.visible=!!race;
    }
    if(!race)return;
    const sprint=race.kind==='sprint';
    if(!course){
      course=checkpoints();
      root.add(course.gate,course.markers);
    }
    if(sprint&&!runner){
      runner=sprinter(shadow);
      root.add(runner.root);
    }
    if(!sprint&&!race.pace.online&&!rival){
      rival=opponent(cars());
      root.add(rival.model);
    }
    if(runner)runner.root.visible=sprint;
    if(rival&&(sprint||race.pace.online))rival.model.visible=false;
    if(sprint)runner.run(race,heightAt,dt);
    else if(!race.pace.online)rival.drive(race.cpu,player,heightAt);
    course.draw(race,heightAt);
    display(race);
  }
  return {update};
}
