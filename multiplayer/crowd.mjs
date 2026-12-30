// Run against an empty loopback worker. One real renderer, 19 lightweight
// guest sockets. No need to load the entire city in twenty browser tabs.
import {readFileSync} from 'node:fs';
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {summarize} from '../tools/frame-stats.mjs';

const {dev}=JSON.parse(readFileSync(new URL('../wrangler.json',import.meta.url),'utf8'));
const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||undefined,
  args:['--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']});
try {
  const page=await browser.newPage({viewport:{width:960,height:600}});
  const errors=[];
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  await page.goto('http://'+dev.ip+':'+dev.port+'/',{waitUntil:'commit'});
  await page.locator('#play-online').waitFor({timeout:180000});
  if(process.env.CAPTURE)await page.screenshot({path:'.snaps/online-title.jpg'});
  await page.click('#play-online');
  await page.getByRole('button',{name:'Campus chat, 1 online'}).waitFor();
  await page.keyboard.press('Enter');
  await page.locator('#chat-input').waitFor();
  await page.keyboard.type('Meet at the quad');
  await page.keyboard.press('Enter');
  await page.locator('#chat-preview').getByText('Meet at the quad').waitFor();
  const mode=process.env.GUEST_VEHICLES;
  for(const fleet of mode==='both'?[false,true]:[mode==='1']){
    await measure(page,fleet);
  }
  await page.keyboard.press('Enter');
  await page.click('#chat-leave');
  await page.waitForFunction(()=>document.querySelector('#chat-toggle').hidden);
  const start=await page.evaluate(()=>toolkit.player.pos.toArray());
  await page.keyboard.down('w');
  await page.waitForFunction(p=>toolkit.player.pos.toArray().some((v,i)=>Math.abs(v-p[i])>.1),start);
  await page.keyboard.up('w');
  assert.deepEqual(errors,[]);
}finally{await browser.close()}

async function measure(page,fleet){
  const n=await page.evaluate(async fleet=>{
    const {encodeLook}=await import('/src/online-look.js');
    const {looks}=await import('/src/appearance.js');
    const {player,heightAt}=window.toolkit;
    const original=player.rig.parent.children.length;
    const sockets=[],claimed=new Set();
    const origin=player.pos.clone();
    function pose(i){
      const x=origin.x+(i%7-3)*(fleet?2.6:1.5)+Math.sin(performance.now()/500+i)*.4;
      const z=origin.z+5+Math.floor(i/7)*(fleet?6:2);
      return [x,heightAt(x,z),z,0].map(n=>Math.round(n*100)/100);
    }
    for(let i=0;i<19;i++){
      const socket=new WebSocket('ws://'+location.host+'/campus'+(i%2?'?name=Player_'+i:''));
      await new Promise((resolve,reject)=>{
        socket.onerror=()=>reject(new Error('Connection failed at guest '+i));
        socket.onmessage=e=>{if(JSON.parse(e.data).type==='welcome')resolve()};
      });
      sockets.push(socket);
      socket.send(JSON.stringify({type:'look',look:encodeLook(looks[i%looks.length].style)}));
      if(fleet){
        // Exercise real parking ownership and disconnect cleanup. Only
        // race loans should bypass the shared fleet.
        const model=['race','motorbike','rally hatch','bike','police car'][i%5];
        if(model==='race'){
          socket.send(JSON.stringify({type:'ride',ride:[model,0,0]}));
          continue;
        }
        const {rides}=player.rideLibrary;
        const free=kind=>rides.find(v=>(v.name??v.kind)===kind&&v.bay&&!claimed.has(v.bay));
        const source=free(model)??free('car');
        claimed.add(source.bay);
        const ride=[source.name??source.kind,rides.indexOf(source),source.name==='police car'?1:0,source.bay];
        socket.send(JSON.stringify({type:'ride',ride,start:pose(i)}));
      }
    }
    const move=setInterval(()=>{
      sockets.forEach((socket,i)=>socket.send(JSON.stringify(pose(i))));
    },110);
    window.stopGuests=()=>{clearInterval(move); sockets.forEach(s=>s.close())};
    return {original,claims:claimed.size};
  },fleet);
  await page.getByRole('button',{name:'Campus chat, 20 online'}).waitFor();
  await page.waitForFunction(({original,claims})=>toolkit.player.rig.parent.children.length===original+19&&
    toolkit.player.rideLibrary.rides.filter(v=>v.sharedDriver).length===claims,n);
  // Distinct outfit templates are intentionally created across several frames.
  await page.evaluate(async()=>{
    for(let i=0;i<20;i++)await new Promise(resolve=>requestAnimationFrame(resolve));
  });
  if(fleet){
    await page.waitForFunction(()=>toolkit.player.rig.parent.children.filter(root=>
      root.children.some(c=>c.name.startsWith('Guest ride · '))).length===19);
  }
  if(process.env.CAPTURE)await page.screenshot({path:fleet?'.snaps/online-fleet.jpg':'.snaps/online-group.jpg'});
  const data=await page.evaluate(async()=>{
    const {renderer}=toolkit;
    const intervals=[];
    const frame=()=>new Promise(resolve=>requestAnimationFrame(resolve));
    for(let i=0;i<30;i++)await frame();
    let previous=await frame();
    for(let i=0;i<240;i++){
      const time=await frame();
      intervals.push(time-previous);
      previous=time;
    }
    const {calls,triangles}=renderer.info.render;
    const {width,height}=renderer.domElement;
    stopGuests();
    return {calls,triangles,width,height,intervals};
  });
  assert.ok(data.triangles>0);
  console.log(JSON.stringify({fleet,claims:n.claims,...summarize({...data,submit:[],gpu:[]})}));
  await page.waitForFunction(count=>document.querySelector('#chat-count').textContent==='1 online'&&
    toolkit.player.rig.parent.children.length===count&&
    !toolkit.player.rideLibrary.rides.some(v=>v.sharedDriver),n.original);
  console.log('All 19 guests left and all shared vehicles were released');
}
