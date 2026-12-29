import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {instrument} from '../tools/districts.mjs';
import {serveBuild} from './hosted-site.js';

// Windows CI has no dedicated gaming GPU. Use the real desktop canvas and
// controls but step only the frames needed to validate rendered output.
const browser=await chromium.launch({
  channel:process.env.BROWSER_CHANNEL||undefined,
  args:['--enable-webgl','--enable-unsafe-swiftshader']
});
try{
  const page=await browser.newPage({viewport:{width:1366,height:768}});
  page.setDefaultTimeout(120000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text())});
  await serveBuild(page);
  await page.addInitScript(instrument);
  await page.goto('http://localhost/',{waitUntil:'commit'});
  await page.waitForFunction(()=>{
    if(document.querySelector('#startup-error[open]'))throw Error(document.getElementById('startup-title').textContent);
    if(!window.toolkit||document.getElementById('play').disabled)return false;
    toolkit.renderer.setAnimationLoop(null);
    return true;
  },null,{timeout:300000});
  const stats=await page.evaluate(()=>{
    const gl=toolkit.renderer.getContext(),debug=gl.getExtension('WEBGL_debug_renderer_info');
    return {
      graphics:gl.getParameter(debug?.UNMASKED_RENDERER_WEBGL||gl.RENDERER),
      readyMs:Math.round(performance.now()),peakBytes:gl.districtStats().peakBytes,
      pack:!!document.getElementById('campus-reflections')
    };
  });
  console.log(process.platform,browser.version(),stats);
  if(stats.pack)assert.ok(stats.peakBytes>0&&stats.peakBytes<1_600_000_000,'Review startup graphics allocations');
  await page.click('#play');
  await page.keyboard.down('w');
  const frame=await page.evaluate(()=>{
    const {player,renderer,step}=toolkit,gl=renderer.getContext();
    const start=player.pos.clone();
    step(3);
    const width=gl.drawingBufferWidth,row=new Uint8Array(width*4);
    gl.readPixels(0,Math.floor(gl.drawingBufferHeight/2),width,1,gl.RGBA,gl.UNSIGNED_BYTE,row);
    return {moved:player.pos.distanceTo(start),colors:new Set(new Uint32Array(row.buffer)).size,
      triangles:renderer.info.render.triangles,valid:!gl.isContextLost()&&gl.getError()===gl.NO_ERROR};
  });
  await page.keyboard.up('w');
  console.log('Desktop gameplay',frame);
  assert.ok(frame.moved>0&&frame.colors>10&&frame.triangles>0&&frame.valid);
  assert.deepEqual(errors,[]);
}finally{
  await browser.close();
}
