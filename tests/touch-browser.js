// Exercise the production entry, import map, touch gestures and both orientations
// without exposing a development server or requiring a second game window.
import {sceneStorage} from '../tools/frame-stats.mjs';
import {chromium} from 'playwright';
import {serveBuild} from './hosted-site.js';
import assert from 'node:assert/strict';

const browser=await chromium.launch({
  channel:process.env.BROWSER_CHANNEL||undefined,
  args:['--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']
});
try {
  const page=await browser.newPage({
    viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1
  });
  const manualFrames=Boolean(process.env.CI);
  if(manualFrames)page.setDefaultTimeout(120000);
  const errors=[];
  const site=await serveBuild(page),{requests}=site;
  // Exercise the hybrid-GPU fallback without downgrading the requested
  // WebGL version or anti-aliasing on the second attempt.
  await page.addInitScript(()=>{
    const get=HTMLCanvasElement.prototype.getContext;
    window.adapters=[];
    HTMLCanvasElement.prototype.getContext=function(type,options){
      if(this.id==='view'&&type==='webgl2'){
        window.adapters.push([options?.powerPreference,options?.antialias]);
        if(options?.powerPreference==='high-performance')return null;
      }
      return get.call(this,type,options);
    };
  });
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://localhost/',{waitUntil:'commit'});
  await page.waitForFunction(manual=>{
    const status=document.getElementById('status')?.textContent;
    if(status?.startsWith('Unable to load'))throw Error(status);
    if(!window.toolkit||document.getElementById('play').disabled)return false;
    // Software WebGL can queue many seconds of rendering ahead of the
    // next tap. Keep real touch events and the full phone viewport, but
    // step gameplay explicitly in CI as in the desktop browser suite.
    if(manual)toolkit.renderer.setAnimationLoop(null);
    return true;
  },manualFrames,{timeout:240000});
  assert.equal(requests.filter(url=>url.startsWith('/campus-')).length,1);
  assert.deepEqual(await page.evaluate(()=>window.adapters.slice(0,2)),[['high-performance',true],['default',true]]);
  assert.ok(!requests.some(url=>url.startsWith('/src/')));
  if(await page.locator('#campus-reflections').count()){
    assert.equal(requests.filter(url=>url.startsWith('/reflections-')).length,1);
    // Rendering all 30 cube faces uploads >300 textures before play.
    const resident=await page.evaluate(()=>toolkit.renderer.info.memory.textures);
    assert.ok(resident>0&&resident<260,'Check startup texture uploads: '+resident);
  }
  // Count full-detail CPU sources separately from textures resident on the GPU.
  const {geometryBytes,textureSourceBytes}=await page.evaluate(sceneStorage);
  assert.ok(geometryBytes>0 && geometryBytes<=1_003_000_000,'Review geometry usage: '+geometryBytes);
  assert.ok(textureSourceBytes>0 && textureSourceBytes<=1_209_000_000,'Review texture usage: '+textureSourceBytes);
  await page.tap('#play');
  await page.waitForSelector('#touch-stick');
  const client=await page.context().newCDPSession(page);
  const send=(type,...touchPoints)=>client.send('Input.dispatchTouchEvent',{type,touchPoints});
  async function waitForSprint(expected,yaw){
    // A completed CDP request can precede pointermove or pointercancel.
    // Wait for the real stick and camera handlers before stepping a paused
    // game. Polling input should never queue another full WebGL render.
    await page.waitForFunction(({expected,yaw})=>{
      const handle=document.querySelector('#touch-stick').firstElementChild;
      return Boolean(handle.style.transform)===expected&&
        (!expected||toolkit.player.state.camYaw!==yaw);
    },{expected,yaw});
    if(manualFrames)await page.evaluate(()=>toolkit.step());
    await page.waitForFunction(value=>toolkit.player.state.sprint===value,expected);
  }
  async function checkPerformanceControls(){
    const shift=page.locator('#touch-actions [data-key=ShiftRight]');
    for(const [name,label] of [['sports coupé','Pops'],['rally hatch','Drift']]){
      assert.ok(await page.evaluate(name=>toolkit.player.startRide(name),name));
      // The HUD refreshes on wall time, even when CI steps manually.
      await page.waitForFunction(({label,manualFrames})=>{
        if(manualFrames)toolkit.step();
        const button=document.querySelector('#touch-actions [data-key=ShiftRight]');
        return !button.hidden&&button.textContent===label;
      },{label,manualFrames},{timeout:15000});
      const buttons=await page.locator('#touch-actions').boundingBox(),speed=await page.locator('#speed').boundingBox();
      assert.ok(speed.y+speed.height<=buttons.y,'Driving controls obscure the speedometer');
      await shift.tap();
      if(manualFrames)assert.equal(await page.evaluate(()=>{
        const p=toolkit.player;
        p.update(1/60);
        return p.rig.parent.getObjectByName('Exhaust flames').visible;
      }),label==='Pops');
    }
    await page.evaluate(()=>toolkit.player.go(0,0));
  }
  const state=()=>page.evaluate(()=>{
    const {pos,state}=toolkit.player;
    return {x:pos.x,z:pos.z,yaw:state.camYaw,sprint:state.sprint};
  });
  for(const [width,height] of [[390,844],[844,390]]){
    await page.setViewportSize({width,height});
    await page.waitForFunction(w=>innerWidth===w,width);
    const {x,y,width:size}=await page.locator('#touch-stick').boundingBox();
    const stick={x:x+size/2,y:y+size*.05,id:1};
    const aim={x:width*.65,y:height*.46,id:2};
    const before=await state();
    await send('touchStart',stick);
    await send('touchStart',stick,aim);
    await send('touchMove',stick,{...aim,x:aim.x-45});
    await waitForSprint(true,before.yaw);
    const during=await state();
    assert.notEqual(during.yaw,before.yaw);
    assert.ok(Math.hypot(during.x-before.x,during.z-before.z)>0);
    await send('touchCancel');
    await waitForSprint(false);
    assert.ok(await page.evaluate(()=>{
      const {renderer}=toolkit;
      const gl=renderer.getContext();
      return renderer.info.render.calls>0&&!gl.isContextLost()&&gl.getError()===gl.NO_ERROR;
    }),'The phone viewport must render a valid frame');
    if(process.env.CAPTURE_TOUCH)await page.screenshot({path:'.snaps/touch-'+width+'.png'});
    await checkPerformanceControls();
    await page.tap('#touch-pause');
    await page.waitForSelector('#pause[open]');
    await page.tap('#pause-settings');
    const portrait=height>width;
    assert.equal(await page.isChecked('#streaming'),!portrait);
    await page.tap('#streaming');
    assert.equal(await page.isChecked('#streaming'),portrait);
    assert.equal(await page.isChecked('[name=quality][value=auto]'),true);
    if(process.env.CAPTURE_TOUCH)await page.screenshot({path:'.snaps/settings-'+width+'.png'});
    await page.tap('#pause-return');
    await page.tap('#resume');
  }
  await page.tap('#touch-actions [data-key=KeyC]');
  assert.equal(await page.evaluate(()=>toolkit.player.state.firstPerson),true);
  await page.tap('#touch-actions [data-key=KeyC]');
  assert.ok(await page.evaluate(()=>toolkit.player.startRide('bike')));
  for(const view of [1,0]){
    await page.tap('#touch-actions [data-key=KeyC]');
    assert.equal(await page.evaluate(()=>toolkit.player.state.cabView),view);
  }
  await page.evaluate(()=>toolkit.player.go(0,0));
  await page.tap('#touch-map');
  await page.waitForSelector('#atlas');
  await page.tap('#close-map');
  await page.waitForSelector('#touch-stick');
  assert.deepEqual(errors,[]);
  console.log('Hosted build, simultaneous move and look, cancellation, memory setting, pause and map passed');

  // Exercise failure paths in an actual browser. Reuse this session so
  // retry must preserve the player's settings across a real navigation.
  async function recovery(title){
    await page.waitForSelector('#startup-error[open]');
    assert.equal(await page.textContent('#startup-title'),title);
    assert.ok(await page.isEnabled('#startup-retry'));
    assert.ok(await page.isDisabled('#play'));
  }
  const preferences=()=>page.evaluate(()=>[
    localStorage.getItem('liverpool-simulator.character'),
    localStorage.getItem('liverpool-simulator.settings.v1')
  ]);
  await page.evaluate(()=>{
    localStorage.setItem('liverpool-simulator.character','male');
    const canvas=toolkit.renderer.domElement;
    const lose=toolkit.renderer.getContext().getExtension('WEBGL_lose_context');
    if(lose)lose.loseContext();
    else canvas.dispatchEvent(new Event('webglcontextlost'));
  });
  await recovery('Graphics interrupted');
  const saved=await preferences();
  assert.ok(saved.every(Boolean));
  site.failure='module';
  await Promise.all([page.waitForEvent('load'),page.click('#startup-retry')]);
  await recovery('Game files unavailable');
  assert.deepEqual(await preferences(),saved);
  site.failure='map';
  await page.reload();
  await recovery('Map data unavailable');
  site.failure=null;
  await page.addInitScript(()=>{
    const get=HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext=function(type,...args){
      return type==='webgl2'?null:get.call(this,type,...args);
    };
  });
  await page.reload();
  await recovery('WebGL 2 unavailable');
  assert.deepEqual(await preferences(),saved);
  console.log('Graphics loss, retry, missing script, invalid map and disabled WebGL recovery passed');
} finally {
  await browser.close();
}
