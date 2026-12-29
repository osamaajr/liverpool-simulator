// Run from a checkout with an up-to-date offline file, e.g.
// BROWSER_CHANNEL=chrome node tools/districts.mjs --virtual --streaming > /tmp/districts.json
import {pathToFileURL} from 'node:url';
import {parseArgs} from 'node:util';

// Playwright installs this before Three.js starts. Intercept allocations, not
// draw calls or binds. Query the binding on allocation to respect VAOs and units.
export function instrument(api = WebGL2RenderingContext.prototype) {
  const contexts = new WeakMap();
  function track(gl) {
    const sizes = new WeakMap();
    const counter = () => ({created:0, deleted:0, requestedBytes:0, liveBytes:0});
    const stats = {buffers:counter(), textures:counter(), peakBytes:0, liveBytes:0};
    const binding = new Map([
      [gl.ARRAY_BUFFER,gl.ARRAY_BUFFER_BINDING],
      [gl.ELEMENT_ARRAY_BUFFER,gl.ELEMENT_ARRAY_BUFFER_BINDING],
      [gl.PIXEL_PACK_BUFFER,gl.PIXEL_PACK_BUFFER_BINDING],
      [gl.PIXEL_UNPACK_BUFFER,gl.PIXEL_UNPACK_BUFFER_BINDING],
      [gl.COPY_READ_BUFFER,gl.COPY_READ_BUFFER_BINDING],
      [gl.COPY_WRITE_BUFFER,gl.COPY_WRITE_BUFFER_BINDING],
      [gl.UNIFORM_BUFFER,gl.UNIFORM_BUFFER_BINDING],
      [gl.TRANSFORM_FEEDBACK_BUFFER,gl.TRANSFORM_FEEDBACK_BUFFER_BINDING],
      [gl.TEXTURE_2D,gl.TEXTURE_BINDING_2D],
      [gl.TEXTURE_CUBE_MAP,gl.TEXTURE_BINDING_CUBE_MAP]
    ]);
    const bytes = new Map();
    function formats(size, names) {
      for (const name of names.split(' ')) bytes.set(gl[name],size);
    }
    formats(1,'R8 R8_SNORM R8I R8UI');
    formats(2,'RG8 RG8_SNORM RG8I RG8UI R16F R16I R16UI RGB565 RGB5_A1 RGBA4 DEPTH_COMPONENT16');
    formats(3,'RGB8 SRGB8 RGB8_SNORM RGB8I RGB8UI DEPTH_COMPONENT24');
    formats(4,'RGBA8 SRGB8_ALPHA8 RGBA8_SNORM RGBA8I RGBA8UI R32F R32I R32UI RG16F RG16I RG16UI DEPTH24_STENCIL8 DEPTH_COMPONENT32F RGB10_A2 RGB10_A2UI R11F_G11F_B10F RGB9_E5');
    formats(6,'RGB16F RGB16I RGB16UI');
    formats(8,'RG32F RG32I RG32UI RGBA16F RGBA16I RGBA16UI DEPTH32F_STENCIL8');
    formats(12,'RGB32F RGB32I RGB32UI');
    formats(16,'RGBA32F RGBA32I RGBA32UI');

    function allocate(bucket,target,size) {
      const handle = gl.getParameter(binding.get(target));
      if (!sizes.has(handle)) throw new Error('Untracked WebGL allocation for target ' + target);
      const delta = size - sizes.get(handle);
      sizes.set(handle,size);
      bucket.requestedBytes += size;
      bucket.liveBytes += delta;
      stats.liveBytes += delta;
      stats.peakBytes = Math.max(stats.peakBytes,stats.liveBytes);
    }
    return {
      stats,
      create(bucket,handle) {
        if (!handle) throw new Error('WebGL allocation failed');
        sizes.set(handle,0);
        stats[bucket].created++;
      },
      remove(bucket,handle) {
        if (!sizes.has(handle)) return;
        stats[bucket].deleted++;
        stats[bucket].liveBytes -= sizes.get(handle);
        stats.liveBytes -= sizes.get(handle);
        sizes.delete(handle);
      },
      bufferData(target,data,usage,offset=0,length=0) {
        const unit = data?.BYTES_PER_ELEMENT ?? 1;
        const size = typeof data === 'number' ? data : length ? length * unit : data.byteLength - offset * unit;
        allocate(stats.buffers,target,size);
      },
      texStorage2D(target,levels,format,width,height) {
        if (!bytes.has(format)) throw new Error('Unknown WebGL texture format ' + format);
        let pixels = 0;
        for (let i=0; i<levels; ++i) {
          pixels += width * height;
          width = Math.max(1,width >> 1);
          height = Math.max(1,height >> 1);
        }
        allocate(stats.textures,target,pixels * bytes.get(format) * (target === gl.TEXTURE_CUBE_MAP ? 6 : 1));
      }
    };
  }
  function wrap(name,record) {
    const call = api[name];
    api[name] = function(...args) {
      const value = call.apply(this,args);
      if (!contexts.has(this)) contexts.set(this,track(this));
      record(contexts.get(this),value,args);
      return value;
    };
  }
  for (const [kind,bucket] of [['Buffer','buffers'],['Texture','textures']]) {
    wrap('create'+kind,(log,handle) => log.create(bucket,handle));
    wrap('delete'+kind,(log,_,[handle]) => log.remove(bucket,handle));
  }
  for (const name of ['bufferData','texStorage2D']) wrap(name,(log,_,args) => log[name](...args));
  api.districtStats = function() { return structuredClone(contexts.get(this).stats); };
}

