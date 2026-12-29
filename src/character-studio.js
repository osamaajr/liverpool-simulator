import {looks,ranges,options,colours,randomLook,contrastTops,tryOutfit} from './appearance.js';
import {portrait,createPreview} from './character-preview.js';
import {icon} from './studio-icons.js';

const sections={
  Looks:{'Full looks':[],'Outfits only':[]},
  Body:[['skin','Skin tone','skin'],['height','Height'],['build','Build'],['shoulders','Shoulder width']],
  Face:[['face','Face shape'],['eyes','Eye colour','eyes'],['brows','Eyebrows'],['nose','Nose'],['freckles','Freckles']],
  Hair:{
    Styles:[['hair','Hairstyle']],
    Colour:[['hairColour','Hair colour','hairColour'],['highlights','Highlights'],['streakColour','Highlight colour','hairColour']],
    'Facial hair':[['beard','Facial hair'],['matchBeard','Match hair colour'],['beardColour','Facial hair colour','hairColour']]
  },
  Outfit:{
    Tops:[['jacket','Top'],['top','Top colour','fabric'],['sleeves','Contrast colour','fabric']],
    Bottoms:[['pants','Bottoms'],['bottom','Fabric colour','denim'],['socks','Sock colour','fabric']],
    Shoes:[['shoes','Footwear'],['shoeColour','Shoe colour','fabric'],['shoeTrim','Trim colour','fabric']]
  },
  Extras:{
    Headwear:[['headwear','Headwear'],['hatColour','Headwear colour','fabric']],
    Glasses:[['glasses','Eyewear'],['frames','Frame colour','metal']],
    Jewellery:[['earrings','Earrings'],['wrist','Wristwear'],['metal','Jewellery colour','metal']],
    Bags:[['bag','Bag'],['bagColour','Bag colour','fabric']]
  }
};
const shown={
  sleeves:a=>contrastTops.includes(a.jacket),hatColour:a=>a.headwear!=='None',
  frames:a=>a.glasses!=='None',bagColour:a=>a.bag!=='None',
  earrings:a=>!['Hijab','Turban'].includes(a.headwear),
  metal:a=>a.wrist!=='None'||(a.earrings!=='None'&&shown.earrings(a)),
  socks:a=>['Shorts','Turn-ups'].includes(a.pants),
  shoeTrim:a=>['Loafers','Runners','Skate shoes'].includes(a.shoes),
  highlights:a=>!['Buzz cut','Bald'].includes(a.hair),
  streakColour:a=>a.highlights&&shown.highlights(a),
  matchBeard:a=>a.beard!=='None',beardColour:a=>a.beard!=='None'&&!a.matchBeard
};
const frames={outfits:'full',hair:'head',jacket:'torso',pants:'legs',shoes:'feet',bag:'back',headwear:'head',face:'head',glasses:'head',beard:'head'};
const same=(a,b)=>Object.keys(a).every(key=>a[key]===b[key]);
const el=(tag,cls='',text='')=>{
  const node=document.createElement(tag);node.className=cls;node.textContent=text;return node;
};
const get=id=>document.getElementById(id);

