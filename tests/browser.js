import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {chromium} from 'playwright';
import {stops} from '../src/map.js';

const browser = await chromium.launch({
  channel: process.env.BROWSER_CHANNEL || undefined,
  args: ['--enable-webgl', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader']
});
try {
  const page = await browser.newPage({viewport: {width: 800, height: 600}});
  const errors = [];
  page.on('pageerror', error => { errors.push(error.message); console.error(error); });
  page.setDefaultTimeout(120000);
  await page.goto(pathToFileURL('Liverpool Simulator.html').href, {waitUntil: 'commit'});
  await page.waitForFunction(() => window.toolkit && !document.querySelector('#play').disabled);
  await page.evaluate(() => window.toolkit.renderer.setAnimationLoop(null));
  await page.click('#play');
  await page.keyboard.press('m');
  const [name, x, z] = stops.find(([label]) => label === 'School of Architecture');
  await page.fill('#search', name);
  await page.keyboard.press('Enter');

  async function checkLocation(x, z, radius = 0) {
    const state = await page.evaluate(() => {
      const {player, renderer, step} = window.toolkit;
      const arrival = player.pos.toArray();
      step(2);
      return {
        playing: document.querySelector('#atlas').hidden && !document.querySelector('aside').hidden,
        rendered: renderer.info.render.calls > 0 && !renderer.getContext().isContextLost(),
        arrival, position: player.pos.toArray()
      };
    });
    assert.ok(state.playing && state.rendered, JSON.stringify(state));
    const [px, py, pz] = state.position;
    // Map travel searches nearby pavement for an unobstructed view.
    const [ax, , az] = state.arrival;
    assert.ok(Math.hypot(ax-x, az-z) <= radius, JSON.stringify(state));
    // The collision solver can move the player away from nearby walls after arrival.
    assert.ok(Number.isFinite(py) && Math.hypot(px-ax, pz-az) < 1, JSON.stringify(state));
  }
  await checkLocation(x, z, 7);
  await page.keyboard.press('r');
  const [, startX, startZ] = stops.find(([label]) => label === 'The Quadrangle');
  await checkLocation(startX, startZ);
  // Exercise the actual merged furniture and scooter instances in the offline build.
  const interactions=await page.evaluate(()=>{
    const p=window.toolkit.player;
    const key=(code,type='keydown',repeat=false)=>dispatchEvent(new KeyboardEvent(type,{code,repeat}));
    const toggle=()=>{
      key('KeyE');
      key('KeyE','keydown',true);
      key('KeyE','keyup');
      p.update(1/60);
    };
    p.go(60.35,-14.15); // Ashton Street study counter
    const approach=p.pos.clone();
    toggle();
    const seated=p.state.activity;
    toggle();
    const returned=p.pos.distanceTo(approach);
    p.go(-47.89,72.67); // north end of the west scooter row
    p.look(0);
    toggle();
    const start=p.pos.clone();
    key('KeyW');
    for(let i=0;i<60;i++)p.update(1/60);
    key('KeyW','keyup');
    const travelled=start.distanceTo(p.pos);
    toggle();
    const parked=p.prompt;
    toggle();
    const remounted=p.state.activity;
    p.go(0,0);
    return {seated,returned,travelled,parked,remounted,reset:p.state.activity};
  });
  assert.equal(interactions.seated,'stool');
  assert.ok(interactions.returned<.01);
  assert.ok(interactions.travelled>6 && interactions.travelled<=9);
  assert.equal(interactions.parked,'Ride scooter');
  assert.equal(interactions.remounted,'scooter');
  assert.equal(interactions.reset,null);
  assert.deepEqual(errors, []);
  console.log('Startup, rendering, map travel, reset, seating and scooter controls passed.');
} finally {
  await browser.close();
}
