import {checkPause} from './pause-browser.js';
import {checkActivities} from './activities-browser.js';
import {checkTransport} from './transport-browser.js';
import {checkResearch} from './research-browser.js';
import {checkGreatNewton} from './newton-browser.js';
import {checkEngineeringHill} from './engineering-hill-browser.js';
import {checkEngineering} from './dif-browser.js';
import {checkBrownlow} from './brownlow-browser.js';
import {rampApproach,rampStop} from '../src/landmarks/library-entry.js';
import {plazaApproach} from '../src/landmarks/library-plaza.js';
import {checkAbercromby} from './abercromby-browser.js';
import {checkOxford} from './oxford-browser.js';
import {checkMulberry} from './mulberry-browser.js';
import {checkDentistry} from './dentistry-browser.js';
import {checkPembroke} from './pembroke-browser.js';
import {checkDerby} from './west-derby-browser.js';
import {checkDover} from './dover-browser.js';
import {checkElectronics} from './electronics-browser.js';
import {checkEastGarden} from './chemistry-walk-browser.js';
import {checkAshtonStreet} from './ashton-road-browser.js';
import {checkQuadrangle} from './quad-browser.js';
import {checkSports} from './sports-browser.js';
import {checkPaddington} from './paddington-browser.js';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {chromium} from 'playwright';
import {stops,more} from '../src/map.js';
import {mifFront,axis as chatham,support} from '../src/landmarks/chatham-plan.js';
import {track} from '../src/landmarks/chatham-track.js';
import {approach as cathedralApproach} from '../src/landmarks/pleasant-steps.js';
import {arcade} from '../src/landmarks/alsop-arcade.js';
import {hill} from '../src/landmarks/brownlow-east.js';
import {kerb,hillEnd,crownPoint} from '../src/landmarks/crown-plan.js';
import {lab,lifeDoor,bioDoor,rossDoor,duncanDoor} from '../src/landmarks/life-plan.js';
import {checkMyrtle} from './myrtle-browser.js';
import {checkSouthWalk} from './south-browser.js';
import {checkBeach} from './beach-browser.js';
import {checkLennon} from './lennon-browser.js';
import {checkGroveStreet} from './grove-browser.js';
import {checkPeachStreet} from './peach-browser.js';
import {line} from '../src/landmarks/exterior.js';
import {busStops,hillFront} from '../src/landmarks/brownlow-plan.js';
import {westFace,stairAxis,risers,lower,spur,gardenPath} from '../src/landmarks/precinct-plan.js';
import {frontage} from '../src/landmarks/sherrington-plan.js';
import {pub,reception,retail,terrace} from '../src/landmarks/mount-pleasant.js';
import {hubWest,hubEast,hubDoors} from '../src/landmarks/hub-502.js';
import {plaza as library,westRoute} from '../src/landmarks/library-walk.js';
import {approach as librarySteps} from '../src/landmarks/library-steps.js';

