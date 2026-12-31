import * as T from 'three';
import {createAvatar} from './avatar.js';
import {looks} from './appearance.js';
import {padelPlayer} from './padel-avatar.js';
import {ballRadius} from './table-tennis-match.js';

export const rivalStyle={...looks[4].style,top:'#df4834',bottom:'#193451',
  shoes:'Runners',pants:'Shorts',jacket:'Polo',bag:'None',wrist:'Sport band'};

export function tableTennisView(table,avatar,camera,pos,st,buildings,{state,players,ball},opponentStyle){
  const {yaw,x,z}=table;
  const height=table.top+(buildings.shift?.(x,z)??0);
  // The campus mesh follows the survey even across a single table. Apply
  // that same grade to contacts and markers so they never sink into it.
  function grade(u,v){
    return table.top+(buildings.shift?.(...table.xy(u,v))??0)-height;
  }
  const rival=createAvatar(opponentStyle??rivalStyle);
  const athletes=[avatar,rival],bats=athletes.map(a=>padelPlayer(a,0x193451,true));
  const root=new T.Group();
  root.name='Table tennis match';
  avatar.rig.parent.add(root);
  root.add(rival.rig);
  const previous={yaw:st.yaw,camYaw:st.camYaw},visible=avatar.rig.visible,fov=camera.fov;
  avatar.rig.visible=true;
  st.yaw=st.camYaw=yaw;
  // Only the tabletop graphics use local coordinates. The avatars stay
  // in world space so their hand targets also work with custom characters.
  const kit=new T.Group();
  root.add(kit);
  kit.position.set(x,height,z);
  kit.rotation.y=yaw;
  function mark(shape,color,options){
    const mesh=new T.Mesh(shape,new T.MeshBasicMaterial({color,...options}));
    kit.add(mesh);
    return mesh;
  }
  const disc=(r,hue,opacity)=>mark(new T.CircleGeometry(r,28).rotateX(-Math.PI/2),
    hue,{transparent:true,opacity,depthWrite:false});
  const ring=(r,w,hue)=>mark(new T.RingGeometry(r-w,r,48).rotateX(-Math.PI/2),hue);
  const target=ring(.094,.016,0xffed82),dot=disc(.018,0xffed82,1);
  const landing=ring(.072,.012,0x82ffff),shadow=disc(.037,0x0a1a36,.5),feet=disc(.31,0x091531,.3);
  const sphere=mark(new T.SphereGeometry(ballRadius,22,14),0xfff8c9);
  const outline=mark(new T.SphereGeometry(ballRadius*1.19,22,14),0x573414,{side:T.BackSide});
  const tail=Array.from({length:5},(_,i)=>mark(new T.SphereGeometry(ballRadius,10,7),
    0xffc842,{transparent:true,opacity:.52-.095*i,depthWrite:false}));
  const hand=new T.Vector3();
  function update(dt){
    const {time,phase,server,receiver,aimX,depth,bounce}=state;
    const ready=phase==='ready',live=phase==='live';
    avatar.rig.visible=true;
    for(const [i,p] of players.entries()){
      const {side,swing,vx}=p,rig=athletes[i].rig;
      const [u,v]=table.xy(p.x,p.z);
      rig.position.set(u,table.top-.76+(buildings.shift?.(u,v)??0),v);
      rig.rotation.set(0,yaw+(side===1?0:Math.PI),0);
      if(!i)pos.copy(rig.position);
      else feet.position.set(p.x,rig.position.y-height+.021,p.z);
      const rise=height-rig.position.y;
      bats[i].pose({dt,time,dx:(ball.x-p.x)*side,dz:(ball.z-p.z)*side,ball:{y:ball.y+rise+grade(ball.x,ball.z)},
        speed:Math.abs(vx),vx:vx*side,vz:0,serve:ready&&server===i,
        swing:swing&&{...swing,x:(swing.x-p.x)*side,y:swing.y+rise+grade(swing.x,swing.z),z:(swing.z-p.z)*side}});
    }
    if(ready){
      bats[server].leftHand(hand);
      kit.worldToLocal(hand);
      ball.x=hand.x;ball.y=hand.y-grade(hand.x,hand.z);ball.z=hand.z;
    }
    target.visible=dot.visible=live||ready||phase==='toss';
    target.position.set(aimX,grade(aimX,-depth)+.016,-depth);
    dot.position.copy(target.position);
    landing.visible=live&&receiver===0&&!state.ownBounce&&!!bounce&&Math.abs(bounce.x)<.76;
    if(landing.visible)landing.position.set(bounce.x,grade(bounce.x,bounce.z)+.014,bounce.z);
    shadow.visible=Math.abs(ball.z)<1.37&&Math.abs(ball.x)<.76&&ball.y>0;
    const floor=grade(ball.x,ball.z);
    shadow.position.set(ball.x,floor+.012,ball.z);
    shadow.material.opacity=.62/(1+ball.y*3);
    // A fixed elevated view keeps the aim direction stable on fast rallies.
    const ratio=Math.max(1,1.04/camera.aspect);
    const lens=2*Math.atan(.364*ratio)*180/Math.PI;
    if(camera.fov!==lens){camera.fov=lens;camera.updateProjectionMatrix()}
    const distance=4.14,lift=3.14;
    const [cx,cz]=table.xy(0,distance);
    camera.position.set(cx,height+lift,cz);
    camera.rotation.set(-.67,yaw,0,'YXZ');
    const scale=ratio*Math.max(1,Math.hypot(distance-ball.z,lift-ball.y)*.228);
    sphere.visible=outline.visible=phase!=='over'&&(phase!=='point'||state.elapsed<.29);
    sphere.position.set(ball.x,floor+ball.y,ball.z);
    outline.position.copy(sphere.position);
    sphere.scale.setScalar(scale);outline.scale.copy(sphere.scale);
    for(const [i,bead] of tail.entries()){
      bead.visible=live;
      const t=Math.min((i+1)*.008,state.elapsed);
      bead.position.set(ball.x-ball.vx*t,floor+ball.y-ball.vy*t,ball.z-ball.vz*t);
      bead.scale.setScalar(scale*(.87-.145*i));
    }
  }
  function dispose(){
    root.removeFromParent();
    for(const bat of bats)bat.dispose();
    rival.dispose();
    for(const mesh of kit.children){
      mesh.geometry.dispose();
      mesh.material.dispose();
    }
    Object.assign(st,previous);
    avatar.rig.rotation.set(0,st.yaw,0);
    avatar.rig.visible=visible;
    camera.fov=fov;
    camera.updateProjectionMatrix();
  }
  return {update,dispose};
}
