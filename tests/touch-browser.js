// Exercise the production entry, import map, touch gestures and both orientations
// without exposing a development server or requiring a second game window.
import {sceneStorage} from '../tools/frame-stats.mjs';
import {chromium} from 'playwright';
import {resolve,sep} from 'node:path';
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
  const errors=[],requests=[];
  page.on('pageerror',e=>errors.push(e.message));
  const root=resolve('dist');
  await page.route('**/*',route=>{
    const url=new URL(route.request().url());
    const file=resolve(root,decodeURIComponent(url.pathname.slice(1))||'index.html');
    if(url.origin!=='http://localhost'||!file.startsWith(root+sep))return route.abort();
    requests.push(url.pathname);
    return route.fulfill({path:file});
  });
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
  assert.ok(!requests.some(url=>url.startsWith('/src/')));
  // The fitted campus uses ~996 MB of unique buffers and ~1,099 MB
  // of texture sources. Leave 10% headroom for new landmarks.
  const {geometryBytes,textureSourceBytes}=await page.evaluate(sceneStorage);
  assert.ok(geometryBytes>0 && geometryBytes<=1_096_000_000,'Review geometry usage: '+geometryBytes);
  assert.ok(textureSourceBytes>0 && textureSourceBytes<=1_209_000_000,'Review texture usage: '+textureSourceBytes);
  await page.tap('#play');
  await page.waitForSelector('#touch-stick');
  const client=await page.context().newCDPSession(page);
  const send=(type,...touchPoints)=>client.send('Input.dispatchTouchEvent',{type,touchPoints});
  async function waitForSprint(expected){
    if(manualFrames)await page.evaluate(()=>toolkit.step());
    await page.waitForFunction(value=>toolkit.player.state.sprint===value,expected);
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
    await waitForSprint(true);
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
  await page.tap('#touch-map');
  await page.waitForSelector('#atlas');
  await page.tap('#close-map');
  await page.waitForSelector('#touch-stick');
  assert.deepEqual(errors,[]);
  console.log('Hosted build, simultaneous move and look, cancellation, memory setting, pause and map passed');
} finally {
  await browser.close();
}
