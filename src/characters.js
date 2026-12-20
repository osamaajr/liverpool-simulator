import * as T from 'three';
import {createAvatar} from './avatar.js';

// Draw each portrait once with the game's renderer and the actual player model.
function drawPortraits(renderer,choices,avatars){
  const scene=new T.Scene(), key=new T.DirectionalLight(0xffefdc,2.35);
  key.position.set(-2,4,-4);
  scene.add(key,new T.HemisphereLight(0xfffaff,0xffdfd0,1.95));
  const camera=new T.OrthographicCamera(-.236,.236,.236,-.236,.01,5);
  const previous=renderer.getViewport(new T.Vector4());
  const size=Math.min(160,previous.z,previous.w);
  renderer.setViewport(0,0,size,size);
  const pixels=Math.round(size*renderer.getPixelRatio());
  for(const input of choices){
    const canvas=input.parentElement.querySelector('canvas');
    const model=avatars[input.value].rig;
    const height=input.value==='female'?1.566:1.615;
    camera.position.set(.76,height+.12,-1.6);
    camera.lookAt(0,height,0);
    scene.background=new T.Color(input.value==='female'?0xf2b597:0x93bad8);
    scene.add(model);
    renderer.render(scene,camera);
    const source=renderer.domElement;
    canvas.getContext('2d').drawImage(source,0,source.height-pixels,pixels,pixels,0,0,canvas.width,canvas.height);
    scene.remove(model);
  }
  renderer.setViewport(previous);
}

export function createCharacterPicker(renderer){
  const choices=[...document.querySelectorAll('input[name="character"]')];
  const avatars={female:createAvatar('female'),male:createAvatar('male')};
  drawPortraits(renderer,choices,avatars);
  // Keep a single world transform for the camera, player shadow and both outfits.
  const rig=new T.Group();
  let active;
  const preference='liverpool-simulator.character';
  function select(input,remember=true){
    if(active)rig.remove(active.rig);
    active=avatars[input.value];
    rig.add(active.rig);
    input.checked=true;
    if(remember){
      try {localStorage.setItem(preference,input.value)} catch { /* Storage is optional. */ }
    }
  }
  let saved;
  try {saved=localStorage.getItem(preference)} catch { /* Private or offline browser. */ }
  select(choices.find(input=>input.value===saved)??choices[0],false);
  for(const input of choices){
    input.disabled=false;
    input.addEventListener('change',()=>select(input));
  }
  return {
    rig,
    pose(...args){active.pose(...args)},
    cycle(){select(choices.find(input=>!input.checked))}
  };
}