export function createStudio(save,quadrangleView){
  const dialog=get('studio'),panel=get('settings'),tabs=get('categories');
  const groups=get('studio-groups');
  const back=get('undo-look'),forward=get('redo-look'),reset=get('reset-look');
  const thumbnails=new Map(),drawn=new WeakMap(),undo=[],redo=[];
  let preview,initial,draft,done,section,editing,refresh;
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
  function starter(key,value){
    const source=looks[value].style;
    return key==='outfits'?tryOutfit(draft,source):source;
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
      const buttons=group.querySelectorAll('.option');
      let matched=false;
      for(const b of buttons){
        const covered=key==='hair'&&draft.headwear!=='None';
        const chosen=key==='looks'||key==='outfits'?same(starter(key,b.dataset.value),draft):!covered&&b.dataset.value===String(value);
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
    if(note){
      note.hidden=draft.headwear==='None';
      note.textContent='Remove '+draft.headwear.toLowerCase();
    }
    preview.update(draft);
    // Let the main preview respond first when dragging a colour picker.
    clearTimeout(refresh);
    if(editing)refresh=setTimeout(refreshTiles,120);
    else refreshTiles();
  }
  function choice(group,label,value,apply){
    const b=el('button','option',label);
    b.dataset.value=value;
    b.onclick=apply;
    group.append(b);
    return b;
  }
  function tile(button,background){
    const canvas=el('canvas');
    canvas.width=canvas.height=164;
    canvas.setAttribute('aria-hidden','true');
    button.classList.add('tile');
    button.style.setProperty('--card',background);
    button.prepend(canvas);
    button.append(icon('tick'));
  }
  function refreshTiles(){
    for(const button of panel.querySelectorAll('.tile')){
      const key=button.closest('fieldset').dataset.key,value=button.dataset.value;
      // Show each option on the student's own face and outfit. Keep only
      // the last rendering for each choice, even across many colour edits.
      const sample=key==='looks'||key==='outfits'?starter(key,value):{...draft,[key]:value};
      if(key==='hair')sample.headwear='None';
      const id=key+':'+value,canvas=button.querySelector('canvas');
      let cached=thumbnails.get(id);
      if(!cached||!same(cached.style,sample)){
        const pixels=canvas.cloneNode();
        portrait(preview.renderer,pixels,sample,null,frames[key]||'head');
        cached={style:sample,pixels};
        thumbnails.set(id,cached);
      }
      if(drawn.get(canvas)===cached.pixels)continue;
      const ctx=canvas.getContext('2d');
      ctx.clearRect(0,0,canvas.width,canvas.height);
      ctx.drawImage(cached.pixels,0,0);
      drawn.set(canvas,cached.pixels);
    }
  }
  function field(key,title,kind){
    const group=el('fieldset'),legend=el('legend','',title),row=el('div','choices');
    group.dataset.key=key;group.append(legend,row);panel.append(group);
    if(['hair','hairColour','headwear'].includes(key)){
      const remove=el('button','hair-note');
      remove.onclick=()=>{
        change({headwear:'None'});
        const selected=group.querySelector('[aria-pressed=true],input');
        selected?.focus({preventScroll:true});
        get('studio-message').textContent='Headwear removed. '+draft.hair+' selected.';
      };
      legend.append(remove);
    }
    if(kind){
      row.classList.add('palette');
      const palette=colours[kind];
      for(const hex of palette){
        const colour=value=>{
          change({[key]:value});
          if(key==='bagColour'||(key==='metal'&&draft.wrist!=='None'))preview.focus(0);
          if(key==='frames'||key==='hatColour')preview.focus(100);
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
        if(key==='bagColour')preview.focus(0);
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
    }else if(key==='looks'||key==='outfits'){
      row.classList.add('looks');
      group.insertBefore(el('p','description',key==='looks'?'Pick a starting look, then make it your own.':'Try the clothes, shoes and bag on your character.'),row);
      looks.forEach(({name,background},i)=>{
        const b=choice(row,name,i,()=>{change(starter(key,i));preview.focus(0)});
        tile(b,background);
      });
    }else{
      const illustrated=!!frames[key];
      if(illustrated)row.classList.add('tiles');
      // Group the curl lengths without changing the multiplayer indices.
      const choices=key==='hair'?['Curls','Long curls',...options.hair.filter(h=>h!=='Curls'&&h!=='Long curls')]:options[key]??[false,true];
      for(const value of choices){
        const values={[key]:value};
        if(key==='hair')values.headwear='None';
        const text=typeof value==='boolean'?value?'On':'Off':value;
        const b=choice(row,text,value,()=>{
          change(values);
          if(key==='bag'||key==='wrist')preview.focus(0);
          if(['headwear','glasses','earrings'].includes(key))preview.focus(100);
        });
        if(illustrated)tile(b,({jacket:'#adc9bd',pants:'#b1c8dd',shoes:'#d9b99e',bag:'#bfb5d3'})[key]||'#9cb7d2');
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
    groups.replaceChildren();
    const fields=sections[name],parts=Array.isArray(fields)?[]:Object.keys(fields);
    for(const part of parts){
      const b=el('button','',part);
      b.onclick=()=>openPart(part);
      groups.append(b);
    }
    openPart(parts[0]);
    function openPart(part){
      for(const b of groups.children)b.setAttribute('aria-pressed',String(b.textContent===part));
      panel.replaceChildren();
      if(name==='Looks'){
        if(part==='Outfits only')field('outfits','Try an outfit');
        else field('looks','Starting looks');
      }
      else for(const args of part?fields[part]:fields)field(...args);
      panel.scrollTop=0;
      sync();
      preview.focus(['Face','Hair','Extras'].includes(name)&&part!=='Bags'?100:0);
    }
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
    clearTimeout(refresh);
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
      preview??=createPreview(get('stage'),quadrangleView);
      preview.start(style);
      showSection('Looks');
    }
  };
}
