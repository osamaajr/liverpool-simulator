import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';

// Independent games with the real input, vehicle, avatar and networking
// code. Two bays and a gate on a level street keep this cheap enough for CI.
export async function checkSharedRide(browser,origin){
  const shell=readFileSync(new URL('./fixture.html',import.meta.url),'utf8').split('<script type="module">')[0];
  const errors=[];
  async function enter(side,name){
    const page=await browser.newPage();
    page.setDefaultTimeout(10000);
    page.on('websocket',ws=>ws.on('framereceived',({payload})=>{
      if(payload.includes('"welcome"'))page.roster=JSON.parse(payload).peers;
    }));
    page.on('pageerror',error=>{errors.push(error.message);console.error(error.message)});
    await page.goto(origin+'/health');
    await page.setContent(shell);
    await page.evaluate(async side=>{
      const [T,{Grid},{motorPool},{models,buildPerformanceCar},{createAvatar},{createPlayer},{campusOnline},
        {sportFleet},{exterior},{skidMarks},{campusSound},{audioMixer,volumes}]=
        await Promise.all([import('three'),import('/src/geom.js'),import('/src/transport.js'),
          import('/src/performance-cars.js'),import('/src/avatar.js'),import('/src/player.js'),import('/src/online.js'),
          import('/src/sport-fleet.js'),import('/src/landmarks/exterior.js'),import('/src/skid-marks.js'),
          import('/src/sound.js'),import('/src/audio-mixer.js')]);
      const heightAt=()=>0;
      const buildings={heightAt,grid:new Grid(),cathedralFloor:heightAt,interactions:[]};
      const paint=new T.MeshLambertMaterial({vertexColors:true});
      const street=new T.Group(),pool=motorPool(T,street,buildings,paint);
      function bay(model,x){
        const {detail}=buildPerformanceCar(paint,model,model.colours[0]);
        const ride=pool.car(new T.Matrix4().makeRotationY(Math.PI/2).setPosition(x,0,0),null,detail,1);
        ride.park();
        return ride;
      }
      window.car=bay(models[0],0);
      window.hatch=bay(sportFleet[0],24);
      const gate=exterior(T,buildings,{paint});
      gate.matrix.setPosition(-2,0,-5);
      gate.barrierArm(1,4,0,box=>box(2,0,0,4,.1,.1,0xffffff));
      window.arm=gate.root.children[0];
      const skids=skidMarks(T,street,heightAt,()=> 'asphalt');
      window.marks=street.getObjectByName('Rally skid marks');
      // Observe live mixer calls without audio capture or changing system volume.
      const settings={...volumes,ambience:0,actions:0,time:720};
      const mix=audioMixer(settings);
      const {loop,stop,hit}=mix;
      const probe=window.probe={loops:new Map(),pops:0,flames:false,powered:false};
      mix.loop=(slot,bus,name,gain,pitch,options)=>{
        loop(slot,bus,name,gain,pitch,options);
        if(gain>0)probe.loops.set(slot,{name,gain,pan:options?.pan});
        else probe.loops.delete(slot);
      };
      mix.stop=slot=>{stop(slot);probe.loops.delete(slot)};
      mix.hit=(...args)=>{hit(...args);if(args[1]==='backfire')probe.pops++};
      const sound=campusSound(settings,{},mix);
      buildings.rideLibrary={paint,windows:new T.MeshBasicMaterial(),rides:buildings.rides};
      const avatar=createAvatar();
      const camera=new T.PerspectiveCamera(65,1,.09,1000);
      window.player=createPlayer({camera,dom:document.createElement('canvas'),avatar,heightAt,buildings,sound,skids});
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
        if(scene.getObjectByName('Exhaust flames')?.visible)probe.flames=true;
        if(player.traffic.get(car.sharedDriver)?.state.powered)probe.powered=true;
      },20);
    },side);
    await page.fill('#online-name',name);
    await page.click('#play-online');
    return page;
  }
  const a=await enter(1,'Driver');
  await a.waitForFunction(()=>document.querySelector('#chat-count').textContent==='1 online');
  const b=await enter(-1,'Passenger');
  await a.waitForFunction(()=>document.querySelector('#chat-count').textContent==='2 online');
  // A previous run may have parked this car elsewhere in the local Worker.
  await b.waitForFunction(()=>document.querySelector('#chat-count').textContent==='2 online');
  await Promise.all([a,b].map(page=>page.evaluate(()=>car.resetBay())));
  await b.waitForFunction(()=>player.prompt.startsWith('Drive'));
  await a.keyboard.press('e');
  await a.waitForFunction(()=>player.currentRide===car);
  await b.waitForFunction(()=>car.sharedDriver&&!car.body&&player.prompt.startsWith('Board')&&
    scene.getObjectByName('Guest ride · '+car.name)?.parent.visible);
  await b.keyboard.press('e');
  await b.waitForFunction(()=>player.passenger?.seat===1);
  // The snapshot for a late arrival must refer to the same occupied
  // vehicle and preserve the first passenger's name and seat.
  const c=await enter(5,'Observer');
  await c.waitForFunction(()=>car.sharedDriver&&!car.body&&scene.children.length===2&&
    scene.getObjectByName('Guest ride · '+car.name)?.parent.visible);
  const driver=c.roster.find(p=>p.name==='Driver');
  assert.equal(driver.key,await c.evaluate(()=>car.bay));
  assert.deepEqual(c.roster.find(p=>p.name==='Passenger').seat,[driver.id,1]);
  assert.equal(await c.textContent('#chat-log'),'');
  await Promise.all([b,c].map(page=>page.waitForFunction(()=>arm.rotation.z===Math.PI/2&&
    probe.loops.get(car.sharedDriver+':motor')?.name==='sport')));
  const cabin=await b.evaluate(()=>probe.loops.get(car.sharedDriver+':motor'));
  assert.equal(cabin.pan,0);
  assert.ok(cabin.gain>await c.evaluate(()=>probe.loops.get(car.sharedDriver+':motor').gain));
  await a.keyboard.down('h');
  await a.keyboard.press('Shift');
  await Promise.all([b,c].map(page=>page.waitForFunction(()=>probe.flames&&probe.pops===3&&
    probe.loops.has(car.sharedDriver+':horn'))));
  await a.keyboard.up('h');
  await a.keyboard.down('w');
  await a.waitForFunction(()=>player.pos.z< -9);
  await a.keyboard.up('w');
  await a.keyboard.down('Space');
  await a.waitForFunction(()=>Math.abs(player.state.speed)<.03);
  await a.keyboard.up('Space');
  const stop=await a.evaluate(()=>player.pos.z);
  await b.waitForFunction(z=>Math.abs(player.pos.z-z)<.05&&!!player.passenger,stop);
  await c.waitForFunction(z=>scene.children.every(root=>Math.abs(root.position.z-z)<.05),stop);
  await Promise.all([b,c].map(page=>page.waitForFunction(()=>arm.rotation.z===0&&probe.powered&&
    !probe.loops.has(car.sharedDriver+':horn'))));
  await b.keyboard.press('e');
  await b.waitForFunction(()=>!player.passenger);
  await a.keyboard.press('e');
  await b.waitForFunction(z=>!car.sharedDriver&&car.body&&Math.abs(car.point.z-z)<.05&&
    !scene.getObjectByName('Guest ride · '+car.name)&&!scene.getObjectByName('Exhaust flames')&&
    !probe.loops.size&&player.prompt.startsWith('Drive'),stop);
  await b.keyboard.press('e');
  await a.waitForFunction(()=>car.sharedDriver&&!car.body&&player.prompt.startsWith('Board'));
  await a.keyboard.press('e');
  await a.waitForFunction(()=>player.passenger?.seat===1);
  await b.close();
  await a.waitForFunction(()=>!player.passenger&&!car.sharedDriver&&!!car.body&&
    !player.traffic.size&&!probe.loops.size&&document.querySelector('#chat-count').textContent==='2 online');
  await c.waitForFunction(()=>!player.traffic.size&&!probe.loops.size);
  // The observer watches a real drift after a driver swap. Tyre marks
  // outlive the car, but smoke and all of its loops must be released.
  await a.evaluate(()=>{hatch.resetBay();player.go(hatch.point.x+1.6,0)});
  await a.waitForFunction(()=>player.prompt.startsWith('Drive'));
  await a.keyboard.press('e');
  await a.waitForFunction(()=>player.currentRide===hatch);
  await c.waitForFunction(()=>hatch.sharedDriver&&player.traffic.has(hatch.sharedDriver));
  await a.keyboard.down('w');
  await a.waitForFunction(()=>player.state.speed>11);
  await a.keyboard.down('Shift');
  await a.keyboard.down('a');
  await c.waitForFunction(()=>marks.visible&&marks.geometry.drawRange.count>0&&
    scene.getObjectByName('Rally tyre smoke')?.visible&&probe.loops.has(hatch.sharedDriver+':skid'));
  await a.close();
  await c.waitForFunction(()=>!hatch.sharedDriver&&!player.traffic.size&&!probe.loops.size&&marks.visible&&
    !scene.getObjectByName('Rally tyre smoke')&&document.querySelector('#chat-count').textContent==='1 online');
  await c.close();
  assert.deepEqual(errors,[]);
  console.log('Shared rides, seats, late arrival, engine, horn, exhaust, barriers, skids and cleanup passed');
}
