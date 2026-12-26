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
    await page.waitForFunction(()=>window.toolkit&&!document.querySelector('#play').disabled,null,{timeout:240000});
    await page.evaluate(()=>toolkit.renderer.setAnimationLoop(null));
  };
  await page.goto(pathToFileURL(process.argv[2]||'Liverpool Simulator.html').href,{waitUntil:'commit'});
  await ready();
  const custom=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('liverpool-simulator.character.custom.v1')));
  const chosen=()=>page.inputValue('input[name=character]:checked');
  const pick=(key,value)=>page.click(`[data-key="${key}"] [data-value="${value}"]`);
  const selected=key=>page.getAttribute(`[data-key="${key}"] [aria-pressed=true]`,'data-value');
  const zoom=()=>page.inputValue('#stage input');
  const rig=()=>page.evaluate(()=>toolkit.player.rig.children.map(c=>c.isGroup?c.name:'shadow').sort());
  assert.equal(await chosen(),'female');
  await page.click('#customize');
  assert.equal(await page.locator('[data-key=looks] button').count(),9);
  const canvas=page.locator('#stage canvas');
  const screen=await canvas.boundingBox();
  const x=screen.x+screen.width/2,y=screen.y+screen.height/2;
  await page.mouse.move(x,y);
  const front=await canvas.screenshot();
  await page.mouse.down();
  await page.mouse.move(x+screen.width*.39,y,{steps:6});
  await page.mouse.up();
  assert.ok(!front.equals(await canvas.screenshot()),'drag rotates the preview');
  await page.mouse.wheel(0,-300);
  await page.waitForFunction(()=>document.querySelector('#stage input').valueAsNumber>0);
  await canvas.press('Home');
  await page.click('[data-view=full]');
  assert.equal(await zoom(),'0');
  for(const degrees of [180,0]){
    for(let i=0;i<6;i++)await canvas.press('ArrowRight');
    await page.waitForFunction(d=>document.querySelector('#stage canvas')
      .getAttribute('aria-description')?.startsWith('Rotation '+d+' degrees.'),degrees);
  }
  await canvas.press('ArrowUp');
  assert.equal(await zoom(),'10');
  await canvas.press('ArrowDown');
  await pick('looks',2);
  await page.click('#undo-look');
  assert.equal(await selected('looks'),'0');
  await page.click('#redo-look');
  assert.equal(await selected('looks'),'2');
  await page.click('#shuffle');
  await page.click('#reset-look');
  assert.equal(await selected('looks'),'0');
  await pick('looks',2);
  await page.click('#tab-body');
  await page.getByRole('slider',{name:'Height'}).press('End');
  await page.locator('[data-key=skin] input').fill('#624931');
  await page.click('#tab-face');
  assert.equal(await zoom(),'100');
  await pick('freckles','true');
  await page.click('#tab-extras');
  await pick('headwear','Beanie');
  await pick('bag','Rucksack');
  assert.equal(await zoom(),'0');
  await page.click('#tab-hair');
  assert.ok(await page.isVisible('.hair-note'));
  await pick('hair','Locs');
  assert.ok(await page.isHidden('.hair-note'));
  await page.click('#tab-outfit');
  await pick('jacket','Polo');
  assert.ok(await page.isHidden('[data-key=sleeves]'));
  await page.keyboard.press('m');
  assert.ok(await page.isHidden('#atlas'));
  await page.click('#save-look');
  const look=await custom();
  for(const [key,value] of Object.entries({height:110,skin:'#624931',hair:'Locs',headwear:'None',
    jacket:'Polo',bag:'Rucksack',freckles:true}))assert.equal(look[key],value,key);
  assert.equal(await chosen(),'custom');
  await page.reload({waitUntil:'commit'});
  await ready();
  assert.equal(await chosen(),'custom');
  assert.deepEqual(await custom(),look);
  await page.click('#play');
  await page.evaluate(()=>toolkit.step(2));
  assert.deepEqual(await rig(),['custom','shadow']);
  assert.equal(await page.evaluate(()=>toolkit.player.rig.getObjectByName('custom').scale.y),1.1);
  const position=()=>page.evaluate(()=>toolkit.player.pos.toArray());
  const start=await position();
  await page.keyboard.press('u');
  await page.waitForFunction(()=>document.querySelector('#studio').open&&!document.pointerLockElement);
  await page.click('#shuffle');
  await page.keyboard.press('Escape');
  assert.ok(await page.isHidden('#studio'));
  assert.deepEqual(await custom(),look);
  for(const id of ['female','male','custom']){
    await page.keyboard.press('v');
    assert.deepEqual(await rig(),[id,'shadow']);
  }
  await page.keyboard.press('u');
  await page.setViewportSize({width:390,height:844});
  await page.click('#tab-body');
  assert.equal(await page.locator('[data-key=skin] input').inputValue(),'#624931');
  await page.getByRole('slider',{name:'Height'}).press('Home');
  assert.ok(await page.evaluate(()=>document.querySelector('#save-look').getBoundingClientRect().bottom<=innerHeight));
  await page.click('#save-look');
  assert.equal((await custom()).height,90);
  assert.deepEqual(await position(),start);
  assert.deepEqual(await rig(),['custom','shadow']);
  await page.keyboard.press('u');
  await page.click('#tab-hair');
  await pick('hair','Bald');
  await page.click('#discard');
  assert.equal((await custom()).hair,'Locs');
  await page.evaluate(()=>{
    Storage.prototype.setItem=()=>{throw new DOMException('Storage blocked','SecurityError')};
  });
  await page.keyboard.press('u');
  await pick('looks',4);
  await page.click('#save-look');
  assert.equal(await page.evaluate(()=>toolkit.player.rig.getObjectByName('custom').scale.y),1.04);
  assert.equal((await custom()).height,90);
  assert.equal(await page.locator('#storage-note').evaluate(el=>el.hidden),false);
  assert.deepEqual(errors,[]);
  console.log('Character studio, 3D controls, customisation, persistence and in-game switching passed.');
}finally{await browser.close()}
