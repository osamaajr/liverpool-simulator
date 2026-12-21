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
  await page.keyboard.press('m');
  await page.fill('#search', 'calisthenics');
  await page.keyboard.press('Enter');
  await checkLocation(100.52,213.81,.5);
  // Walk the ward drives, both pavements and the approaches to the DIF
  // and Quadrangle in both directions with the real player collider.
  const blockedDoverRoutes=await page.evaluate(()=>{
    const p=window.toolkit.player,blocked=[];
    const key=type=>dispatchEvent(new KeyboardEvent(type,{code:'KeyW'}));
    const along=(x,d=0)=>[x,-83.65+.089*x+d];
    const routes=[
      [along(32),along(-102)],
      [along(-16,-4.38),along(5,-4.38)],
      [along(-51,-4.18),along(-32,-4.18)],
      [along(-82,-3.95),along(-71,-3.95)],
      [along(11.4),[14.45,-121.57]],
      [along(-21.6),[-17.9,-130.59]],
      [along(-61.6),[-57.9,-134.13]],
      [along(25,8.76),along(-23,8.76)],
      [along(-77.96),[-78.73,-81.98]],
      [along(-73.8,8.35),along(-55,8.35)],
      [along(-81,8.2),along(-56,8.2)],
      [[-40,-77],[-37.3,-46]]
    ];
    for(const [a,b] of routes)for(const [from,to] of [[a,b],[b,a]]){
      const dx=to[0]-from[0],dz=to[1]-from[1];
      p.go(...from);p.look(Math.atan2(-dx,-dz),0);
      key('keydown');
      for(let i=0;i<Math.round(60*Math.hypot(dx,dz)/3.45);i++)p.update(1/60);
      key('keyup');
      if(Math.hypot(p.pos.x-to[0],p.pos.z-to[1])>.095)blocked.push({from,to,x:p.pos.x,z:p.pos.z});
    }
    return blocked;
  });
  assert.deepEqual(blockedDoverRoutes,[]);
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

  // Approach the University Square inscription from both sides and pass its ends.
  const wall=await page.evaluate(()=>{
    const p=window.toolkit.player;
    const key=(code,type='keydown')=>dispatchEvent(new KeyboardEvent(type,{code}));
    function approach(a,fromStreet=true){
      const r=fromStreet?39.3:36.1;
      p.go(91+r*Math.sin(a),92-r*Math.cos(a));
      p.look(fromStreet?Math.PI-a:-a,0);
      key('KeyW');
      for(let i=0;i<48;i++)p.update(1/60);
      key('KeyW','keyup');
      return Math.hypot(p.pos.x-91,p.pos.z-92);
    }
    const ends=[approach(.18),approach(.512)],back=approach(.24,false),front=approach(.24);
    key('KeyE');key('KeyE','keyup');p.update(1/60);
    const seated=p.state.activity==='bench';
    // This line passes directly through the former lamp position.
    p.go(108.4,52.38);p.look(Math.PI/2+.0835,0);key('KeyW');
    for(let i=0;i<180;i++)p.update(1/60);
    key('KeyW','keyup');
    const pathClear=Math.hypot(p.pos.x-98.09,p.pos.z-53.24)<.08;
    p.go(105.4,53.24);p.look(0);
    key('KeyE');key('KeyE','keyup');p.update(1/60);
    const mounted=p.state.activity==='scooter';
    key('KeyE');key('KeyE','keyup');p.update(1/60);
    return {ends,front,back,seated,pathClear,ride:mounted&&!p.state.activity};
  });
  assert.ok(Math.abs(wall.front-37.70)<.05 && Math.abs(wall.back-36.52)<.05,JSON.stringify(wall));
  assert.ok(wall.ends.every(r=>r<36.9),JSON.stringify(wall));
  assert.equal(wall.seated,false);
  assert.ok(wall.pathClear && wall.ride,JSON.stringify(wall));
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