async function run() {
  const {values} = parseArgs({options:{
    virtual:{type:'boolean',default:false}, streaming:{type:'boolean',default:false},
    hold:{type:'string',default:'24'}, frames:{type:'string',default:'120'}
  }});
  const hold = Number(values.hold), frames = Number(values.frames);
  if (![hold,frames].every(n => Number.isSafeInteger(n) && n > 0)) throw new Error('Use positive whole seconds and frames');
  const {chromium} = await import('playwright');
  await import('../tests/import-map.js');
  const {stops} = await import('../src/map.js');
  const route = ['The Quadrangle','Vine Court','Liverpool Bio Innovation Hub','International College','The Quadrangle'];
  const browser = await chromium.launch({channel:process.env.BROWSER_CHANNEL || undefined,
    args:['--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']});
  try {
    const page = await browser.newPage({viewport:{width:960,height:600}, deviceScaleFactor:.25});
    const errors = [];
    page.on('pageerror',error => errors.push(error.message));
    await page.addInitScript(instrument);
    if(values.streaming)await page.addInitScript(()=>{
      localStorage.setItem('liverpool-simulator.settings.v1',JSON.stringify({streaming:true}));
    });
    await page.goto(pathToFileURL('Liverpool Simulator.html').href,{waitUntil:'commit'});
    await page.waitForFunction(() => {
      const status = document.querySelector('#status')?.textContent;
      if (status?.startsWith('Unable to load')) throw new Error(status);
      return window.toolkit && !document.querySelector('#play').disabled;
    },null,{timeout:240000});
    const report = await page.evaluate(async ({route,hold,frames,virtual,streaming}) => {
      const {renderer,player,step} = window.toolkit;
      renderer.setAnimationLoop(null);
      if(Boolean(document.getElementById('streaming')?.checked)!==streaming)throw new Error('Unexpected district streaming setting');
      const gl = renderer.getContext();
      const results = [];
      function record(name,stage) {
        const stats = gl.districtStats();
        const {calls,triangles} = renderer.info.render;
        if (gl.isContextLost() || gl.getError() !== gl.NO_ERROR) throw new Error('WebGL failure at ' + name);
        if (!calls || !triangles || !stats.buffers.liveBytes || !stats.textures.liveBytes) throw new Error('Empty frame or allocations at ' + name);
        results.push({name,stage,calls,triangles,...stats});
      }
      record('Title','startup');
      document.getElementById('play').click();
      const now = performance.now.bind(performance);
      let offset = 0;
      if (virtual) performance.now = () => now() + offset;
      async function frame() { await new Promise(requestAnimationFrame); step(); }
      for (const [name,x,z,yaw,pitch] of route) {
        player.go(x,z);
        Object.assign(player.state,{yaw,camYaw:yaw,camPitch:pitch,camDist:4.15});
        await frame();
        record(name,'arrival');
        for (let i=0; i<hold; i++) {
          if (virtual) offset += 1000;
          else await new Promise(resolve => setTimeout(resolve,1000));
          await frame();
        }
        for (let i=0; i<frames; i++) await frame();
        record(name,'settled');
      }
      return {holdSeconds:hold,trailingFrames:frames,virtual,streaming,pixels:[gl.drawingBufferWidth,gl.drawingBufferHeight],results};
    },{route:route.map(name=>stops.find(stop=>stop[0]===name).slice(0,5)),hold,frames,virtual:values.virtual,streaming:values.streaming});
    if (errors.length) throw new Error(errors.join('\n'));
    console.log(JSON.stringify({
      browser:browser.version(),
      scope:'Requested WebGL2 bufferData and texStorage2D payloads including mips and cube faces. Live bytes subtract replacements and explicit deletes.',
      exclusions:'No driver padding, delayed frees, GC, texImage2D, 3D textures, renderbuffers, framebuffer or JS memory. Instrumented run is for resource counts only.',
      ...report
    },null,2));
  } finally {
    await browser.close();
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await run();
