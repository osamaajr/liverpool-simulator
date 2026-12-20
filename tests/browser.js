import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {chromium} from 'playwright';
import {approach as cathedralApproach} from '../src/landmarks/pleasant-steps.js';
import {stops} from '../src/map.js';
import {hillFront} from '../src/landmarks/brownlow-plan.js';
import {frontage} from '../src/landmarks/sherrington-plan.js';
import {pub,reception,retail} from '../src/landmarks/mount-pleasant.js';
import {hubWest,hubEast,hubDoors} from '../src/landmarks/hub-502.js';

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
  // Walk the two levels beside Sherrington using the actual player capsule.
  // A collision with a column or lamp, or the road showing through a step,
  // changes the distance travelled or the sequence of rises.
  const routes=[
    ['ramp',-26.8,1.82,24.7,0],['steps',-2,1.48,12,0],
    ['descent',12.2,1.92,-39.6,0],['pavement',-26.75,3.38,39.1,0],
    ['crossing',-12.4,9.1,0,-5.25],['311b',-5.29,2.24,0,-1.76],
    ['311a',7.35,7.64,0,-7.18],['exit',7.35,.56,0,6.49]
  ];
  async function checkWalk(name,frame,points,expected=[]){
    const result=await page.evaluate(([[x,z],...path])=>{
      const p=window.toolkit.player,steps=[];
      p.go(x,z);
      let airborne=false,error=0;
      for(const [X,Z] of path){
        const dx=p.pos.x-X,dz=p.pos.z-Z;
        p.look(Math.atan2(dx,dz),-.14);
        const frames=Math.round(60*Math.hypot(dx,dz)/3.45);
        dispatchEvent(new KeyboardEvent('keydown',{code:'KeyW'}));
        for(let i=0;i<frames;i++){
          const y=p.pos.y;
          p.update(1/60);
          if(!p.state.ground)airborne=true;
          if(Math.abs(p.pos.y-y)>.05)steps.push(Math.round(100*(p.pos.y-y)));
        }
        dispatchEvent(new KeyboardEvent('keyup',{code:'KeyW'}));
        error=Math.max(error,Math.hypot(X-p.pos.x,Z-p.pos.z));
      }
      return {steps,airborne,error};
    },points.map(([u,d])=>frame.xy(u,d)));
    assert.deepEqual(result.steps,expected,name);
    assert.ok(!result.airborne&&result.error<.06,name+' '+JSON.stringify(result));
  }
  for(const [name,u,d,du,dd] of routes){
    const expected=name==='steps'?Array(7).fill(14):name==='descent'?Array(7).fill(-14):[];
    await checkWalk(name,frontage,[[u,d],[u+du,d+dd]],expected);
  }
  // Follow the building side of the bus shelter, then pass between the
  // scooter row and the first stone seats on the Victoria side of the arch.
  const hillPath=[[4,1.8],[144.3,1.8],[144.3,2.26],[158,2.26]];
  await checkWalk('Brownlow east',hillFront,hillPath);
  await checkWalk('Brownlow west',hillFront,hillPath.slice().reverse());
  await checkWalk('Victoria Arch',hillFront,[[139.55,8],[139.55,-18],[139.55,8]]);
  await checkWalk('Crypt shelter',hillFront,[[35,18.45],[41.9,18.45]]);
  const {main,rear}=hubDoors;
  await checkWalk('502 main',hubWest,[[main,8],[main,.6]]);
  await checkWalk('502 steps',hubEast,[[rear,8],[rear,.68]],Array(9).fill(17));
  await checkWalk('502 descent',hubEast,[[rear,.7],[rear,8]],Array(9).fill(-17));
  // Keep the same capsule through both turns around the stair rails.
  const slopes=[[-.92,2.86],[5.97,2.86],[5.97,4.29],[10.89,4.29],
    [10.89,2.86],[22.68,2.86],[22.68,1.1],[rear,1.1]];
  await checkWalk('502 ramp ascent',hubEast,slopes);
  await checkWalk('502 ramp descent',hubEast,slopes.slice().reverse());
  await checkWalk('Guild Shop',reception,[[retail.front,3.19],[retail.front,-6]]);
  await checkWalk('Sphinx bridge',reception,[[pub.door,11.35],[pub.door,-3.55]],[17,17,17]);
  await checkWalk('Sphinx tables',reception,[[42,11.48],[74,11.48]]);
  await checkWalk('Garden gate',reception,[[55.93,8],[55.93,14.08]]);
  const world={xy:(x,z)=>[x,z]};
  for(const offset of [-7.5,0,7.5]){
    const climb=[[-2,offset],[25.7,offset]];
    await checkWalk('Cathedral approach',cathedralApproach,climb,Array(56).fill(14));
    await checkWalk('Cathedral return',cathedralApproach,climb.reverse(),Array(56).fill(-14));
  }
  await checkWalk('Garden to Sphinx',reception,[[55.93,14.08],[55.93,11.48],[pub.door,11.48],[pub.door,5.1]]);
  await checkWalk('502 service gate',world,[[-9.9,191.3],[1.9,196.3]]);
  await checkWalk('Car park gate',world,[[-30.6,221.5],[-20,226.8]]);
  await checkWalk('Cathedral driveway',world,[[-51.7,257],[-63.25,250]]);
  await checkWalk('Cycle shelter aisle',world,[[1.32,207.5],[1.32,211.5]]);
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
  console.log('Startup, rendering, map travel, reset, Sherrington, Guild Shop, Sphinx, 502, seating and scooters passed.');
} finally {
  await browser.close();
}
