import {readFileSync} from 'node:fs';
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {checkChallenges} from './challenges.mjs';
import {checkSpectators} from './spectator-clients.mjs';
import {checkSharedRide} from './ride-clients.mjs';
import {checkDashboard} from './admin-smoke.mjs';

const {dev}=JSON.parse(readFileSync(new URL('../wrangler.json',import.meta.url),'utf8'));
const origin='http://'+dev.ip+':'+dev.port;
const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||undefined});
const errors=[];
try{
  // Two real tabs exercise the client, UI and animated rigs without duplicating the city.
  async function client(touch=false){
    const page=await browser.newPage({hasTouch:touch,viewport:touch?{width:375,height:667}:{width:900,height:600}});
    page.setDefaultTimeout(15000);
    page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
    page.on('websocket',ws=>{
      page.connections++;
      ws.on('framereceived',({payload})=>{
        if(!payload.includes('"ride"'))return;
        const packet=JSON.parse(payload);
        if(packet.type==='ride')page.rides.push(packet.ride);
      });
      ws.on('socketerror',error=>console.error(error));
    });
    page.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,150))});
    page.connections=0;
    page.rides=[];
    // Navigate to the real loopback origin so Chrome can verify the address space.
    await page.route('**/favicon.ico',route=>route.fulfill({status:204}));
    await page.goto(origin+'/health');
    await page.setContent(readFileSync(new URL('./fixture.html',import.meta.url),'utf8'));
    await page.locator('#play-online').waitFor();
    assert.match(await page.textContent('#online-note'),/owner keeps your latest name or guest tag/);
    assert.equal(page.connections,0,'The title must not connect');
    return page;
  }
  const offline=await client();
  await offline.fill('#online-name','Offline');
  await offline.click('#play');
  assert.equal(offline.connections,0);
  await offline.close();
  const a=await client(),b=await client(true);
  const count=(page,n)=>page.waitForFunction(n=>{
    const error=document.querySelector('#online-status').textContent;
    if(error&&!error.startsWith('Connecting'))throw Error(error);
    return document.querySelector('#chat-count').textContent===n+' online';
  },n);
  await a.fill('#online-name','<b>');
  await a.click('#play-online');
  assert.equal(await a.getAttribute('#online-name','aria-invalid'),'true');
  assert.equal(a.connections,0);
  await a.fill('#online-name','  Osama  ');
  await a.press('#online-name','Enter');
  await count(a,1);
  assert.equal(await a.textContent('#chat-guest'),'Osama');
  await b.fill('#online-name','OSAMA');
  await b.tap('#play-online');
  await b.locator('#online-status').getByText(/in use/).waitFor();
  assert.equal(await b.evaluate(()=>menus.screen),'title');
  assert.equal(await a.textContent('#chat-log'),'');
  await b.fill('#online-name','Mina_7');
  await b.tap('#play-online');
  await count(a,2);
  await count(b,2);
  assert.equal(await a.textContent('#chat-preview'),'Mina_7 joined');
  assert.equal(await b.textContent('#chat-log'),'');
  assert.equal(await b.evaluate(()=>localStorage.getItem('liverpool-simulator.username.v1')),'Mina_7');
  await a.waitForFunction(()=>scene.children.length===1);
  await b.evaluate(()=>{player.pos.x=3});
  await a.waitForFunction(()=>scene.children[0].position.x>2.9);
  await b.tap('#chat-toggle');
  await b.fill('#chat-input','Hello <campus>');
  await b.tap('#chat-send');
  await a.locator('#chat-preview').getByText('Hello <campus>').waitFor();
  assert.equal(await a.textContent('#chat-preview .chat-sender'),'Mina_7');
  assert.equal(await a.locator('#chat-preview campus').count(),0);
  await a.keyboard.press('Enter');
  assert.equal(await a.evaluate(()=>player.active),false);
  await a.keyboard.type('On my way');
  await a.keyboard.press('Enter');
  await b.locator('#chat-preview').getByText('On my way').waitFor();
  assert.equal(await b.locator('#chat-preview .chat-sender').last().textContent(),'Osama');
  assert.equal(await a.evaluate(()=>player.active),true);
  await b.tap('#chat-toggle');
  await b.tap('#chat-mute');
  await b.tap('#chat-close');
  await a.keyboard.press('Enter');
  await a.keyboard.press('Escape');
  assert.equal(await a.evaluate(()=>player.active),true);
  console.log('Offline isolation, duplicate name retry, desktop and touch join, movement and named chat passed');
  if(process.env.CAMPUS_TEST_KEY)await checkDashboard(browser,origin,process.env.CAMPUS_TEST_KEY);
  await checkChallenges(a,b,client);
  await checkSpectators(a,b);
  const rival=await b.evaluate(()=>challenge.onlineGames.id);
  assert.equal(await a.evaluate(id=>challenge.onlineGames.label(id),rival),'Mina_7');
  await a.click('#chat-toggle');
  await a.click('#chat-scores');
  await a.click('#back-chat');
  await a.click('#chat-close');

  await a.evaluate(async()=>{
    const {encodeLook}=await import('/src/online-look.js');
    const {looks}=await import('/src/appearance.js');
    window.guests=[];
    for(let i=0;i<18;i++){
      const socket=new WebSocket('ws://'+location.host+'/campus');
      await new Promise((resolve,reject)=>{
        socket.onerror=()=>reject(Error('Guest '+i+' connection failed'));
        socket.onmessage=({data})=>{
          if(data==='pong')return resolve();
          if(JSON.parse(data).type!=='welcome')return;
          guests.push(socket);
          socket.send(JSON.stringify({type:'look',look:encodeLook(looks[i%looks.length].style)}));
          socket.send(JSON.stringify([i+10,0,0,0]));
          socket.send('ping');
        };
      });
    }
    guests[0].send(JSON.stringify({type:'chat',text:'Muted on the phone'}));
  });
  for(const page of [a,b]){
    await count(page,20);
    await page.waitForFunction(()=>scene.children.length===19);
  }
  await a.locator('#chat-preview').getByText('Muted on the phone').waitFor();
  assert.equal(await b.locator('#chat-log').textContent(),'');
  const full=await client();
  await full.click('#play-online');
  await full.locator('#online-status').getByText(/Campus is full/).waitFor();
  assert.equal(await full.evaluate(()=>menus.screen),'title');
  const code=await a.evaluate(()=>new Promise(resolve=>{
    guests[0].onclose=e=>resolve(e.code);
    guests[0].send('invalid');
  }));
  assert.equal(code,4002);
  await count(a,19);
  // The retry now receives the largest possible roster on its first frame.
  await full.click('#play-online');
  await count(full,20);
  assert.match(await full.textContent('#chat-guest'),/^Guest [A-F0-9]{4}$/);
  assert.equal(await full.textContent('#chat-log'),'');
  await full.waitForFunction(()=>scene.children.length===19);
  await full.close();
  await count(a,19);
  await a.evaluate(()=>guests.slice(1).forEach(s=>s.close()));
  await count(b,2);
  await b.tap('#chat-toggle');
  await b.tap('#chat-leave');
  await count(a,1);
  assert.match(await a.evaluate(id=>challenge.onlineGames.label(id),rival),/^Guest [A-F0-9]{4}$/);
  assert.equal(await a.locator('#chat-log .chat-departure').last().textContent(),'Mina_7 left');
  assert.equal(await a.locator('#chat-log>div').count(),40);
  for(const page of [a,b])assert.equal(await page.evaluate(()=>scene.children.length),0);
  await a.evaluate(()=>{menus.screen='title'});
  await a.locator('#campus-chat').waitFor({state:'hidden'});
  await a.evaluate(()=>{document.querySelector('main').hidden=false});
  await a.click('#clear-name');
  await a.click('#play-online');
  await a.locator('#chat-toggle').waitFor();
  await count(a,1);
  assert.match(await a.textContent('#chat-guest'),/^Guest [A-F0-9]{4}$/);
  assert.equal(await a.evaluate(()=>localStorage.getItem('liverpool-simulator.username.v1')),null);
  assert.deepEqual(errors,[]);
  console.log('20 guests, heartbeat, mute, capacity, invalid frame, leave and cleanup passed');
  await a.close();
  await b.close();
  await checkSharedRide(browser,origin);
}finally{await browser.close()}
