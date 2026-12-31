import * as T from 'three';
import {createAvatar} from './avatar.js';
import {looks} from './appearance.js';
import {padelPlayer} from './padel-avatar.js';
import {ballRadius} from './padel-physics.js';
import {courtSurface} from './landmarks/padel-plan.js';

export const colours=[0xffc742,0x60e4e4,0xff794f,0xff794f];
export const uniforms=[
  {...looks[4].style,top:'#35cbbb',bottom:'#193451'},
  {...looks[10].style,hair:'Ponytail',top:'#f86744',bottom:'#222a40'},
  {...looks[6].style,top:'#eb5333',bottom:'#222a40'}
].map(style=>({...style,shoes:'Runners',pants:'Shorts',jacket:'Polo',bag:'None',wrist:'Sport band'}));

export function padelView(court,avatar,camera,pos,st,buildings,match,rivalStyle,side=0){
  const {players,ball}=match,scene=avatar.rig.parent;
  // Both cameras see the same four outfits and rackets from opposite ends.
  const athletes=[avatar,createAvatar(uniforms[side*2]),createAvatar(rivalStyle??uniforms[1]),
    createAvatar(uniforms[2-side*2])];
  const bats=athletes.map((a,i)=>padelPlayer(a,colours[i^(side*2)]));
  const root=new T.Group();
  root.name='Padel match';
  scene.add(root);
  for(const a of athletes.slice(1))root.add(a.rig);
  const previous={yaw:st.yaw,camYaw:st.camYaw,camPitch:st.camPitch,camDist:st.camDist};
  const fov=camera.fov,visible=avatar.rig.visible;
  avatar.rig.visible=true;
  const marks=new T.Group();
  root.add(marks);
  function mark(geometry,options){
    const mesh=new T.Mesh(geometry,new T.MeshBasicMaterial(options));
    marks.add(mesh);
    return mesh;
  }
  const ring=(r,w,color)=>mark(new T.RingGeometry(r-w,r,56).rotateX(-Math.PI/2),{color});
  const select=ring(.47,.046,colours[0]);
  const aim=ring(.39,.065,0xffffff),centre=ring(.094,.094,0xffffff);
  const bounce=ring(.3,.045,0xe7ff65);
  const shadow=(r,opacity)=>mark(new T.CircleGeometry(r,24).rotateX(-Math.PI/2),
    {color:0x08142d,transparent:true,opacity,depthWrite:false});
  const feet=athletes.slice(1).map(()=>shadow(.36,.35));
  const shade=shadow(.108,.65);
  const sphere=mark(new T.SphereGeometry(ballRadius,20,14),{color:0xe7ff22});
  // A dark edge keeps the ball legible against both pale sky and white tape.
  const edge=mark(new T.SphereGeometry(ballRadius*1.19,20,14),{color:0x35420a,side:T.BackSide});
  const trail=Array.from({length:5},(_,i)=>mark(new T.SphereGeometry(ballRadius,8,6),
    {color:0xe6ff6d,transparent:true,opacity:.36-.062*i,depthWrite:false}));
  const hand=new T.Vector3();
  let yaw,c,s,wall,pan=0;
  const level=(x,z)=>courtSurface+(buildings.shift?.(x,z)??0);
  function world(out,x,y,z){
    const X=court.x+c*x+s*z,Z=court.z-s*x+c*z;
    return out.set(X,level(X,Z)+y,Z);
  }
  function place(mesh,x,z,h=.026){world(mesh.position,x,h,z)}

  function update(dt,state){
    const {time,phase,server,end,aimX,aimZ,windup}=state;
    yaw=court.yaw+(end===1?0:Math.PI);
    c=Math.cos(yaw);s=Math.sin(yaw);
    const near=buildings.padelEnds[end===1?court.number:court.number-1];
    if(wall!==near){
      if(wall)wall.visible=true;
      wall=near;wall.visible=false;
    }
    const ready=phase==='ready',live=phase==='live',playing=ready||live||phase==='drop';
    for(const [i,p] of players.entries()){
      const {x,z,vx,vz,side}=p,rig=athletes[i].rig;
      const swing=windup?.index===i?windup:p.swing;
      world(rig.position,x,0,z);
      rig.rotation.set(0,yaw+(side===1?0:Math.PI),0);
      if(i===0){
        st.yaw=yaw;st.camYaw=yaw;
        pos.copy(rig.position);
        place(select,x,z);
      }else place(feet[i-1],x,z);
      bats[i].pose({dt,time,side,ball,dx:side*(ball.x-x),dz:side*(ball.z-z),
        speed:Math.hypot(vx,vz),vx:vx*side,vz:vz*side,serve:ready&&server===i,
        swing:swing&&{...swing,x:side*(swing.x-x),z:side*(swing.z-z)}});
    }
    if(ready){
      bats[server].leftHand(hand);
      const dx=hand.x-court.x,dz=hand.z-court.z;
      ball.x=c*dx-s*dz;
      ball.z=s*dx+c*dz;
      ball.y=hand.y-level(hand.x,hand.z);
    }
    const serving=!live&&server===0;
    aim.visible=centre.visible=playing&&(serving||live&&ball.side<0&&state.receiver!==1);
    if(aim.visible){
      const bad=serving&&(aimX*players[0].lane>0||aimZ< -6.95);
      aim.material.color.setHex(bad?0xff6644:0xffffff);
      place(aim,aimX,aimZ);
      place(centre,aimX,aimZ);
    }
    bounce.visible=!!state.bounce;
    if(bounce.visible)place(bounce,state.bounce.x,state.bounce.z);
    sphere.visible=edge.visible=shade.visible=!ball.out||state.elapsed<.25;
    place(shade,ball.x,ball.z,.016);
    shade.material.opacity=.68/(1+ball.y*.44);
    shade.scale.setScalar(1+ball.y*.19);
    world(sphere.position,ball.x,ball.y,ball.z);
    edge.position.copy(sphere.position);
    // Follow laterally without spinning around on each stroke. A wider
    // vertical field on narrow displays fits both back corners in view.
    const ratio=Math.max(1,1.23/camera.aspect);
    const lens=2*Math.atan(.495*ratio)*180/Math.PI;
    if(Math.abs(camera.fov-lens)>.01){
      camera.fov=lens;camera.updateProjectionMatrix();
    }
    pan=T.MathUtils.damp(pan,players[0].x*.18+ball.x*.085,3.6,dt);
    const distance=15.5;
    camera.position.set(court.x+c*pan+s*distance,level(court.x,court.z)+8,court.z-s*pan+c*distance);
    camera.rotation.set(-.61,yaw+.046*pan,0,'YXZ');
    // Keep a regulation collision radius while giving the far ball a
    // minimum screen size. A short, fading streak follows fast strokes.
    const scale=Math.max(1,sphere.position.distanceTo(camera.position)*.093*ratio);
    sphere.scale.setScalar(scale);edge.scale.copy(sphere.scale);
    for(const [i,bead] of trail.entries()){
      bead.visible=live&&Math.hypot(ball.vx,ball.vy,ball.vz)>6;
      if(!bead.visible)continue;
      const t=Math.min((i+1)*.005,state.elapsed);
      world(bead.position,ball.x-ball.vx*t,ball.y-ball.vy*t,ball.z-ball.vz*t);
      bead.scale.setScalar(scale*(.93-.16*i));
    }
  }
  function removeCourt(){
    if(wall)wall.visible=true;
    root.removeFromParent();
    for(const bat of bats)bat.dispose();
    for(const a of athletes.slice(1))a.dispose();
    for(const obj of marks.children){
      obj.geometry.dispose();
      obj.material.dispose();
    }
  }

  // On match point keep the last rendered end, even if the score would
  // switch ends for the next serve. Only the other three players fade.
  function finish(){
    const origin=camera.position.clone(),target=new T.Vector3();
    const focus=camera.getWorldDirection(new T.Vector3())
      .multiplyScalar(origin.distanceTo(pos)).add(origin);
    bats.shift().dispose();
    // The normal peer renderer resumes as soon as a shared match ends.
    if(match.receive)athletes[2].rig.visible=feet[1].visible=false;
    // A straight chase view can land inside the glass at the baseline.
    // Swing toward the centre of the court just enough to clear it.
    const {x,z}=players[0];
    const angle=Math.acos(T.MathUtils.clamp((9.55-z)/st.camDist,0,1));
    st.camYaw=yaw+(x>0?-angle:angle);
    st.camPitch=-.25;
    st.firstPerson=false;

    // Avatar geometry shares its material with the local player and
    // students elsewhere. Fade a private copy and leave the original alone.
    const copies=new Map(),opacity=new Map();
    root.traverse(node=>{
      if(!node.isMesh)return;
      const base=node.material;
      if(node.parent!==marks){
        if(!copies.has(base))copies.set(base,base.clone());
        node.material=copies.get(base);
      }
      node.material.transparent=true;
      opacity.set(node.material,base.opacity);
    });
    return t=>{
      if(t>=1){
        removeCourt();
        for(const material of copies.values())material.dispose();
        return;
      }
      const fade=1-T.MathUtils.smoothstep(t,0,.82);
      for(const [material,alpha] of opacity)material.opacity=alpha*fade;

      // The ordinary follow camera has already done its wall test this
      // frame. Blend toward its live pivot so movement works throughout.
      const mix=T.MathUtils.smootherstep(t,0,1);
      camera.getWorldDirection(target).multiplyScalar(st.camDist).add(camera.position);
      camera.position.lerp(origin,1-mix);
      camera.lookAt(target.lerp(focus,1-mix));
    };
  }
  function dispose(){
    removeCourt();
    Object.assign(st,previous);
    avatar.rig.rotation.set(0,st.yaw,0);
    avatar.rig.visible=visible;
    camera.fov=fov;
    camera.updateProjectionMatrix();
  }
  return {update,finish,dispose};
}
