import {statSync,readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {parseArgs} from 'node:util';
import {chromium} from 'playwright';
import {summarize,regressions,sceneStorage} from './frame-stats.mjs';
import '../tests/import-map.js';
const {stops} = await import('../src/map.js');

const {values} = parseArgs({options:{
  mobile:{type:'boolean'}, quick:{type:'boolean'}, frames:{type:'string'},
  compare:{type:'string'}, passes:{type:'string'}
}});
const {quick, mobile = false} = values;
const frames = Number(values.frames ?? (quick ? 12 : 120));
if (!Number.isSafeInteger(frames) || frames < 1) throw new Error('Use a positive frame count');
const passes = Number(values.passes ?? 1);
if (!Number.isSafeInteger(passes) || passes < 1) throw new Error('Use a positive pass count');
const baseline = values.compare && JSON.parse(readFileSync(values.compare,'utf8'));
const viewport = mobile ? {width:390, height:844} : {width:960, height:600};
const deviceScaleFactor = quick ? .25 : mobile ? 2 : 1;
const bundle = 'Liverpool Simulator.html';
const views = ['The Quadrangle', 'Sports and Fitness Centre', 'Sydney Jones Library'];
const browser = await chromium.launch({
  channel:process.env.BROWSER_CHANNEL || undefined,
  args:['--enable-precise-memory-info', '--enable-webgl', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader']
});
try {
  const page = await browser.newPage({viewport, deviceScaleFactor, isMobile:mobile, hasTouch:mobile});
  const cdp = await page.context().newCDPSession(page);
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(pathToFileURL(bundle).href, {waitUntil:'commit'});
  await page.waitForFunction(() => {
    const status = document.querySelector('#status')?.textContent;
    if (status?.startsWith('Unable to load')) throw new Error(status);
    return window.toolkit && !document.querySelector('#play').disabled;
  }, null, {timeout:240000});
  const startup = await page.evaluate(() => {
    const readyMs = Math.round(performance.now());
    const {renderer} = window.toolkit;
    renderer.setAnimationLoop(null);
    document.getElementById('play').click();
    const gl = renderer.getContext();
    const debug = gl.getExtension('WEBGL_debug_renderer_info');
    return {readyMs, renderer:gl.getParameter(debug?.UNMASKED_RENDERER_WEBGL ?? gl.RENDERER),
      pixels:[gl.drawingBufferWidth, gl.drawingBufferHeight]};
  });
  const report = {browser:browser.version(), viewport, mobile, deviceScaleFactor, frames,
    offlineBytes:statSync(bundle).size, ...startup, scenes:{}};
  console.error('Ready', startup);
  for (let pass=1; pass<=passes; pass++) {
    for (const name of views) {
      const key = pass === 1 ? name : name + ' #' + pass;
      report.scenes[key] = await measure(name);
      console.error(key, report.scenes[key]);
    }
  }
  if (errors.length) throw new Error(errors.join('\n'));
  console.log(JSON.stringify(report,null,2));
  if (baseline) {
    const failures = regressions(baseline, report);
    if (failures.length) throw new Error(failures.join('\n'));
  }

  async function measure(name) {
    const [, x, z, yaw, pitch] = stops.find(stop => stop[0] === name);
    const sample = await page.evaluate(async ({x,z,yaw,pitch,frames}) => {
      const {player,renderer,step} = window.toolkit;
      const gl = renderer.getContext();
      const timer = gl.getExtension('EXT_disjoint_timer_query_webgl2');
      const interval = () => new Promise(resolve => requestAnimationFrame(() => resolve(performance.now())));
      player.go(x,z);
      Object.assign(player.state, {yaw,camYaw:yaw,camPitch:pitch,camDist:4.15});
      for (let i=0; i<4; ++i) { await interval(); step(); }
      const intervals = [], submit = [], gpu = [], queries = [];
      let start = await interval();
      for (let i=0; i<frames; ++i) {
        const query = timer && gl.createQuery();
        if (query) gl.beginQuery(timer.TIME_ELAPSED_EXT, query);
        const t = performance.now();
        step();
        submit.push(performance.now() - t);
        if (query) {
          gl.endQuery(timer.TIME_ELAPSED_EXT);
          queries.push(query);
        }
        const end = await interval();
        intervals.push(end - start);
        start = end;
      }
      const disjoint = timer && gl.getParameter(timer.GPU_DISJOINT_EXT);
      for (const query of queries) {
        if (!disjoint && gl.getQueryParameter(query, gl.QUERY_RESULT_AVAILABLE)) {
          gpu.push(gl.getQueryParameter(query, gl.QUERY_RESULT) / 1e6);
        }
        gl.deleteQuery(query);
      }
      if (gl.isContextLost() || gl.getError() !== gl.NO_ERROR) throw new Error('WebGL frame failed');
      const {calls, triangles} = renderer.info.render;
      if (!calls || !triangles) throw new Error('Empty frame');
      return {intervals,submit,gpu,calls,triangles,...renderer.info.memory};
    }, {x,z,yaw,pitch,frames});
    const storage = await page.evaluate(sceneStorage);
    await page.requestGC();
    const heapBytes = await page.evaluate(() => performance.memory?.usedJSHeapSize ?? null);
    const {usedSize,backingStorageSize} = await cdp.send('Runtime.getHeapUsage').catch(() => ({}));
    return summarize({...sample,storage,heapBytes,jsHeapBytes:usedSize ?? null,backingStorageBytes:backingStorageSize ?? null});
  }
} finally {
  await browser.close();
}
