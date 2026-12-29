// Read the actual WebGL targets. Retain all four channels, colour space,
// dimensions and cube orientation, with no image conversion or resizing.
import {chromium} from 'playwright';
import {dirname,resolve,sep} from 'node:path';
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
import {packPath,root,sceneKey} from './reflection-pack.mjs';
import {probeSizes,reflectionBytes} from '../src/reflections.js';

const key=sceneKey();
const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||undefined});
try{
  const page=await browser.newPage();
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text())});
  // Collect the targets only in this tooling page, never in the player.
  const hook=`
    import {CubeCamera as Probe} from 'three';
    const capture=Probe.prototype.update;
    window.probes=[];
    Probe.prototype.update=function(...args){
      capture.apply(this,args);
      window.probes.push(this.renderTarget);
    };
  `;
  await page.route('**/*',route=>{
    const url=new URL(route.request().url());
    const file=resolve(root,decodeURIComponent(url.pathname.slice(1))||'index.html');
    if(url.origin!=='http://localhost'||!file.startsWith(resolve(root)+sep))return route.abort();
    if(url.pathname==='/src/main.js'){
      return route.fulfill({contentType:'text/javascript',body:hook+readFileSync(file,'utf8')});
    }
    return route.fulfill({path:file});
  });
  await page.goto('http://localhost/',{waitUntil:'commit'});
  await page.waitForFunction(()=>{
    if(document.getElementById('startup-error')?.open)throw Error(document.getElementById('startup-title').textContent);
    if(!window.toolkit||document.getElementById('play').disabled)return false;
    window.toolkit.renderer.setAnimationLoop(null);
    return true;
  },null,{timeout:240000});
  const sizes=await page.evaluate(()=>window.probes.map(t=>t.width));
  if(JSON.stringify(sizes)!==JSON.stringify(Object.values(probeSizes)))throw Error('Unexpected probes: '+sizes);
  const faces=[];
  for(let i=0;i<sizes.length;i++){
    for(let face=0;face<6;face++){
      const data=await page.evaluate(({i,face})=>{
        const {renderer}=window.toolkit,gl=renderer.getContext();
        const target=window.probes[i],size=target.width;
        const pixels=new Uint8Array(size*size*4);
        renderer.readRenderTargetPixels(target,0,0,size,size,pixels,face);
        if(gl.isContextLost()||gl.getError()||!pixels.some(x=>x))throw Error('Invalid cube face');
        let s='';
        for(let j=0;j<pixels.length;j+=32768)s+=String.fromCharCode(...pixels.subarray(j,j+32768));
        return btoa(s);
      },{i,face});
      faces.push(Buffer.from(data,'base64'));
    }
  }
  const raw=Buffer.concat(faces);
  if(errors.length)throw Error(errors.join('\n'));
  if(raw.length!==reflectionBytes||!key.equals(sceneKey()))throw Error('Campus changed during capture');
  const pack=Buffer.concat([key,gzipSync(raw,{level:9})]);
  mkdirSync(dirname(packPath),{recursive:true});
  writeFileSync(packPath,pack);
  console.log(`Saved ${faces.length} faces, ${raw.length} bytes in ${pack.length} bytes.`);
}finally{
  await browser.close();
}
