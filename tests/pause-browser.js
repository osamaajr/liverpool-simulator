import assert from 'node:assert/strict';
import {SUNRISE,SUNSET,formatTime} from '../src/time-of-day.js';

// Like the campus route tests, the caller steps the renderer manually.
export async function checkPause(page){
  const key=k=>page.keyboard.press(k);
  const click=id=>page.click('#'+id);
  const saveClock=()=>page.evaluate(()=>{
    dispatchEvent(new Event('pagehide'));
    return JSON.parse(localStorage.getItem('liverpool-simulator.settings.v1')).time;
  });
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
  assert.equal(await page.inputValue('#time'),'1380');
  assert.ok(await page.isChecked('#cycle'));
  await page.evaluate(()=>toolkit.step(1));
  const advanced=await saveClock();
  assert.ok(advanced>1380&&advanced<1381);
  await page.keyboard.down('w');
  await key('Escape');
  await paused();
  await page.keyboard.up('w');
  await key('c');await key('r');await key('f');
  await page.evaluate(()=>toolkit.step(30));
  assert.deepEqual(await pose(),start);
  assert.equal(await saveClock(),advanced);
  await key('ArrowDown');await key('Enter');
  assert.ok(await page.isVisible('#atlas'));
  await key('Escape');
  await paused();
  await key('u');
  await paused();
  assert.ok(await page.isHidden('#studio'));
  assert.equal(await page.locator('#pause-studio kbd').count(),0);
  await click('pause-studio');
  assert.ok(await page.isVisible('#studio'));
  await key('Escape');
  await paused();
  await click('pause-controls');
  assert.doesNotMatch(await page.textContent('#shortcuts'),/Character studio/);
  await page.click('#bindings [data-mode=ride]');
  assert.match(await page.textContent('#shortcuts'),/Steer/);
  await key('Escape');
  await click('pause-audio');
  await page.locator('#ambience').press('Home');
  await click('muted');
  assert.equal(await page.textContent('output[for="ambience"]'),'0%');
  await key('Escape');
  await click('pause-settings');
  assert.equal(await page.textContent('#time-value'),'23:00');
  assert.equal(await page.textContent('output[for="scenery"]'),'100%');
  await page.locator('#scenery').press('Home');
  assert.equal(await page.textContent('output[for="scenery"]'),'40%');
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('liverpool-simulator.settings.v1')).scenery),40);
  await page.locator('#scenery').press('End');
  assert.equal(await page.isChecked('#streaming'),false);
  await click('streaming');
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('liverpool-simulator.settings.v1')).streaming),true);
  await page.selectOption('#dayLength','60');
  await click('cycle');
  assert.ok(await page.isDisabled('#dayLength'));
  const light=()=>page.evaluate(()=>{
    // Render the paused time preview once with the animation loop disabled.
    toolkit.step(1);
    const scene=toolkit.player.rig.parent;
    const sky=scene.children.find(o=>o.material?.uniforms?.uSkyRotation).material.uniforms;
    return {sun:sky.uSunDir.value.toArray(),twilight:sky.uTwilight.value,
      night:sky.uNight.value,lamps:scene.getObjectByName('Campus lamp glow').visible,
      birds:scene.getObjectByName('Campus gulls').visible};
  });
  for(const [phase,minute] of [['sunrise',SUNRISE],['sunset',SUNSET],['night',1380],['day',720]]){
    const button='#time-presets [data-phase='+phase+']';
    await page.click(button);
    assert.equal(await page.getAttribute(button,'aria-current'),'time');
    assert.equal(await page.textContent('#time-value'),formatTime(minute));
    const {sun,twilight,night,lamps,birds}=await light();
    if(phase==='sunrise'||phase==='sunset'){
      assert.ok(twilight>.99&&lamps);
      assert.ok(phase==='sunrise'?sun[0]>0:sun[0]<0);
    }else{
      assert.equal(lamps,phase==='night');
      assert.equal(birds,phase==='day');
      assert.equal(night,phase==='night'?1:0);
    }
  }
  await page.locator('#time').press('End');
  assert.equal(await page.textContent('#time-value'),'23:59');
  await page.locator('#time').press('Home');
  assert.equal(await page.textContent('#time-value'),'00:00');
  await page.locator('#time').press('ArrowRight');
  assert.equal(await page.textContent('#time-value'),'00:01');
  await page.locator('#sensitivity').press('End');
  await page.locator('#fov').press('Home');
  await click('invert');await click('minimap');await click('hints');
  await key('Escape');await paused();
  await key('Escape');await playing();
  assert.deepEqual(await pose(),start);
  assert.ok(await page.isHidden('#help')&&await page.isHidden('#map'));
  await page.evaluate(()=>toolkit.step(2));
  assert.equal(await saveClock(),1,'holding time still allows gameplay');
  await key('n');
  assert.equal(await page.inputValue('#time'),'720');
  assert.ok(!await page.isChecked('#cycle'));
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
  assert.equal(await page.inputValue('#dayLength'),'60');
  assert.equal(await page.textContent('#time-value'),'12:00');
  assert.equal(await page.isChecked('#streaming'),true);
  await click('defaults');
  assert.equal(await page.isChecked('#streaming'),false);
  assert.equal(await page.inputValue('#dayLength'),'30');
  assert.ok(await page.isEnabled('#dayLength')&&await page.isChecked('#cycle'));
  assert.equal(await page.textContent('#time-value'),'14:00');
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
