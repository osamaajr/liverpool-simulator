import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {gzipSync} from 'node:zlib';
import {reflectionBytes} from '../src/reflections.js';

test('the site preserves image URLs and publishes only reflections matching this campus', async t=>{
  const root=mkdtempSync(join(tmpdir(),'campus-site-'));
  t.after(()=>rmSync(root,{recursive:true,force:true}));
  for(const folder of ['tools','docs/images','src','vendor','data','assets'])mkdirSync(join(root,folder),{recursive:true});
  symlinkSync(join(process.cwd(), 'node_modules'), join(root,'node_modules'), process.platform==='win32'?'junction':'dir');
  for(const file of ['package.json','tools/build-site.mjs','tools/reflection-pack.mjs','src/reflections.js']){
    copyFileSync(file,join(root,file));
  }
  const hash=createHash('sha256').update('original').digest('hex');
  const archived='docs/images/One View.jpg', changed='docs/images/Changed.jpg', added='docs/images/New.jpg';
  writeFileSync(join(root,'tools/guide-images.json'),JSON.stringify({[archived]:hash,[changed]:hash}));
  for(const path of [archived,changed,added,'Guide.md','.env.local']){
    writeFileSync(join(root,path),path===changed?'edited':'original');
  }
  const entry='<script type="module" src="./src/main.js"></script>';
  writeFileSync(join(root,'index.html'),'<head></head>'+entry);
  writeFileSync(join(root,'src/main.js'),"import './part.js';");
  writeFileSync(join(root,'src/part.js'),"window.loaded = true;");
  const out=path=>join(root,'dist',path);
  const build=(subdomain='')=>execFileSync(process.execPath,['tools/build-site.mjs'],{
    cwd:root,env:{...process.env,CAMPUS_WORKERS_SUBDOMAIN:subdomain},stdio:'pipe'
  });
  build();
  const game=()=>readFileSync(out('index.html'),'utf8').match(/src="\.\/(campus-[\w-]+\.js)"/)[1];
  const first=game();
  assert.match(readFileSync(out(first),'utf8'), /window\.loaded/);
  assert.ok(existsSync(out('src/main.js')));
  assert.match(readFileSync(out('index.html'),'utf8'), /rel="preload" href="\.\/data\/liverpool.json"/);
  assert.ok(!existsSync(out(archived)));
  assert.ok(!existsSync(out('.env.local')));
  assert.ok(!existsSync(out('tools/guide-images.json')));
  for(const path of [changed,added,'Guide.md']){
    assert.deepEqual(readFileSync(out(path)),readFileSync(join(root,path)));
  }
  const html=()=>readFileSync(out('index.html'),'utf8');
  assert.doesNotMatch(html(),/campus-reflections/);
  assert.doesNotMatch(html(),/campus-online/);
  writeFileSync(join(root,'wrangler.json'),JSON.stringify({
    name:'test-campus',vars:{GAME_ORIGIN:'https://campus.example'}
  }));
  build('school');
  assert.ok(html().includes('data-origin="https://campus.example" data-endpoint="wss://test-campus.school.workers.dev/campus"'));
  assert.ok(!existsSync(out('wrangler.json')));
  assert.throws(()=>build('example.test'),/Invalid public campus/);
  const {sceneKey,packPath}=await import(pathToFileURL(join(root,'tools/reflection-pack.mjs')));
  const payload=gzipSync(Buffer.alloc(reflectionBytes));
  const digest=createHash('sha256').update(payload).digest();
  const packName='reflections-'+digest.toString('hex').slice(0,16)+'.bin';
  writeFileSync(packPath,Buffer.concat([sceneKey(),payload]));
  build();
  assert.doesNotMatch(html(),/campus-online/);
  assert.ok(html().includes(packName));
  assert.ok(html().includes('sha256-'+digest.toString('base64')));
  assert.deepEqual(readFileSync(out(packName)),payload);
  writeFileSync(join(root,changed),'original');
  writeFileSync(join(root,'src/part.js'), 'window.updated = true;');
  build();
  assert.notEqual(game(), first);
  assert.ok(!existsSync(out(first)));
  assert.ok(!existsSync(out(changed)));
  assert.ok(!existsSync(out(packName)));
  assert.doesNotMatch(html(),/campus-reflections/);
});

test('only main deploys automatically and image fallback stays on the public Blob store',()=>{
  const config=JSON.parse(readFileSync('vercel.json','utf8'));
  assert.deepEqual(config.git.deploymentEnabled,{'**':false,main:true});
  const rule=config.rewrites.find(r=>r.source==='/docs/images/:path*');
  const url=new URL(rule.destination);
  assert.equal(url.protocol,'https:');
  assert.ok(url.hostname.endsWith('.public.blob.vercel-storage.com'));
  assert.equal(url.pathname,rule.source);
});
