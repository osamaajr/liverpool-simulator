import * as T from 'three';
import {createAvatar} from './avatar.js';

function studio(){
  const scene=new T.Scene();
  const key=new T.DirectionalLight(0xffeee0,2.03),rim=new T.DirectionalLight(0xd9f1ff,2.12);
  key.position.set(3,5,-4);rim.position.set(-3,3,4);
  scene.add(key,rim,new T.HemisphereLight(0xfffaff,0xffe2d7,1.84));
  return scene;
}

// The picker and option tiles share the same portrait lighting.
export function portrait(renderer,canvas,style,background=null,framing='head'){
  const avatar=createAvatar(style),scene=studio();
  if(background)scene.background=new T.Color(background);
  scene.add(avatar.rig);
  const scale=avatar.rig.scale.y;
  const [h,r,x,z]=({
    full:[.93*scale,1.06*scale,.4,-1.8],
    torso:[1.21*scale,.45*Math.max(1,scale,style.build/121),.48,-1.8],
    legs:[.48*scale,.54*scale,.85,-1.8],
    feet:[.125*scale,.27,1.45,-1.25],
    back:[1.21*scale,.47*Math.max(1,scale),-.83,1.8]
  })[framing]||(style.hair==='Long curls'?[avatar.eyeHeight-.094,.335,.59,-1.8]:[avatar.eyeHeight,.30,.59,-1.8]);
  const camera=new T.OrthographicCamera(-r,r,r,-r,.01,5);
  camera.position.set(x,h+(framing==='feet'?.53:.09),z);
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

export function createPreview(stage,quadrangleView){
  const host=stage.querySelector('.orbit'),zoom=stage.querySelector('input');
  const world=quadrangleView(host),camera=new T.PerspectiveCamera(60,1,.06,9000);
  const {anchor}=world;
  const eyes=new T.Vector3();
  // Thumbnail draws must never clear the live campus canvas.
  const renderer=new T.WebGLRenderer({alpha:true,antialias:true});
  renderer.setSize(164,164,false);
  const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
  let avatar,style,pending,angle=0,frame=0,dirty=false;
  let progress=0,transition=null;
  const pointers=new Map();
  function request(){
    if(!frame&&pending)frame=requestAnimationFrame(render);
  }
  function render(){
    frame=0;
    if(!pending)return;
    const w=host.clientWidth,h=host.clientHeight;
    if(!w||!h)return;
    // A colour picker or slider can send several updates within a single frame.
    const changed=pending!==style;
    if(changed){
      if(avatar){anchor.remove(avatar.rig);avatar.dispose()}
      style=pending;
      avatar=createAvatar(style);anchor.add(avatar.rig);
      avatar.eyes.getWorldPosition(eyes);
      avatar.rig.traverse(part=>{
        if(part.isMesh){part.castShadow=true;part.receiveShadow=true}
      });
    }
    if(dirty){world.resize(w,h);dirty=false}
    if(transition){
      const elapsed=Math.min(1,(performance.now()-transition.start)/230);
      progress=T.MathUtils.lerp(transition.from,zoom.valueAsNumber/100,elapsed*elapsed*(3-2*elapsed));
      if(elapsed<1)request();
      else transition=null;
    }
    // Keep the lens level with the pupils throughout the zoom. Shift the
    // frame down to include the shoes without looking up at the face.
    const aspect=w/h,t=progress,focus=eyes.y-anchor.position.y;
    const centre=(focus+.16)*.5;
    const body=Math.max((centre+.04)*1.31,.57/aspect);
    const curls=style.hair==='Long curls';
    const close=Math.max(curls?.347:.305,.268/aspect);
    const half=T.MathUtils.lerp(body,close,t);
    const frameCentre=T.MathUtils.lerp(centre,focus-(curls?.096:0),t);
    const bearing=anchor.rotation.y-angle;
    const distance=T.MathUtils.lerp(3.45,1.7,t);
    camera.fov=T.MathUtils.radToDeg(2*Math.atan(half/distance));
    camera.position.set(-Math.sin(bearing)*distance,focus,-Math.cos(bearing)*distance).add(anchor.position);
    camera.rotation.set(0,Math.PI+bearing,0);
    camera.setViewOffset(w,h,0,h*(focus-frameCentre)/(2*half),w,h);
    const degrees=T.MathUtils.euclideanModulo(Math.round(T.MathUtils.radToDeg(angle)),360);
    if(!transition)host.setAttribute('aria-description',`Rotation ${degrees} degrees. Zoom ${Math.round(t*100)}%. Focus ${focus.toFixed(2)} metres above ground.`);
    world.render(camera,changed,distance,t);
    if(!transition)host.removeAttribute("aria-busy");
  }
  function clear(){
    world.close();
    style=pending=transition=null;
    if(avatar){anchor.remove(avatar.rig);avatar.dispose();avatar=null}
    cancelAnimationFrame(frame);frame=0;pointers.clear();
  }
  function update(next){
    pending=next;request();
  }
  function adjust(value,animate=false){
    angle=0;
    zoom.value=String(value);
    const target=zoom.valueAsNumber;
    host.setAttribute('aria-busy','true');
    transition=animate&&!reducedMotion.matches&&target!==progress*100
      ?{from:progress,start:performance.now()}:null;
    if(!transition)progress=target/100;
    for(const el of stage.querySelectorAll('[aria-pressed]'))
      el.setAttribute('aria-pressed',String(target===(el.dataset.view==='face'?100:0)));
    request();
  }
  function action(key){
    if(key==='left'||key==='right')angle+=(key==='left'?-1:1)*Math.PI/6;
    if(key==='front')angle=0;
    if(key==='full'||key==='face')adjust(key==='face'?100:0,true);
    if(key==='in'||key==='out')adjust(zoom.valueAsNumber+(key==='in'?10:-10));
    request();
  }
  for(const b of stage.querySelectorAll('[data-view]'))b.onclick=()=>action(b.dataset.view);
  zoom.oninput=()=>adjust(zoom.valueAsNumber);
  host.onwheel=e=>{
    if(!e.deltaY)return;
    e.preventDefault();
    adjust(zoom.valueAsNumber-e.deltaY*(e.deltaMode?3:e.ctrlKey?1:.135));
  };
  host.onkeydown=e=>{
    const key={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'in',ArrowDown:'out',Home:'front','+':'in','-':'out'}[e.key];
    if(key){e.preventDefault();action(key)}
  };
  const span=()=>{
    const [a,b]=pointers.values();
    return Math.hypot(b.x-a.x,b.y-a.y);
  };
  host.onpointerdown=e=>{
    if(e.button!==0)return;
    host.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId,e);
  };
  host.onpointermove=e=>{
    const last=pointers.get(e.pointerId);
    if(!last)return;
    const before=pointers.size===2?span():0;
    pointers.set(e.pointerId,e);
    if(before)adjust(zoom.valueAsNumber+(span()-before)*.42);
    else if(pointers.size===1&&e.clientX!==last.clientX){
      angle+=(e.clientX-last.clientX)*Math.PI*2/Math.max(245,host.clientWidth*.78);
      request();
    }
  };
  host.onpointerup=host.onpointercancel=host.onlostpointercapture=e=>pointers.delete(e.pointerId);
  const resize=()=>{dirty=true;request()};
  new ResizeObserver(resize).observe(host);
  return {renderer,update,clear,
    focus(value){adjust(value,true)},
    start(style){
      world.open();
      dirty=true;update(style);adjust(0);
      cancelAnimationFrame(frame);render();
    }};
}
