import {looks,ranges,options,colours,randomLook} from './appearance.js';
import {portrait,createPreview} from './character-preview.js';
import {icon} from './studio-icons.js';

const sections={
  Looks:[],
  Body:[['skin','Skin tone','skin'],['height','Height'],['build','Build'],['shoulders','Shoulder width']],
  Face:[['face','Face shape'],['eyes','Eye colour','eyes'],['brows','Eyebrows'],['nose','Nose'],['freckles','Freckles']],
  Hair:[['hair','Hairstyle'],['hairColour','Hair colour','hairColour'],['beard','Facial hair']],
  Outfit:[['jacket','Top'],['top','Top colour','fabric'],['sleeves','Sleeves','fabric'],
    ['pants','Trousers'],['bottom','Trouser colour','denim'],['shoes','Footwear'],['shoeColour','Shoe colour','fabric']],
  Extras:[['headwear','Headwear'],['hatColour','Headwear colour','fabric'],['glasses','Eyewear'],
    ['frames','Frame colour','metal'],['earrings','Earrings'],['bag','Bag'],['bagColour','Bag colour','fabric']]
};
const shown={
  sleeves:a=>['Varsity','Zip jacket'].includes(a.jacket),hatColour:a=>a.headwear!=='None',
  frames:a=>a.glasses!=='None',bagColour:a=>a.bag!=='None',
  earrings:a=>!['Hijab','Turban'].includes(a.headwear)
};
const same=(a,b)=>Object.keys(a).every(key=>a[key]===b[key]);
const el=(tag,cls='',text='')=>{
  const node=document.createElement(tag);node.className=cls;node.textContent=text;return node;
};
const get=id=>document.getElementById(id);

