import assert from 'node:assert/strict';

// Like the campus route tests, the caller steps the renderer manually.
export async function checkPause(page){
  const key=k=>page.keyboard.press(k);
  const click=id=>page.click('#'+id);
  const pose=()=>page.evaluate(()=>{
    const p=toolkit.player;
    return [p.pos.toArray(),p.state.camPitch,p.state.camYaw,p.state.activity,p.state.speed,p.state.flying];
  });
  const paused=async()=>{
    await page.waitForFunction(()=>document.querySelector('#pause').open&&!document.pointerLockElement);
    assert.ok(await page.isHidden('main')&&await page.evaluate(()=>document.querySelector('aside').hidden));
  };
  const playing=async()=>{
    assert.ok(await page.isHidden('main')&&await page.isHidden('#pause')&&await page.evaluate(()=>!document.querySelector('aside').hidden));
  };

  await page.evaluate(()=>toolkit.step(1));
  const start=await pose();
  await key('n');
  assert.equal(await page.isChecked('#night'),true);
  await page.evaluate(()=>toolkit.step(1));
  await page.keyboard.down('w');
  await key('Escape');
  await paused();
  await page.keyboard.up('w');
  await key('c');await key('r');await key('f');
  await page.evaluate(()=>toolkit.step(30));
  assert.deepEqual(await pose(),start);
  await key('ArrowDown');await key('Enter');
  assert.ok(await page.isVisible('#atlas'));
  await key('Escape');
  await paused();
  await key('u');
  assert.ok(await page.isVisible('#studio'));
  await key('Escape');
  await paused();
  await click('pause-controls');
  await page.click('#bindings [data-mode=ride]');
  assert.match(await page.textContent('#shortcuts'),/Steer/);
  await key('Escape');
  await click('pause-audio');
  await page.locator('#ambience').press('Home');
  await click('muted');
  assert.equal(await page.textContent('output[for="ambience"]'),'0%');
  await key('Escape');
  await click('pause-settings');
  await click('night');
  assert.equal(await page.isChecked('#night'),false);
  await page.locator('#sensitivity').press('End');
  await page.locator('#fov').press('Home');
  await click('invert');await click('minimap');await click('hints');
  await key('Escape');await paused();
  await key('Escape');await playing();
  assert.deepEqual(await pose(),start);
  assert.ok(await page.isHidden('#help')&&await page.isHidden('#map'));
  // Simulate a drag even in a browser without pointer lock.
  await page.evaluate(()=>{
    document.querySelector('#view').dispatchEvent(new MouseEvent('mousedown',{button:0}));
    dispatchEvent(new MouseEvent('mousemove',{movementX:10,movementY:10}));
    dispatchEvent(new MouseEvent('mouseup'));
  });
  const [,pitch,yaw]=await pose();
  assert.ok(Math.abs(pitch-start[1]-.06)<1e-6&&Math.abs(yaw-start[2]+.06)<1e-6);

  await key('f');
  const flight=await pose();
  assert.equal(flight.at(-1),true);
  await key('r');
  assert.deepEqual(await pose(),flight);
  await page.evaluate(()=>dispatchEvent(new Event('blur')));
  await paused();
  await click('pause-audio');
  assert.equal(await page.inputValue('#ambience'),'0');
  assert.ok(await page.isChecked('#muted'));
  await click('audio-defaults');
  assert.equal(await page.inputValue('#ambience'),'55');
  assert.ok(!await page.isChecked('#muted'));
  await key('Escape');
  await click('pause-settings');
  assert.equal(await page.inputValue('#fov'),'50');
  await click('defaults');
  await click('pause-return');
  await click('pause-main');
  assert.ok(await page.isVisible('main'));
  await click('play');await playing();
  assert.deepEqual(await pose(),flight);
  assert.ok(await page.isVisible('#help')&&await page.isVisible('#map'));

  await key('m');await page.click('#transport [data-kind=car]');
  await page.evaluate(()=>{
    dispatchEvent(new KeyboardEvent('keydown',{code:'KeyW'}));
    toolkit.player.update(.07);
  });
  const car=await pose();
  assert.equal(car[3],'car');
  assert.ok(car[4]>0);
  await page.evaluate(()=>{
    Object.defineProperty(document,'hidden',{configurable:true,value:true});
    document.dispatchEvent(new Event('visibilitychange'));
    delete document.hidden;
    document.dispatchEvent(new Event('visibilitychange'));
    toolkit.step(30);
  });
  await paused();
  assert.deepEqual(await pose(),car);
  await click('resume');await playing();
  assert.deepEqual(await pose(),car);
  await key('r');
  assert.deepEqual(await pose(),car);
}
