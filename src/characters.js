import * as T from 'three';
import {createAvatar} from './avatar.js';
import {looks,appearance} from './appearance.js';
import {portrait} from './character-preview.js';
import {createStudio} from './character-studio.js';

const preference='liverpool-simulator.character';
const customKey=preference+'.custom.v1';

export function createCharacterPicker(renderer,quadrangleView){
  const choices=[...document.querySelectorAll('input[name="character"]')];
  const avatars={},styles={female:looks[0].style,male:looks[1].style};
  const rig=new T.Group();
  let selected,active,saved;
  try{
    saved=localStorage.getItem(preference);
    const custom=JSON.parse(localStorage.getItem(customKey));
    if(custom&&typeof custom==='object'&&!Array.isArray(custom))styles.custom=appearance(custom);
  }catch{ /* Private browsing and malformed stored data both fall back to a starter. */ }

  function install(input,portraitRenderer=renderer){
    const id=input.value,style=styles[id];
    if(!style)return;
    avatars[id]?.dispose();
    avatars[id]=createAvatar(style);
    avatars[id].rig.name=id;
    input.disabled=false;
    input.parentElement.hidden=false;
    portrait(portraitRenderer,input.parentElement.querySelector('canvas'),style,
      id==='custom'?'#ffcf60':looks[id==='female'?0:1].background);
  }
  function select(input,remember=true){
    if(active)rig.remove(active.rig);
    selected=input.value;
    active=avatars[selected];
    rig.add(active.rig);
    input.checked=true;
    if(remember){
      try{localStorage.setItem(preference,selected)}catch{ /* The session can continue without storage. */ }
    }
  }
  for(const input of choices){
    install(input);
    input.addEventListener('change',()=>select(input));
  }
  select(choices.find(input=>input.value===saved&&!input.disabled)??choices[0],false);
  const studio=createStudio((style,portraitRenderer)=>{
    styles.custom=style;
    const custom=choices.find(input=>input.value==='custom');
    install(custom,portraitRenderer);select(custom);
    try{localStorage.setItem(customKey,JSON.stringify(style))}
    catch{document.getElementById('storage-note').hidden=false}
  },quadrangleView);
  return {
    rig,
    get editing(){return studio.open},
    edit(done){studio.show(styles[selected],done)},
    get eyeHeight(){return avatars[selected].eyeHeight},
    pose(...args){avatars[selected].pose(...args)},
    cycle(){
      const available=choices.filter(input=>!input.disabled);
      select(available[(available.findIndex(input=>input.checked)+1)%available.length]);
    }
  };
}