export function createStudio(save){
  const dialog=get('studio'),panel=get('settings'),tabs=get('categories');
  const back=get('undo-look'),forward=get('redo-look'),reset=get('reset-look');
  const thumbnails=new Map(),undo=[],redo=[];
  let preview,initial,draft,done,section,editing;
  for(const b of dialog.querySelectorAll('[data-icon]'))b.prepend(icon(b.dataset.icon));

  // Keep a single history entry for a continuous slider or colour picker drag.
  function change(values,source){
    const next={...draft,...values};
    if(same(draft,next))return;
    if(!source||source!==editing){
      undo.push(draft);
      if(undo.length>64)undo.shift();
    }
    editing=source;redo.length=0;draft=next;
    sync();
  }
  function history(from,to){
    if(!from.length)return;
    editing=null;to.push(draft);draft=from.pop();sync();
  }
  function sync(){
    back.disabled=!undo.length;forward.disabled=!redo.length;
    reset.disabled=same(initial,draft);
    for(const group of panel.querySelectorAll('fieldset')){
      const key=group.dataset.key,value=draft[key];
      group.hidden=shown[key]?!shown[key](draft):false;
      const input=group.querySelector('input');
      if(input&&input.value!==String(value))input.value=value;
      const output=group.querySelector('output');
      if(output)output.textContent=typeof value==='number'?value+'%':value.toUpperCase();
      const buttons=group.querySelectorAll('button');
      let matched=false;
      for(const b of buttons){
        const chosen=key==='looks'?same(looks[b.dataset.value].style,draft):b.dataset.value===String(value);
        matched||=chosen;
        b.setAttribute('aria-pressed',String(chosen));
      }
      const custom=group.querySelector('.custom-colour');
      if(custom){
        custom.classList.toggle('chosen',!matched);
        custom.style.setProperty('--value',value);
      }
    }
    const note=panel.querySelector('.hair-note');
    if(note)note.hidden=draft.headwear==='None';
    preview.update(draft);
  }
  function choice(group,label,value,apply){
    const b=el('button','option',label);
    b.dataset.value=value;
    b.onclick=apply;
    group.append(b);
    return b;
  }
  function tile(button,style,background,framing='head'){
    const portraitCanvas=el('canvas');
    portraitCanvas.width=portraitCanvas.height=164;
    portraitCanvas.setAttribute('aria-hidden','true');
    button.classList.add('tile');
    button.style.setProperty('--card',background);
    button.prepend(portraitCanvas);
    button.append(icon('tick'));
    // All tiles are fixed reference looks. Cache just the pixels, never old controls.
    const key=button.closest('fieldset').dataset.key+':'+button.dataset.value;
    if(!thumbnails.has(key)){
      const cached=portraitCanvas.cloneNode();
      portrait(preview.renderer,cached,style,null,framing);
      thumbnails.set(key,cached);
    }
    portraitCanvas.getContext('2d').drawImage(thumbnails.get(key),0,0);
  }
  function field(key,title,kind){
    const group=el('fieldset'),legend=el('legend','',title),row=el('div','choices');
    group.dataset.key=key;group.append(legend,row);panel.append(group);
    if(kind){
      row.classList.add('palette');
      const palette=colours[kind];
      for(const hex of palette){
        const colour=value=>{
          change({[key]:value});
          if(key==='bagColour')preview.focus(0,true);
        };
        const b=choice(row,'',hex,()=>colour(hex));
        b.style.setProperty('--value',hex);
        b.title=title+' '+hex.toUpperCase();b.setAttribute('aria-label',b.title);
        b.append(icon('tick'));
      }
      const label=el('label','custom-colour'),input=el('input');
      input.type='color';input.setAttribute('aria-label','Custom '+title.toLowerCase());
      label.title='Choose a custom colour';
      input.oninput=()=>{
        change({[key]:input.value},input);
        if(key==='bagColour')preview.focus(0,true);
      };
      input.onchange=input.onblur=()=>{editing=null};
      label.append(icon('colour'),input);row.append(label);legend.append(el('output'));
    }else if(ranges[key]){
      const slider=el('input');
      slider.type='range';slider.min=ranges[key][0];slider.max=ranges[key][1];
      slider.setAttribute('aria-label',title);
      slider.oninput=()=>change({[key]:slider.valueAsNumber},slider);
      slider.onchange=slider.onblur=()=>{editing=null};
      row.append(slider);legend.append(el('output'));
    }else if(key==='looks'){
      row.classList.add('looks');
      group.insertBefore(el('p','description','Pick a starting look, then make it your own.'),row);
      looks.forEach(({name,background,style},i)=>{
        const b=choice(row,name,i,()=>change(style));
        tile(b,style,background);
      });
    }else{
      const illustrated=['hair','jacket','headwear'].includes(key);
      if(illustrated)row.classList.add('tiles');
      if(key==='hair'){
        const note=el('p','hair-note','Choosing a hairstyle removes your headwear.');
        group.insertBefore(note,row);
      }
      for(const value of options[key]??[false,true]){
        const values={[key]:value};
        if(key==='hair')values.headwear='None';
        const text=typeof value==='boolean'?value?'On':'Off':value;
        const b=choice(row,text,value,()=>{
          change(values);
          if(key==='bag')preview.focus(0,true);
          if(['headwear','glasses','earrings'].includes(key))preview.focus(100);
        });
        if(illustrated){
          // Use one neutral reference model for comparing cuts and silhouettes.
          const sample={...looks[1].style,bag:'None',...values};
          tile(b,sample,'#a5bfd4',key==='jacket'?'torso':'head');
        }
      }
    }
  }
  function showSection(name){
    section=name;
    for(const tab of tabs.children){
      const active=tab.textContent===name;
      tab.tabIndex=active?0:-1;
      tab.setAttribute('aria-selected',String(active));
      if(active)panel.setAttribute('aria-labelledby',tab.id);
    }
    panel.replaceChildren();
    if(name==='Looks')field('looks','Starting looks');
    else for(const args of sections[name])field(...args);
    panel.scrollTop=0;
    sync();
    preview.focus(['Face','Hair','Extras'].includes(name)?100:0);
  }
  for(const name of Object.keys(sections)){
    const tab=el('button','',name);
    tab.prepend(icon(name.toLowerCase()));tab.id='tab-'+name.toLowerCase();
    tab.setAttribute('role','tab');tab.setAttribute('aria-controls','settings');
    tab.onclick=()=>showSection(name);
    tabs.append(tab);
  }
  tabs.onkeydown=e=>{
    const i=Object.keys(sections).indexOf(section),n=tabs.children.length;
    const next={ArrowLeft:(i+n-1)%n,ArrowRight:(i+1)%n,Home:0,End:n-1}[e.key];
    if(next===undefined)return;
    e.preventDefault();tabs.children[next].click();tabs.children[next].focus();
  };
  back.onclick=()=>history(undo,redo);
  forward.onclick=()=>history(redo,undo);
  reset.onclick=()=>{change(initial);showSection('Looks')};
  get('shuffle').onclick=()=>{
    change(randomLook());
    get('studio-message').textContent='New look with '+draft.hair.toLowerCase()+' and '+draft.jacket.toLowerCase();
  };
  dialog.onkeydown=e=>{
    if((e.metaKey||e.ctrlKey)&&e.code==='KeyZ'){
      e.preventDefault();(e.shiftKey?forward:back).click();
    }
  };
  function close(commit){
    if(commit)save(draft,preview.renderer);
    preview.clear();dialog.close();done(commit);
  }
  dialog.oncancel=e=>{e.preventDefault();close(false)};
  get('discard').onclick=()=>close(false);
  get('save-look').onclick=()=>close(true);
  return {
    get open(){return dialog.open},
    show(style,onClose){
      initial=draft=style;done=onClose;
      editing=null;undo.length=redo.length=0;
      dialog.showModal();
      preview??=createPreview(get('stage'));
      preview.start(style);
      showSection('Looks');
    }
  };
}
