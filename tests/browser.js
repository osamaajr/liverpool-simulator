import {pub,reception,retail,terrace} from '../src/landmarks/mount-pleasant.js';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {chromium} from 'playwright';
import {stops,more} from '../src/map.js';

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
  async function openAtlas(){
    await page.keyboard.press('m');
    // Let Chrome finish unlocking the mouse before resuming play.
    await page.waitForFunction(()=>!document.pointerLockElement);
  }
  await openAtlas();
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
  await openAtlas();
  await page.fill('#search', 'calisthenics');
  await page.keyboard.press('Enter');
  await checkLocation(100.52,213.81,.5);
  const gym=await page.evaluate(()=>{
    const p=window.toolkit.player;
    const key=(code,type='keydown')=>dispatchEvent(new KeyboardEvent(type,{code}));
    function walk(x,z,yaw,metres){
      p.go(x,z);p.look(yaw,0);key('KeyW');
      for(let i=0;i<Math.round(60*metres/3.45);i++)p.update(1/60);
      key('KeyW','keyup');
      return Math.hypot(p.pos.x-x,p.pos.z-z);
    }
    const south=Math.PI-.081;
    const paths=[walk(103.2,190,south,35),walk(94.15,190,south,35)];
    const below=walk(96.94,211,south,6);
    const blocked=walk(98.34,195.3,south,3);
    const seats=[[94.25,222.4],[98.66,194.43]].map(([x,z])=>{
      p.go(x,z);
      const start=p.pos.clone();
      key('KeyE');key('KeyE','keyup');p.update(1/60);
      const seated=p.state.activity;
      key('KeyE');key('KeyE','keyup');p.update(1/60);
      return seated==='bench'&&!p.state.activity&&p.pos.distanceTo(start)<.01;
    });
    return {paths,below,blocked,seats};
  });
  assert.ok(gym.paths.every(d=>d>34.5),JSON.stringify(gym));
  assert.ok(gym.below>5.8 && gym.blocked<1,JSON.stringify(gym));
  assert.deepEqual(gym.seats,[true,true]);
  // Compare total vertical travel with the net change to catch any crest or dip.
  async function checkWalk(name,frame,points,expected=[],monotone=false){
    const result=await page.evaluate(([[x,z],...path])=>{
      const p=window.toolkit.player,steps=[];
      p.go(x,z);
      const startY=p.pos.y;
      let airborne=false,error=0,vertical=0;
      for(const [X,Z] of path){
        const dx=p.pos.x-X,dz=p.pos.z-Z;
        p.look(Math.atan2(dx,dz),-.14);
        const frames=Math.round(60*Math.hypot(dx,dz)/3.45);
        dispatchEvent(new KeyboardEvent('keydown',{code:'KeyW'}));
        for(let i=0;i<frames;i++){
          const y=p.pos.y;
          p.update(1/60);
          vertical+=Math.abs(p.pos.y-y);
          if(!p.state.ground)airborne=true;
          if(Math.abs(p.pos.y-y)>.05)steps.push(Math.round(100*(p.pos.y-y)));
        }
        dispatchEvent(new KeyboardEvent('keyup',{code:'KeyW'}));
        error=Math.max(error,Math.hypot(X-p.pos.x,Z-p.pos.z));
      }
      return {steps,airborne,error,reversal:vertical-Math.abs(p.pos.y-startY)};
    },points.map(([u,d])=>frame.xy(u,d)));
    if(monotone)assert.ok(result.reversal<.001,name+' reverses grade '+result.reversal);
    assert.deepEqual(result.steps,expected,name);
    assert.ok(!result.airborne&&result.error<.06,name+' '+JSON.stringify(result));
  }
  await checkWalk('Guild Shop',reception,[[retail.front,3.19],[retail.front,.65]]);
  await checkWalk('Sphinx bridge',reception,[[pub.door,7.58],[pub.door,1.1]],[17,17,17]);
  await checkWalk('Sphinx descent',reception,[[pub.door,1.1],[pub.door,7.58]],[-17,-17,-17]);
  const pubWalk=[[26.85,3.12],[39.67,3.12],[pub.door,3.12],[62.9,3.12],
    [65.6,3.93],[71.5,3.93],[72.13,4.38],[74.28,4.38],[74.28,2.96]];
  await checkWalk('Shop to 502 along Sphinx windows',reception,pubWalk,[],true);
  await checkWalk('502 to shop',reception,pubWalk.slice().reverse(),[],true);
  await checkWalk('Cashpoint to Sphinx',reception,[[39.67,1.07],[39.67,2.77],[pub.door,2.77],[pub.door,1.1]]);
  const tableWalk=[[39.67,2.77],[39.67,7.58],[74,7.58]];
  await checkWalk('Sphinx tables',reception,tableWalk,[],true);
  await checkWalk('502 to cashpoint along the hedge',reception,tableWalk.slice().reverse(),[],true);
  for(const name of ['The Sphinx','Sphinx Garden']){
    const [,x,z]=[...stops,...more].find(([title])=>title===name);
    await openAtlas();
    await page.fill('#search',name);
    await page.keyboard.press('Enter');
    await checkLocation(x,z,.05);
  }
  await checkWalk('Garden gate',reception,[[terrace.gate,7.36],[terrace.gate,10.18]]);
  await checkWalk('Garden to Sphinx',reception,[[terrace.gate,10.18],[terrace.gate,7.58],[pub.door,7.58],[pub.door,1.18]],[17,17,17]);
  // Exercise the merged furniture and scooter instances.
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
