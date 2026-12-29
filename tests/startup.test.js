import test from 'node:test';
import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
import {readFileSync} from 'node:fs';

const html = readFileSync('index.html','utf8');
const code = html.match(/<script id="campus-boot">([\s\S]*?)<\/script>/)[1];

function fixture() {
  const document = new EventTarget();
  const nodes = new Map();
  function get(id) {
    assert.ok(html.includes('id="'+id+'"'));
    if (!nodes.has(id)) nodes.set(id,new EventTarget());
    return nodes.get(id);
  }
  document.getElementById = get;
  const dialog = get('startup-error');
  let openings = 0, reloads = 0;
  dialog.showModal = () => openings++;
  const window = {};
  runInNewContext(code, {
    document, window, console:{error(){}}, location:{reload(){reloads++}},
    setTimeout,clearTimeout,requestAnimationFrame:callback=>queueMicrotask(callback)
  });
  return {get,boot:window.campusBoot,loaded:()=>document.dispatchEvent(new Event('DOMContentLoaded')),
    title:()=>get('startup-title').textContent,openings:()=>openings,reloads:()=>reloads};
}

test('module download or evaluation failure leaves a manual retry in both builds', () => {
  assert.ok(html.indexOf(code) > html.indexOf('</head>'));
  assert.ok(html.indexOf(code) < html.indexOf('<script type="module"'));
  const page = fixture();
  page.loaded();
  assert.match(page.title(),/Game files/);
  assert.match(page.get('status').textContent,/^Unable to load/);
  assert.equal(page.reloads(),0);
  page.get('startup-retry').onclick();
  assert.equal(page.reloads(),1);
});

test('slow startup can continue past DOMContentLoaded and later identify the failed phase', async () => {
  for (const [phase,title] of [['graphics',/WebGL 2/],['data',/Map data/],['terrain',/Campus/]]) {
    const page = fixture();
    const loading = page.boot.stage(phase);
    page.loaded();
    await loading;
    assert.equal(page.openings(),0);
    page.boot.fail(new SyntaxError('private diagnostic'));
    assert.match(page.title(),title);
    assert.doesNotMatch(page.get('startup-help').textContent,/private diagnostic/);
    assert.equal(page.reloads(),0);
  }
});

test('context loss stops active rendering once and cannot re-enable Play', async () => {
  const page = fixture(), loops = [];
  await page.boot.stage('graphics');
  const gl = {isContextLost:()=>false};
  page.boot.attach({getContext:()=>gl,setAnimationLoop:value=>loops.push(value)});
  page.boot.finish();
  page.loaded();
  assert.equal(page.openings(),0);
  page.get('view').dispatchEvent(new Event('webglcontextlost'));
  page.get('view').dispatchEvent(new Event('webglcontextlost'));
  assert.deepEqual(loops,[null]);
  assert.equal(page.openings(),1);
  assert.equal(page.get('play').disabled,true);
  assert.match(page.title(),/Graphics interrupted/);
  assert.throws(page.boot.finish,/stopped/);
  assert.equal(page.reloads(),0);
});

test('startup notices a lost context before its event arrives', async () => {
  const page = fixture();
  await page.boot.stage('graphics');
  assert.throws(()=>page.boot.attach({getContext:()=>({isContextLost:()=>true}),setAnimationLoop(){}}),/stopped/);
  assert.match(page.title(),/Graphics interrupted/);
  assert.equal(page.reloads(),0);
});
