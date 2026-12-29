// Run after building the standalone game. No development server is required.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {chromium} from 'playwright';

const browser=await chromium.launch({
  channel:process.env.BROWSER_CHANNEL||undefined,
  args:['--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']
});
try{
  const page=await browser.newPage({viewport:{width:1180,height:760}});
  const errors=[];
  page.on('pageerror',error=>{errors.push(error.message);console.error(error)});
  const ready=async()=>{
    await page.waitForFunction(()=>{
      const message=document.querySelector('#status')?.textContent;
      if(message?.startsWith('Unable to load'))throw new Error(message);
      return window.toolkit&&!document.querySelector('#play').disabled;
    },null,{timeout:240000});
    await page.evaluate(()=>toolkit.renderer.setAnimationLoop(null));
  };
  await page.goto(pathToFileURL(process.argv[2]||'Liverpool Simulator.html').href,{waitUntil:'commit'});
  await ready();
  const custom=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('liverpool-simulator.character.custom.v1')));
  const chosen=()=>page.inputValue('input[name=character]:checked');
  const pick=(key,value)=>page.click(`[data-key="${key}"] [data-value="${value}"]`);
  const part=name=>page.locator('#studio-groups').getByText(name,{exact:true}).click();
  const selected=key=>page.getAttribute(`[data-key="${key}"] [aria-pressed=true]`,'data-value');
  const zoom=()=>page.inputValue('#stage input');
  const rig=()=>page.evaluate(()=>toolkit.player.rig.children.map(c=>c.isGroup?c.name:'shadow').sort());
  assert.equal(await chosen(),'female');
  // Observe real campus renders independently of the studio's UI state.
  const observeCamera=()=>page.evaluate(()=>{
    const scene=toolkit.player.rig.parent;
    scene.onBeforeRender=(renderer,world,camera)=>{
      const anchor=world.getObjectByName('Quadrangle fitting spot');
      if(!anchor)return;
      const model=anchor.children.find(o=>o.isGroup);
      const direction=camera.getWorldDirection(camera.position.clone());
      const front=model.getWorldDirection(direction.clone()).negate();
      const eyes=model.getObjectByName('Eye line').getWorldPosition(front.clone());
      window.fitting={
        eyeY:eyes.y, eyeScreen:eyes.project(camera).toArray(),
        canvas:renderer.domElement===document.querySelector('#stage #view'),
        perspective:camera.isPerspectiveCamera, position:model.getWorldPosition(front.clone()).toArray(),
        forward:front.toArray(), camera:camera.position.toArray(), alignment:direction.dot(front),
        pitch:direction.y, playerVisible:toolkit.player.rig.visible
      };
    };
  });
  await observeCamera();
  await page.keyboard.press('u');
  assert.ok(await page.isVisible('main')&&await page.isHidden('#studio'));
  await page.click('#customize');
  assert.equal(await page.locator('[data-key=looks] button').count(),12);
  const canvas=page.locator('#stage .orbit');
  const screen=await canvas.boundingBox();
  const x=screen.x+screen.width/2,y=screen.y+screen.height/2;
  await page.mouse.move(x,y);
  const initial=await page.evaluate(()=>window.fitting);
  assert.ok(initial.canvas&&initial.perspective&&!initial.playerVisible);
  const headOn=state=>state.alignment<-.99999&&Math.abs(state.pitch)<1e-6&&
    Math.abs(state.camera[1]-state.eyeY)<1e-6&&Math.abs(state.eyeScreen[0])<1e-5;
  assert.ok(headOn(initial)&&initial.eyeScreen[1]>0&&initial.eyeScreen[1]<.95,'full body at eye level');
  const front=await canvas.screenshot();
  await page.mouse.down();
  await page.mouse.move(x+screen.width*.39,y,{steps:6});
  await page.mouse.up();
  assert.ok(!front.equals(await canvas.screenshot()),'drag orbits the camera');
  const turned=await page.evaluate(()=>window.fitting);
  assert.deepEqual(turned.position,initial.position);
  assert.deepEqual(turned.forward,initial.forward);
  assert.notDeepEqual(turned.camera,initial.camera);
  await page.mouse.wheel(0,-300);
  await page.waitForFunction(()=>document.querySelector('#stage input').valueAsNumber>0);
  await canvas.press('Home');
  await page.click('[data-view=full]');
  assert.equal(await zoom(),'0');
  const settled=async percentage=>{
    await page.waitForFunction(p=>document.querySelector('#stage .orbit:not([aria-busy])')?.getAttribute('aria-description')
      ?.includes('Zoom '+p+'%.'),percentage);
    return page.evaluate(()=>window.fitting);
  };
  assert.equal(await page.locator('#stage canvas').count(),1);
  assert.equal(await page.locator('[data-view=shoes]').count(),0);
  // Regardless of pointer height, zoom ends facing the student's eyes.
  for(const fraction of [.86,.5,.19]){
    await settled(0);
    await page.mouse.move(x,screen.y+screen.height*fraction);
    await page.mouse.wheel(0,-850);
    const close=await settled(100);
    assert.ok(headOn(close)&&Math.abs(close.eyeScreen[1])<1e-5,'pupils centred in close-up');
    assert.equal(close.camera[1],initial.camera[1]);
    assert.deepEqual(close.position,initial.position);
    await page.click('[data-view=full]');
  }
  await settled(0);
  await page.click('[data-view=right]');
  await page.click('[data-view=face]');
  const close=await settled(100);
  assert.ok(headOn(close));
  await page.mouse.move(x,y);
  await page.mouse.down();
  await page.mouse.move(x,y+120,{steps:4});
  await page.mouse.up();
  assert.deepEqual((await settled(100)).camera,close.camera,'vertical drag cannot pan off the face');
  await page.click('[data-view=full]');
  assert.deepEqual((await settled(0)).camera,initial.camera);
  for(const degrees of [180,0]){
    for(let i=0;i<6;i++)await canvas.press('ArrowRight');
    await page.waitForFunction(d=>document.querySelector('#stage .orbit')
      .getAttribute('aria-description')?.startsWith('Rotation '+d+' degrees.'),degrees);
  }
  await canvas.press('ArrowUp');
  assert.equal(await zoom(),'10');
  assert.ok(headOn(await settled(10)),'zoom keeps the lens at eye height');
  await canvas.press('ArrowDown');
  await pick('looks',2);
  await page.click('#undo-look');
  assert.equal(await selected('looks'),'0');
  await page.click('#redo-look');
  assert.equal(await selected('looks'),'2');
  await page.click('#shuffle');
  await page.click('#reset-look');
  assert.equal(await selected('looks'),'0');
  await part('Outfits only');
  await pick('outfits',10);
  assert.equal(await selected('outfits'),'10');
  await page.click('#tab-hair');
  assert.equal(await selected('hair'),'Ponytail');
  await pick('hair','Long curls');
  assert.equal(await selected('hair'),'Long curls');
  await page.click('#tab-outfit');
  assert.equal(await selected('jacket'),'Rugby');
  await page.click('#tab-looks');
  await pick('looks',2);
  await page.click('#tab-body');
  await page.getByRole('slider',{name:'Height'}).press('End');
  await page.locator('[data-key=skin] input').fill('#624931');
  await page.click('#tab-face');
  assert.equal(await zoom(),'100');
  const tall=await settled(100);
  assert.ok(tall.camera[1]>close.camera[1]+.18&&headOn(tall),'zoom tracks custom height');
  await pick('freckles','true');
  await page.click('#tab-extras');
  await pick('headwear','Turban');
  await page.click('#tab-hair');
  assert.equal(await page.locator('[data-key=hair] [aria-pressed=true]').count(),0);
  await page.getByRole('button',{name:'Remove turban'}).click();
  assert.equal(await selected('hair'),'Coils');
  await page.click('#undo-look');
  assert.ok(await page.isVisible('.hair-note'));
  await page.click('#tab-extras');
  assert.equal(await selected('headwear'),'Turban');
  await page.getByRole('button',{name:'Remove turban'}).click();
  assert.equal(await selected('headwear'),'None');
  await pick('headwear','Beanie');
  await part('Bags');
  await pick('bag','Rucksack');
  assert.equal(await zoom(),'0');
  assert.ok(headOn(await settled(0)),'bag selection keeps a straight-on full view');
  await page.click('#tab-hair');
  assert.ok(await page.isVisible('.hair-note'));
  await pick('hair','Locs');
  assert.ok(await page.isHidden('.hair-note'));
  await part('Colour');
  await pick('highlights','true');
  await pick('streakColour','#862e52');
  await part('Facial hair');
  await pick('beard','Van Dyke');
  await pick('matchBeard','false');
  await pick('beardColour','#b6834b');
  await page.click('#tab-outfit');
  await pick('jacket','Polo');
  assert.ok(await page.isHidden('[data-key=sleeves]'));
  await pick('jacket','Rugby');
  await pick('sleeves','#edb647');
  await part('Bottoms');
  await pick('pants','Shorts');
  await pick('socks','#9c2645');
  await part('Shoes');
  await pick('shoes','Runners');
  await pick('shoeTrim','#7466aa');
  await page.click('#tab-extras');
  await part('Jewellery');
  await pick('wrist','Watch');
  await page.keyboard.press('m');
  assert.ok(await page.isHidden('#atlas'));
  await page.click('#save-look');
  assert.ok(await page.evaluate(()=>toolkit.renderer.domElement.parentNode===document.body&&
    !toolkit.player.rig.parent.getObjectByName('Quadrangle fitting spot')));
  const look=await custom();
  for(const [key,value] of Object.entries({height:110,skin:'#624931',hair:'Locs',headwear:'None',
    highlights:true,streakColour:'#862e52',beard:'Van Dyke',matchBeard:false,beardColour:'#b6834b',
    jacket:'Rugby',sleeves:'#edb647',pants:'Shorts',socks:'#9c2645',shoes:'Runners',shoeTrim:'#7466aa',
    wrist:'Watch',bag:'Rucksack',freckles:true}))assert.equal(look[key],value,key);
  assert.equal(await chosen(),'custom');
  await page.reload({waitUntil:'commit'});
  await ready();
  await observeCamera();
  assert.equal(await chosen(),'custom');
  assert.deepEqual(await custom(),look);
  await page.click('#play');
  await page.evaluate(()=>toolkit.step(2));
  assert.deepEqual(await rig(),['custom','shadow']);
  assert.equal(await page.evaluate(()=>toolkit.player.rig.getObjectByName('custom').scale.y),1.1);
  const position=()=>page.evaluate(()=>toolkit.player.pos.toArray());
  const start=await position();
  await page.keyboard.press('u');
  assert.ok(await page.isVisible('#help')&&await page.isHidden('#studio'));
  assert.doesNotMatch(await page.textContent('#help'),/\bU\b|Customize/);
  const pause=async()=>{
    await page.keyboard.press('Escape');
    await page.waitForFunction(()=>document.querySelector('#pause').open&&!document.pointerLockElement);
  };
  await pause();
  await page.click('#pause-studio');
  await page.waitForFunction(()=>document.querySelector('#studio').open&&!document.pointerLockElement);
  assert.ok(await canvas.evaluate(el=>document.activeElement===el),'open with keyboard focus on the camera');
  await page.keyboard.down('w');
  await page.keyboard.press('Space');
  await page.evaluate(()=>toolkit.step(5));
  await page.keyboard.up('w');
  assert.ok(await page.isVisible('#studio'),'jump input must not dismiss the studio');
  assert.deepEqual(await position(),start);
  await page.click('#shuffle');
  await page.keyboard.press('Escape');
  assert.ok(await page.isHidden('#studio'));
  assert.deepEqual(await custom(),look);
  await page.click('#resume');
  await page.keyboard.press('v');
  assert.equal(await chosen(),'custom');
  assert.deepEqual(await rig(),['custom','shadow']);
  assert.doesNotMatch(await page.textContent('#help'),/\bV\b/);
  for(const id of ['female','male','custom']){
    await pause();
    await page.click('#pause-main');
    await page.click('label:has(input[name=character][value="'+id+'"])');
    await page.click('#play');
    assert.equal(await chosen(),id);
    assert.deepEqual(await rig(),[id,'shadow']);
    assert.deepEqual(await position(),start);
  }
  await pause();
  await page.click('#pause-studio');
  await page.setViewportSize({width:390,height:844});
  await page.click('#tab-body');
  assert.equal(await page.locator('[data-key=skin] input').inputValue(),'#624931');
  await page.getByRole('slider',{name:'Height'}).press('Home');
  await page.waitForFunction(y=>window.fitting.camera[1]<y,initial.camera[1]);
  assert.ok(headOn(await settled(0)),'shortest character at eye level on mobile');
  assert.ok(await page.evaluate(()=>document.querySelector('#save-look').getBoundingClientRect().bottom<=innerHeight));
  await page.click('#save-look');
  assert.equal((await custom()).height,90);
  assert.deepEqual(await position(),start);
  assert.deepEqual(await rig(),['custom','shadow']);
  await page.click('#pause-studio');
  await page.click('#tab-hair');
  await pick('hair','Bald');
  await page.click('#discard');
  assert.equal((await custom()).hair,'Locs');
  await page.evaluate(()=>{
    Storage.prototype.setItem=()=>{throw new DOMException('Storage blocked','SecurityError')};
  });
  await page.click('#pause-studio');
  await pick('looks',4);
  await page.click('#save-look');
  assert.equal(await page.evaluate(()=>toolkit.player.rig.getObjectByName('custom').scale.y),1.04);
  assert.equal((await custom()).height,90);
  assert.equal(await page.locator('#storage-note').evaluate(el=>el.hidden),false);
  assert.equal(await page.evaluate(()=>toolkit.renderer.getContext().getError()),0);
  assert.deepEqual(errors,[]);
  console.log('Character studio, 3D controls, customisation, persistence and menu switching passed.');
}finally{await browser.close()}