const browser = await chromium.launch({
  channel: process.env.BROWSER_CHANNEL || undefined,
  args: ['--enable-webgl', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader']
});
try {
  // The title screen renders before Play is enabled. Reduce the initial
  // software framebuffer too, while keeping the full CSS viewport.
  const page = await browser.newPage({
    viewport: {width: 800, height: 600},
    deviceScaleFactor: process.env.CI ? 0.25 : 1
  });
  const errors = [];
  page.on('pageerror', error => { errors.push(error.message); console.error(error); });
  page.setDefaultTimeout(120000);
  await page.goto(pathToFileURL('Liverpool Simulator.html').href, {waitUntil: 'commit'});
  await page.waitForFunction(() => {
    const status=document.querySelector('#status')?.textContent;
    if(status?.startsWith('Unable to load'))throw new Error(status);
    return window.toolkit && !document.querySelector('#play').disabled;
  }, null, {timeout: 240000});
  await page.evaluate(() => window.toolkit.renderer.setAnimationLoop(null));
  // Keep the full UI viewport and route coverage on software-rendered CI runners.
  if (process.env.CI) {
    await page.evaluate(() => window.toolkit.renderer.setPixelRatio(0.25));
  }
  await checkActivities(page);
  await page.click('#play');
  async function openAtlas(){
    await page.keyboard.press('m');
    // Let Chrome finish unlocking the mouse before resuming play.
    await page.waitForFunction(()=>!document.pointerLockElement);
  }
  await openAtlas();
  assert.equal(await page.evaluate(()=>document.activeElement.id),'search');
  assert.ok(await page.evaluate(()=>{
    const board=document.querySelector('#board').getBoundingClientRect();
    const paper=document.querySelector('.paper').getBoundingClientRect();
    return board.height>0&&board.top>=paper.top-1&&board.bottom<=paper.bottom+1&&
      board.left>=paper.left-1&&board.right<=paper.right+1;
  }),'The entire campus should fit in the map panel');
  const places=()=>page.locator('#places button').allTextContents();
  const overview=await places();
  assert.equal(overview.length,16);
  for(const [q,expected] of [
    ['502',['502 Teaching Hub']],['Guild',['Guild of Students']],
    ['SJL',['Sydney Jones Library']],['library',['Harold Cohen Library','Sydney Jones Library']],
    ['table tennis',['Table tennis']],['car park',[]],['ramp',[]],['',overview]
  ]){
    await page.fill('#search',q);
    assert.deepEqual(await places(),expected,q);
    assert.deepEqual(await page.$$eval('#board .pin',pins=>pins.map(p=>p.title)),expected,q);
    assert.equal(await page.isVisible('#none'),!expected.length);
  }
  const [name, x, z] = stops.find(([label]) => label === 'School of Architecture');
  await page.fill('#search', name);
  await page.keyboard.press('Enter');

  async function checkLocation(x, z, radius = 0) {
    if (process.env.CI) console.log('Checking map arrival', x, z);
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
  const position=()=>page.evaluate(()=>toolkit.player.pos.toArray());
  const beforeR=await position();
  await page.keyboard.press('r');
  assert.deepEqual(await position(),beforeR);
  await openAtlas();
  const [startName, startX, startZ] = stops.find(([label]) => label === 'The Quadrangle');
  await page.fill('#search', startName);
  await page.keyboard.press('Enter');
  await checkLocation(startX, startZ, 7);
  await openAtlas();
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
    const exercises=[[94.25,222.4],[98.66,194.43]].map(([x,z])=>{
      p.go(x,z);
      const start=p.pos.clone(),prompt=p.prompt;
      key('KeyE');key('KeyE','keyup');p.update(1/60);
      const active=p.state.activity;
      key('KeyE');key('KeyE','keyup');p.update(1/60);
      return [prompt,active,!p.state.activity&&p.pos.distanceTo(start)<.01];
    });
    return {paths,below,blocked,exercises};
  });
  assert.ok(gym.paths.every(d=>d>34.5),JSON.stringify(gym));
  assert.ok(gym.below>5.8 && gym.blocked<1,JSON.stringify(gym));
  assert.deepEqual(gym.exercises,[['Chest press','workout',true],['Sit-ups','workout',true]]);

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
  // Walk the two levels beside Sherrington using the actual player capsule.
  // A collision with a column or lamp, or the road showing through a step,
  // changes the distance travelled or the sequence of rises.
  const routes=[
    ['ramp',-26.8,1.82,24.7,0],['steps',-2,1.48,12,0],
    ['descent',12.2,1.92,-39.6,0],['pavement',-26.75,3.38,39.1,0],
    ['crossing',-12.4,9.1,0,-5.25],['311b',-5.29,2.24,0,-1.76],
    ['311a',7.35,7.64,0,-7.18],['exit',7.35,.56,0,6.49]
  ];
  async function checkWalk(name,frame,points,expected=[],monotone=false){
    const result=await page.evaluate(([[x,z],...path])=>{
      const p=window.toolkit.player,steps=[];
      p.go(x,z);
      // A level landing follows the survey. Check the constructed grade
      // relative to it, but keep measuring actual step heights in world space.
      const grade=()=>p.pos.y-window.toolkit.shift(p.pos.x,p.pos.z);
      const startY=grade();
      let previous=startY;
      let airborne=false,error=0,vertical=0;
      for(const [X,Z] of path){
        const dx=p.pos.x-X,dz=p.pos.z-Z;
        p.look(Math.atan2(dx,dz),-.14);
        const frames=Math.round(60*Math.hypot(dx,dz)/3.45);
        dispatchEvent(new KeyboardEvent('keydown',{code:'KeyW'}));
        for(let i=0;i<frames;i++){
          const y=p.pos.y;
          p.update(1/60);
          const current=grade();
          vertical+=Math.abs(current-previous);
          previous=current;
          if(!p.state.ground)airborne=true;
          if(Math.abs(p.pos.y-y)>.05)steps.push(Math.round(100*(p.pos.y-y)));
        }
        dispatchEvent(new KeyboardEvent('keyup',{code:'KeyW'}));
        error=Math.max(error,Math.hypot(X-p.pos.x,Z-p.pos.z));
      }
      return {steps,airborne,error,reversal:vertical-Math.abs(previous-startY)};
    },points.map(([u,d])=>frame.xy(u,d)));
    if(monotone)assert.ok(result.reversal<.001,name+' reverses grade '+result.reversal);
    assert.deepEqual(result.steps,expected,name);
    assert.ok(!result.airborne&&result.error<.06,name+' '+JSON.stringify(result));
  }
  // Follow the Campus walks link for the detailed route starts below.
  await page.evaluate(()=>{location.hash='waypoints'});
  await checkResearch(page,openAtlas,checkLocation,checkWalk);
  await checkQuadrangle(page,openAtlas,checkLocation,checkWalk);
  await checkSports(page,openAtlas,checkLocation,checkWalk);
  await checkOxford(page,openAtlas,checkLocation,checkWalk);
  await checkAbercromby(page,openAtlas,checkLocation,checkWalk);
  await checkGreatNewton(page,openAtlas,checkLocation,checkWalk);
  await checkEngineeringHill(page,openAtlas,checkLocation,checkWalk);
  await checkEngineering(page,openAtlas,checkLocation,checkWalk);
  await checkDover(page,openAtlas,checkLocation,checkWalk);
  await checkElectronics(page,openAtlas,checkLocation,checkWalk);
  await checkEastGarden(page,openAtlas,checkLocation,checkWalk);
  await checkBrownlow(page,openAtlas,checkLocation,checkWalk);
  await checkAshtonStreet(page,openAtlas,checkLocation,checkWalk);
  await checkMulberry(page,openAtlas,checkLocation,checkWalk);
  await checkDentistry(page,openAtlas,checkLocation,checkWalk);
  await checkPembroke(page,openAtlas,checkLocation,checkWalk);
  await checkDerby(page,checkWalk,checkLocation,openAtlas);
  await openAtlas();
  await page.fill('#search','Barbara Hepworth');
  await page.keyboard.press('Enter');
  await checkLocation(...library.xy(...librarySteps[0]),.05);
  await checkWalk('Sydney Jones ascent',library,librarySteps,Array(13).fill(12),true);
  await checkWalk('Covered walk to the entrance',library,westRoute.slice(librarySteps.length-1));
  await checkWalk('Entrance to the covered walk',library,westRoute.slice(librarySteps.length-1).reverse());
  await checkWalk('Sydney Jones descent',library,librarySteps.slice().reverse(),Array(13).fill(-12),true);
  for(const z of [-42.16,-40.34]){
    await checkWalk('Sydney Jones bridge edge '+z,library,[[-5.28,z],[.6,z],[-5.28,z]]);
  }
  await openAtlas();
  await page.fill('#search','Library Plaza');
  await page.keyboard.press('Enter');
  await checkLocation(...library.xy(-12.36,10.85),.05);
  await checkWalk('Chatham to the library doors',library,plazaApproach,Array(8).fill(17),true);
  await checkWalk('Library doors to Chatham',library,plazaApproach.slice().reverse(),Array(8).fill(-17),true);
  await checkWalk('Library west lawn and corner',library,[[-11.6,-38],[-11.6,4.45],[.26,4.45]]);
  await checkWalk('Pavement beside the plaza stair',library,[[-2,13],[-2,50]]);
  await openAtlas();
  await page.fill('#search','Sydney Jones · ramp');
  await page.keyboard.press('Enter');
  await checkLocation(...library.xy(...rampStop),.05);
  await checkWalk('Library entrance ramp',library,rampApproach,[],true);
  await checkWalk('Library ramp descent',library,rampApproach.slice().reverse(),[],true);
  for(const x of [13.78,17.31]){
    await checkWalk('Library ramp edge '+x,library,[[x,20.45],[x+1.97,8.32]],[],true);
  }
  for(const x of [10.25,13.34]){
    const steps=[[x,13.7],[x,6.3]];
    await checkWalk('Library entrance steps '+x,library,steps,Array(4).fill(17),true);
    await checkWalk('Library entrance descent '+x,library,steps.slice().reverse(),Array(4).fill(-17),true);
  }
  await openAtlas();
  await page.fill('#search','MIF');
  await page.keyboard.press('Enter');
  await checkLocation(...mifFront.xy(0,35),.05);
  await checkWalk('MIF main doors',mifFront,[[0,35],[0,1.93],[0,35]]);
  await checkWalk('MIF north path',mifFront,[[-14.04,7],[-14.04,-17]]);
  await checkWalk('MIF south path',mifFront,[[24.7,10],[24.7,-43]]);
  const {door,foot}=support;
  const up=[[-6.47,foot+1],[-6.47,door],[-7.56,door]];
  await checkWalk('Student Support ramp ascent',chatham,up,[],true);
  await checkWalk('Student Support ramp descent',chatham,up.slice().reverse(),[],true);
  for(const u of [-track.lane/2,track.lane/2]){
    await checkWalk('Chatham lane '+u,chatham,[[u,track.start],[u,track.start+track.length],[u,track.start]]);
  }
  await checkWalk('Chadwick to MIF via Three Uprights',chatham,
    [[-4.86,70.7],[36.86,79.52],[37.22,93.65],[0,93.65]]);
  await checkWalk('East pavement',chatham,[[6.63,6],[6.63,109]]);
  await checkWalk('West pavement',chatham,[[-6.15,6],[-6.15,59],[-4.89,69],[-4.89,80],[-6.15,89],[-6.15,109]]);
  await checkWalk('Track to Peach Street under Chadwick Tower',chatham,[[0,113.49],[-57.23,113.49]]);
  const steps=[[-29.93,113.3],[-29.93,106.93]];
  await checkWalk('Chadwick Tower steps',chatham,steps,[12,12,12],true);
  await checkWalk('Chadwick Tower steps down',chatham,steps.slice().reverse(),[-12,-12,-12],true);
  const towerRamp=[[-16.87,113.3],[-16.87,107.16],[-18.98,107.16],[-18.98,111.25],[-20.84,111.25],
    [-20.84,107.13],[-24.15,107.13],[-24.15,108.12],[-29.93,108.12],[-29.93,106.93]];
  await checkWalk('Muspratt ramp',chatham,towerRamp,[],true);
  await checkWalk('Muspratt ramp down',chatham,towerRamp.slice().reverse(),[],true);
  await checkWalk('Past the service canopy to Oliver Lodge',chatham,
    [[-57.38,113.95],[-57.38,125.34],[-40.2,125.34],[-40.2,130.36],[-5.84,130.36],[1.86,130.36],[1.86,139.22]]);
  await checkWalk('Flat aisle inside the covered court',chatham,[[-53.12,126.82],[-20.64,126.82],[-20.64,130.85]]);
  const lodgeRoute=[[0,106.76],[0,126],[1.92,131],[1.92,152],[.01,162],[.01,194]];
  await checkWalk('Running track to Oxford Street and back',chatham,
    [...lodgeRoute,...lodgeRoute.slice(0,-1).reverse()]);
  await checkWalk('Oliver Lodge east landing and both approaches',chatham,
    [[4.71,150.03],[4.71,140.36],[5.12,140.36],[4.71,140.36],[4.71,132.67]]);
  await checkWalk('Surface Science glazed entrance',chatham,
    [[-1.98,157.96],[-3.92,155.46],[-4.48,152.99]]);
  await checkWalk('Surface Science to the west courtyard',chatham,
    [[-2.07,160.64],[-14.26,160.64],[-14.26,166.59],[-23.06,166.59]]);
  for(const [query,title] of [['Student Support','School of Physical Sciences'],['100m running track','Chatham Street'],['Three Uprights','Three Uprights'],
    ['Muspratt','Chadwick Tower'],['Chesnut Street','Chadwick Tower Court'],['13.5','Car Park 13.5'],
    ['208','Oliver Lodge Building'],['210','Surface Science Research Centre'],
    ['Oliver Lodge Courtyard','Oliver Lodge Courtyard'],['Oliver Lodge Passage','Oliver Lodge Passage']]){
    const [,x,z]=more.find(([name])=>name===title);
    await openAtlas();
    await page.fill('#search',query);
    await page.keyboard.press('Enter');
    await checkLocation(x,z,.07);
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
  await checkWalk('Science Park to west steps',hillFront,[[-54,18.68],[28,18.68],[-54,18.68]]);
  const stepCm=Math.round(lower*100/risers);
  await checkWalk('Crypt west steps and both doors',westFace,
    [[-9.72,stairAxis],[29.05,stairAxis],[-9.72,stairAxis]],
    [...Array(risers).fill(stepCm),...Array(risers).fill(-stepCm)]);
  for(const query of ['West Garden','IC2','Duckinfield Street']){
    const [,x,z]=more.find(([label])=>label.includes(query));
    await openAtlas();
    await page.fill('#search',query);
    await page.keyboard.press('Enter');
    await checkLocation(x,z,.07);
  }
  for(const name of ['Brownlow Hill · Peach Street','Alsop Arcade','Crown Place','Subway · Crown Place','Caffè Nero','Crown Place · Reception',
    'Life Sciences','Biosciences Building','Crown Street','Ronald Ross Building','William Henry Duncan Building']){
    const [,x,z]=[...stops,...more].find(([label])=>label===name);
    await openAtlas();
    await page.fill('#search',name==='Alsop Arcade'?'Oven Door Bakery':name);
    await page.keyboard.press('Enter');
    await checkLocation(x,z,.07);
  }
  await checkWalk('Alsop shops',arcade,[[11.96,6],[11.96,-9.7],[11.96,6]]);
  await checkWalk('Brownlow Hill to Crown Street',hill,[[19,0],[151,0],[19,0]]);
  const peachRoad=line([168.8,40.2],[164.2,84.7]);
  await checkWalk('Peach Street',peachRoad,[[0,0],[51.5,0],[0,0]]);
  await checkSouthWalk(page,checkWalk,checkLocation,openAtlas);
  await checkMyrtle(page,checkWalk,checkLocation,openAtlas);
  await checkPeachStreet(page,checkWalk,checkLocation,openAtlas);
  await checkGroveStreet(page,checkWalk,checkLocation,openAtlas);
  await checkLennon(page,checkWalk,checkLocation,openAtlas);
  await checkBeach(page,checkWalk,checkLocation,openAtlas);
  await checkPaddington(page,checkWalk,checkLocation,openAtlas);
  for(const offset of [-2.2,-1.5,-.75,0,.75,1.5,2.2]){
    const x=139.55+offset;
    await checkWalk('Victoria Arch '+offset,hillFront,[[x,8],[x,-18],[x,8]]);
  }
  await checkWalk('Crypt shelter',hillFront,[[35,18.45],[41.9,18.45]]);
  const cafeWall=line([173.6,49.9],[170.8,85.6]);
  await checkWalk('Caffè Nero pavement',cafeWall,[[.54,2.197],[30.7,2.197],[.54,2.197]]);
  await checkWalk('Crown Place bus shelter',hill,[[100,7.486],[110,7.486]]);
  const seatChecks=await page.evaluate(stops=>stops.map(([x,z,kind])=>{
    const player=toolkit.player;
    function use(){
      for(const type of ['keydown','keyup'])dispatchEvent(new KeyboardEvent(type,{code:'KeyE'}));
      player.update(1/60);
    }
    player.go(x,z);
    use();
    const sat=player.state.activity===kind;
    use();
    return sat && !player.state.activity && Math.hypot(player.pos.x-x,player.pos.z-z)<.02;
  }),[
    ...busStops.map(({x,z,side})=>[...hillFront.xy(x,z-side*.7),'bench']),
    [...hill.xy(105.23,5.13),'bench'],
    [277.33,-90.27,'bench'],
    [...arcade.xy(11.61,-4.79),'table'],
    [...cafeWall.xy(20.55,2.114),'table']
  ]);
  assert.ok(seatChecks.every(Boolean),JSON.stringify(seatChecks));
  const {main,rear}=hubDoors;
  await checkWalk('502 main',hubWest,[[main,8],[main,.6]]);
  await checkWalk('502 steps',hubEast,[[rear,8],[rear,.68]],Array(9).fill(17));
  await checkWalk('502 descent',hubEast,[[rear,.7],[rear,8]],Array(9).fill(-17));
  // Keep the same capsule through both turns around the stair rails.
  const slopes=[[-.92,2.86],[5.97,2.86],[5.97,4.29],[10.89,4.29],
    [10.89,2.86],[22.68,2.86],[22.68,1.1],[rear,1.1]];
  await checkWalk('502 ramp ascent',hubEast,slopes);
  await checkWalk('502 ramp descent',hubEast,slopes.slice().reverse());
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
  for(const name of ['The Sphinx','Sphinx Garden','502 service entrance','Mount Pleasant · Visitor parking','Cathedral car park','Cathedral House','Hart Building','Hart · Crypt walk']){
    const [,x,z]=[...stops,...more].find(([title])=>title===name);
    await openAtlas();
    await page.fill('#search',name);
    await page.keyboard.press('Enter');
    await checkLocation(x,z,.05);
  }
  await checkWalk('Garden gate',reception,[[terrace.gate,7.36],[terrace.gate,10.18]]);
  const world={xy:(x,z)=>[x,z]};
  const crownStations=[-100,-88,-70,-54,-45,-37,-20,-14,-7,0,6,14,22,29,35,40,44,48,52,56,60,64,69,74,80,87,94,100,105,110,114,118,121,124,hillEnd];
  for(const side of [-1,1]){
    const footway=crownStations.map(s=>kerb(s,side,1.36));
    await checkWalk('Crown Street pavement '+side,world,footway);
    await checkWalk('Crown Street return '+side,world,footway.slice().reverse());
  }
  await checkWalk('Crown Street to Brownlow Hill',world,crownStations.map(s=>crownPoint(s)));
  for(const [name,route] of [
    ['Duncan side of the entrance',[[4,2.3],[4,6.27],[6.4,8.39],[8,10.49],[13,12.08],[16,13.1]]],
    ['Theatre side of the entrance',[[29,2.34],[28,6.07],[26,8.71],[24,10.65],[20,11.96],[16,13.1]]]
  ]){
    const path=route.map(([s,d])=>kerb(s,1,d));
    await checkWalk(name,world,path);
    await checkWalk(name+' return',world,path.slice().reverse());
  }
  await checkWalk('West car park drive',world,[[204,-48.2],[213,-49.12],[221,-50.44],[225,-52]]);
  await checkWalk('Life Sciences loading drive',world,[kerb(108,1,1.24),[279.77,-9.1],[314.32,-5.81],[317,-26.25]]);
  await checkWalk('Life Sciences card door',lifeDoor,[[-1.36,8],[-1.36,.8],[-1.36,8]]);
  await checkWalk('North theatre overhang',lab,[[-20,-9.93],[-10,-9.93]]);
  await checkWalk('South theatre overhang',lab,[[-16,15.93],[-7,16.6]]);
  await checkWalk('Laboratory footpath',lab,[[3,-1.9],[49,-1.9]]);
  const researchWalk=[[229.8,-78],[231,-95],[232,-104],[233,-115],[233.73,-125],[230,-132]];
  for(const [name,points] of [
    ['Crown Street to Ronald Ross',[...researchWalk,rossDoor.xy(0,1.96)]],
    ['Crown Street to William Henry Duncan',[...researchWalk,[225,-139],duncanDoor.xy(0,7),duncanDoor.xy(0,1.96)]]
  ]){
    await checkWalk(name,world,points);
    await checkWalk(name+' return',world,points.slice().reverse());
  }
  const fromCrown=[[16.83,2.71],[16.83,5],[16.83,10],[19,12.66]].map(([s,d])=>kerb(s,1,d)).concat([[236,-76],[247,-74],lifeDoor.xy(0,12.95),lifeDoor.xy(0,1.01)]);
  const betweenLabs=[lifeDoor.xy(0,.85),lifeDoor.xy(0,13.92),[277,-71.9],[294,-69.5],bioDoor.xy(0,9.25),bioDoor.xy(0,1.85)];
  for(const [name,path] of [['Crown Street to Life Sciences',fromCrown],['Life Sciences to Biosciences',betweenLabs]]){
    await checkWalk(name,world,path);
    await checkWalk(name+' return',world,path.slice().reverse());
  }
  for(const offset of [-7.5,0,7.5]){
    const climb=[[-2,offset],[25.7,offset]];
    await checkWalk('Cathedral approach',cathedralApproach,climb,Array(56).fill(14));
    await checkWalk('Cathedral return',cathedralApproach,climb.reverse(),Array(56).fill(-14));
  }
  for(const [name,points] of [
    ['Hart entrance forecourt',[[-9,124],[19,120.09]]],
    ['Hart parking lane',[[-6,129.24],[11,126.65]]],
    ['Mount Pleasant to crypt',[[6,150.5],[-13.9,143.4],[-11.1,133.6],[-30.2,103.2],[-39,100]]],
    ['Hart pavement',[[21.8,126.3],[9.25,147.25]]]
  ]){
    await checkWalk(name,world,points);
    await checkWalk(name+' return',world,[...points].reverse());
  }
  for(const name of ['Dover Court','Pembroke Street · Dover link']){
    const [,x,z]=[...stops,...more].find(([title])=>title===name);
    await openAtlas();
    await page.fill('#search',name);
    await page.keyboard.press('Enter');
    await checkLocation(x,z,.05);
  }
  for(const [name,points] of [
    ['Dover reception',[[-209.14,-172.85],[-208.63,-172.93]]],
    ['Great Newton pavement',[[-209.14,-172.85],[-202.91,-122.5],[-199.27,-98.44],[-198.16,-97.39],[-196.12,-97.18],[-186.87,-98.04]]],
    ['Pembroke corner',[[-202.8,-92.3],[-186.2,-94.3],[-180.1,-99.6],[-177.1,-132]]],
    ['Veterinary lane',[[-180.1,-99.6],[-178.7,-89.4],[-177,-76.5],[-171.85,-40.7],[-171.17,-33.5]]],
    ['Laboratory walk',[[-181.63,-99.63],[-176.8,-100.15],[-168.39,-98.61],[-161.57,-100.86],[-155.34,-100.14],[-150.83,-97.1],[-110.9,-93.4]]]
  ]){
    await checkWalk(name,world,points);
    await checkWalk(name+' return',world,[...points].reverse());
  }
  await checkWalk('Garden to Sphinx',reception,[[terrace.gate,10.18],[terrace.gate,7.58],[pub.door,7.58],[pub.door,1.18]],[17,17,17]);
  await checkWalk('Pavement beside Sphinx scooters',world,[[2.84,180.22],[-3.19,190.09]]);
  await checkWalk('502 service gate',world,[[-9.9,191.3],[1.9,196.3]]);
  await checkWalk('Car park gate',world,[[-30.6,221.5],[-20,226.8]]);
  await checkWalk('Cathedral driveway into the garage',world,[[-51.7,257],[-63.25,250],[-69.53,246.24],[-82.34,241.26],[-86.4,239.92]]);
  await checkWalk('Street steps to side doors',world,[[-29.09,219.18],[-56.4,211.14],[-63.95,208.91]],[17,17,17]);
  const eastPath=[[-29.09,219.18],[-56.4,211.14],[-62.88,222.6],[-71.562,220.23]];
  await checkWalk('Cathedral lawn and east stairs',world,eastPath,Array(46).fill(17));
  await checkWalk('East stairs to Mount Pleasant',world,eastPath.slice().reverse(),Array(46).fill(-17));
  await checkWalk('Cathedral House ramp',line([-41.6,212.3],[-31.8,182.7]),[[15.7,1.16],[25,1.16],[15.7,1.16]]);
  await checkWalk('IC2 drive to lower court',world,[...spur,westFace.xy(28.66,2.83),...spur.slice().reverse()]);
  await checkWalk('Upper garden walk',world,gardenPath.slice(0,-1));
  await checkWalk('IC2 entrance',world,[[-179.62,86.9],[-178.21,91.07],[-177.54,94.71],[-170.2,95.31],[-165.9,94.52]]);
  await checkWalk('Duckinfield Street',world,[[-195.97,87.5],[-195.98,93.5],[-192.32,136.8]]);
  const serviceDrive=line([-9.9,191.3],[1.9,196.3]),visitorDrive=line([-30.6,221.5],[-20,226.8]);
  await checkWalk('502 path past the barriers',serviceDrive,[[6,-4.18],[32,-4.18]]);
  await checkWalk('Visitor path around the barriers',visitorDrive,[[7,4.23],[18,4.23]]);
  await checkWalk('Map board to cycle store',world,[[-19.17,215.03],[-16.52,216.94],[-14.77,217.33],[.81,218.25],[1.1,213]]);
  for(const [drive,x] of [[serviceDrive,26],[visitorDrive,14.94]])for(const s of [-1,1]){
    const stop=await page.evaluate(([[x,z],[u,v]])=>{
      const p=window.toolkit.player;
      p.go(x,z);p.look(Math.atan2(x-u,z-v),-.14);
      dispatchEvent(new KeyboardEvent('keydown',{code:'KeyW'}));
      for(let i=0;i<80;i++)p.update(1/60);
      dispatchEvent(new KeyboardEvent('keyup',{code:'KeyW'}));
      return Math.hypot(p.pos.x-x,p.pos.z-z);
    },[drive.xy(x+s*.44-2,s*1.8),drive.xy(x+s*.44,s*1.8)]);
    assert.ok(stop>1.5&&stop<1.7,'Closed boom should stop the player before the arm, got '+stop);
  }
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
    const view=()=>{
      key('KeyC');
      key('KeyC','keydown',true);
      key('KeyC','keyup');
      p.update(1/60);
      return p.state.cabView;
    };
    const views=[view(),view(),view()];
    const start=p.pos.clone();
    key('KeyQ');
    for(let i=0;i<7;i++)p.update(1/60);
    key('KeyQ','keyup');
    key('KeyW');
    for(let i=0;i<60;i++)p.update(1/60);
    key('KeyW','keyup');
    const travelled=start.distanceTo(p.pos);
    const straight=Math.abs(start.x-p.pos.x)<.1&&p.state.camYaw>.2;
    key('KeyD');
    for(let i=0;i<8;i++)p.update(1/60);
    key('KeyD','keyup');
    const steered=p.state.yaw<-.25&&p.state.camYaw<0;
    toggle();
    views.push(p.state.cabView);
    const parked=p.prompt;
    toggle();
    const remounted=p.state.activity;
    p.go(0,0);
    return {seated,returned,views,straight,steered,travelled,parked,remounted,reset:p.state.activity};
  });
  assert.equal(interactions.seated,'stool');
  assert.ok(interactions.returned<.01);
  assert.deepEqual(interactions.views,[1,0,1,0]);
  assert.ok(interactions.straight&&interactions.steered,JSON.stringify(interactions));
  assert.ok(interactions.travelled>6 && interactions.travelled<=9);
  assert.equal(interactions.parked,'Ride scooter');
  assert.equal(interactions.remounted,'scooter');
  assert.equal(interactions.reset,null);
  await page.evaluate(()=>{location.hash=''});
  await checkTransport(page);
  await checkPause(page);
  assert.deepEqual(errors, []);
  console.log('Startup, rendering, map travel, Law, Chatham, beach volleyball, Vine Court, Myrtle Street, Peach Street, Chadwick, Sherrington, Guild Shop, Sphinx, 502, seating, scooters, driving and cycling passed.');
} finally {
  await browser.close();
}
