import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

test('the site skips only verified images and keeps new or edited images at their original URLs', t=>{
  const root=mkdtempSync(join(tmpdir(),'campus-site-'));
  t.after(()=>rmSync(root,{recursive:true,force:true}));
  for(const folder of ['tools','docs/images','src','vendor','data'])mkdirSync(join(root,folder),{recursive:true});
  symlinkSync(join(process.cwd(), 'node_modules'), join(root,'node_modules'), 'dir');
  copyFileSync('tools/build-site.mjs',join(root,'tools/build-site.mjs'));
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
  const build=()=>execFileSync(process.execPath,['tools/build-site.mjs'],{cwd:root});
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
  writeFileSync(join(root,changed),'original');
  writeFileSync(join(root,'src/part.js'), 'window.updated = true;');
  build();
  assert.notEqual(game(), first);
  assert.ok(!existsSync(out(first)));
  assert.ok(!existsSync(out(changed)));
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
