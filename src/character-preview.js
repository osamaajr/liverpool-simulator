import * as T from 'three';
import {createAvatar} from './avatar.js';

function studio(){
  const scene=new T.Scene();
  const key=new T.DirectionalLight(0xffeee0,2.03),rim=new T.DirectionalLight(0xd9f1ff,2.12);
  key.position.set(3,5,-4);rim.position.set(-3,3,4);
  scene.add(key,rim,new T.HemisphereLight(0xfffaff,0xffe2d7,1.84));
  return scene;
}

// Use the same geometry and lighting in the picker, the look tiles and the editor.
export function portrait(renderer,canvas,style,background=null,framing='head'){
  const avatar=createAvatar(style),scene=studio();
  if(background)scene.background=new T.Color(background);
  scene.add(avatar.rig);
  const torso=framing==='torso',h=avatar.eyeHeight*(torso?.78:1);
  const r=torso?.48:.284;
  const camera=new T.OrthographicCamera(-r,r,r,-r,.01,5);
  camera.position.set(.59,h+.09,-1.8);
  camera.lookAt(0,h,0);
  const previous=renderer.getViewport(new T.Vector4());
  const size=Math.min(164,previous.z,previous.w);
  renderer.setViewport(0,0,size,size);
  const pixels=Math.round(size*renderer.getPixelRatio());
  renderer.render(scene,camera);
  const source=renderer.domElement;
  canvas.getContext('2d').drawImage(source,0,source.height-pixels,pixels,pixels,0,0,canvas.width,canvas.height);
  renderer.setViewport(previous);
  avatar.dispose();
}

export function createPreview(stage){
  const canvas=stage.querySelector('canvas'),zoom=stage.querySelector('input');
  // One small independent context keeps the campus framebuffer and shadow maps intact.
  const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true});
  const scene=studio(),camera=new T.OrthographicCamera(-1,1,1,-1,.01,20);
  const spin=new T.Group();
  scene.add(spin);
  const c=document.createElement('canvas');c.width=c.height=128;
  const g=c.getContext('2d'),gradient=g.createRadialGradient(64,64,0,64,64,64);
  gradient.addColorStop(0,'#071122bf');gradient.addColorStop(.52,'#07112250');gradient.addColorStop(1,'#07112200');
  g.fillStyle=gradient;g.fillRect(0,0,128,128);
  const shade=new T.Mesh(new T.PlaneGeometry(1.32,.74).rotateX(-Math.PI/2),
    new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false}));
  shade.position.z=.016;
  scene.add(shade);
  const ringMat=new T.MeshBasicMaterial({color:0xace0ff,transparent:true,opacity:.54,side:T.DoubleSide});
  for(const radius of [.68,.708]){
    const ring=new T.Mesh(new T.RingGeometry(radius,radius+(radius<.7?.004:.0018),100).rotateX(-Math.PI/2),ringMat);
    scene.add(ring);
  }
  let avatar,style,pending,angle=.22,frame=0,dirty=false,showBag=false;
  const pointers=new Map();
  function request(){
    if(!frame&&pending)frame=requestAnimationFrame(render);
  }
  function render(){
    frame=0;
    if(!pending)return;
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    // A colour picker or slider can send several updates within a single frame.
    if(pending!==style){
      if(avatar){spin.remove(avatar.rig);avatar.dispose()}
      style=pending;
      avatar=createAvatar(style);spin.add(avatar.rig);
    }
    if(dirty){
      renderer.setPixelRatio(Math.min(2,devicePixelRatio,1800/Math.max(w,h)));
      renderer.setSize(w,h,false);dirty=false;
    }
    const aspect=w/h,t=Number(zoom.value)/100;
    // Zoom in towards the eyes while keeping the crown inside the frame.
    const compact=h<500&&w>=h;
    const buffer=compact?Math.min(.24,60/h):.105;
    const body=Math.max(1.255,(avatar.eyeHeight+.27)/(2-4*buffer),.57/aspect);
    const half=T.MathUtils.lerp(body,Math.max(compact?.403:.34,.26/aspect),t);
    const focus=T.MathUtils.lerp(Math.max(.974,(avatar.eyeHeight+.27)*.5),avatar.eyeHeight-.016,t);
    camera.left=-half*aspect;camera.right=half*aspect;
    camera.top=half;camera.bottom=-half;
    camera.position.set(0,focus+1.18-.91*t,-6.4);
    camera.lookAt(0,focus,0);camera.updateProjectionMatrix();
    spin.rotation.y=angle;
    const degrees=T.MathUtils.euclideanModulo(Math.round(T.MathUtils.radToDeg(angle)),360);
    canvas.setAttribute('aria-description',`Rotation ${degrees} degrees. Zoom ${Math.round(t*100)}%.`);
    renderer.render(scene,camera);
  }
  function clear(){
    style=pending=null;
    if(avatar){spin.remove(avatar.rig);avatar.dispose();avatar=null}
    cancelAnimationFrame(frame);frame=0;pointers.clear();
  }
  function update(next){
    pending=next;request();
  }
  function adjust(value){
    zoom.value=String(value);
    stage.querySelector('[data-view="out"]').disabled=zoom.valueAsNumber===0;
    stage.querySelector('[data-view="in"]').disabled=zoom.valueAsNumber===100;
    for(const el of stage.querySelectorAll('[aria-pressed]'))
      el.setAttribute('aria-pressed',String(zoom.valueAsNumber===(el.dataset.view==='face'?100:0)));
    request();
  }
  function action(key){
    if(key==='left'||key==='right')angle+=(key==='left'?-1:1)*Math.PI/6;
    if(key==='front'){angle=0;showBag=false}
    if(key==='full'||key==='face')adjust(key==='face'?100:0);
    if(key==='in'||key==='out')adjust(zoom.valueAsNumber+(key==='in'?10:-10));
    request();
  }
  for(const b of stage.querySelectorAll('[data-view]'))b.onclick=()=>action(b.dataset.view);
  zoom.oninput=()=>adjust(zoom.valueAsNumber);
  canvas.onwheel=e=>{
    e.preventDefault();
    adjust(zoom.valueAsNumber-e.deltaY*(e.deltaMode?3:e.ctrlKey?1:.135));
  };
  canvas.onkeydown=e=>{
    const key={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'in',ArrowDown:'out',Home:'front','+':'in','-':'out'}[e.key];
    if(key){e.preventDefault();action(key)}
  };
  const span=()=>{
    const [a,b]=pointers.values();
    return Math.hypot(b.x-a.x,b.y-a.y);
  };
  canvas.onpointerdown=e=>{
    if(e.button!==0)return;
    canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId,e);
  };
  canvas.onpointermove=e=>{
    const last=pointers.get(e.pointerId);
    if(!last)return;
    const before=pointers.size===2?span():0;
    pointers.set(e.pointerId,e);
    if(before)adjust(zoom.valueAsNumber+(span()-before)*.42);
    else angle+=(e.clientX-last.clientX)*Math.PI*2/Math.max(245,canvas.clientWidth*.78);
    request();
  };
  canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>pointers.delete(e.pointerId);
  const resize=()=>{dirty=true;request()};
  new ResizeObserver(resize).observe(canvas);
  return {renderer,update,clear,
    focus(t,back=false){
      if(back)angle=Math.PI+.28;
      else if(showBag)angle=.22;
      showBag=back;
      adjust(t);
    },
    start(style){
      angle=.22;dirty=true;showBag=false;update(style);adjust(0);
      cancelAnimationFrame(frame);render();
    }};
}
