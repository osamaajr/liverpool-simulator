import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';

// Two independent games with the real input, vehicle, avatar and networking
// code. A single bay on a level street keeps this cheap enough for CI.
export async function checkSharedRide(browser,origin){
  const shell=readFileSync(new URL('./fixture.html',import.meta.url),'utf8').split('<script type="module">')[0];
  const errors=[];
  async function enter(side){
    const page=await browser.newPage();
    page.setDefaultTimeout(10000);
    page.on('pageerror',error=>{errors.push(error.message);console.error(error.message)});
    await page.goto(origin+'/health');
    await page.setContent(shell);
    await page.evaluate(async side=>{
      const [T,{Grid},{motorPool},{models,buildPerformanceCar},{createAvatar},{createPlayer},{campusOnline}]=
        await Promise.all([import('three'),import('/src/geom.js'),import('/src/transport.js'),
          import('/src/performance-cars.js'),import('/src/avatar.js'),import('/src/player.js'),import('/src/online.js')]);
      const heightAt=()=>0;
      const buildings={heightAt,grid:new Grid(),cathedralFloor:heightAt,interactions:[]};
      const paint=new T.MeshLambertMaterial({vertexColors:true});
      const pool=motorPool(T,new T.Group(),buildings,paint);
      const {detail}=buildPerformanceCar(paint,models[0],models[0].colours[0]);
      window.car=pool.car(new T.Matrix4().makeRotationY(Math.PI/2),null,detail,1);
      car.park();
      buildings.rideLibrary={paint,windows:new T.MeshBasicMaterial(),rides:buildings.rides};
      const avatar=createAvatar();
      const camera=new T.PerspectiveCamera(65,1,.09,1000);
      window.player=createPlayer({camera,dom:document.createElement('canvas'),avatar,heightAt,buildings});
      player.go(side*1.6,0);
      window.scene=new T.Scene();
      const menus={screen:'title',play(){
        this.screen='game';
        document.querySelector('main').hidden=true;
        document.querySelector('aside').hidden=false;
        player.setActive(true);
      }};
      const online=campusOnline(scene,null,player,menus,avatar);
      setInterval(()=>{
        online.sync();
        if(menus.screen!=='game')return;
        player.update(.02);
        online.update(.02);
        player.syncPassenger();
      },20);
    },side);
    await page.click('#play-online');
    return page;
  }
  const a=await enter(1);
  await a.waitForFunction(()=>document.querySelector('#chat-count').textContent==='1 online');
  const b=await enter(-1);
  await a.waitForFunction(()=>document.querySelector('#chat-count').textContent==='2 online');
  await b.waitForFunction(()=>player.prompt.startsWith('Drive'));
  await a.keyboard.press('e');
  await a.waitForFunction(()=>player.currentRide===car);
  await b.waitForFunction(()=>car.sharedDriver&&!car.body&&player.prompt.startsWith('Board')&&
    scene.getObjectByName('Guest ride · '+car.name)?.parent.visible);
  await b.keyboard.press('e');
  await b.waitForFunction(()=>player.passenger?.seat===1);
  await a.keyboard.down('w');
  await a.waitForFunction(()=>player.pos.z< -4);
  await a.keyboard.up('w');
  await a.keyboard.down('Space');
  await a.waitForFunction(()=>Math.abs(player.state.speed)<.03);
  await a.keyboard.up('Space');
  const stop=await a.evaluate(()=>player.pos.z);
  await b.waitForFunction(z=>Math.abs(player.pos.z-z)<.05&&!!player.passenger,stop);
  await b.keyboard.press('e');
  await b.waitForFunction(()=>!player.passenger);
  await a.keyboard.press('e');
  await b.waitForFunction(z=>!car.sharedDriver&&car.body&&Math.abs(car.point.z-z)<.05&&
    !scene.getObjectByName('Guest ride · '+car.name)&&player.prompt.startsWith('Drive'),stop);
  await b.keyboard.press('e');
  await a.waitForFunction(()=>car.sharedDriver&&!car.body&&player.prompt.startsWith('Board'));
  await b.close();
  await a.waitForFunction(()=>!car.sharedDriver&&!!car.body&&document.querySelector('#chat-count').textContent==='1 online');
  await a.close();
  assert.deepEqual(errors,[]);
  console.log('Shared pickup, driving, passenger seat, parking, driver swap and disconnect passed');
}
