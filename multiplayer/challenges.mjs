import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

// Run only on the isolated Worker in smoke.mjs. The fixture uses the same
// client socket as the game without loading two copies of the city in CI.
export async function checkChallenges(a,b,client){
  for(const page of [a,b]){
    await page.evaluate(async()=>{
      const {onlineGames}=await import('/src/online-games.js');
      const {straights,sprintMatch}=await import('/src/sprint-match.js');
      const {connectRace}=await import('/src/online-race.js');
      const steps={};
      const off=['tennis','race'].map(game=>onlineGames.on(game,data=>{
        if(data)steps[data.op]=data;
      }));
      window.challenge={steps,onlineGames,run(tapInterval){
        const race=sprintMatch(straights[0],{online:true});
        connectRace(race,onlineGames);
        let last=performance.now();
        const tick=setInterval(()=>{
          const now=performance.now();
          race.advance(Math.min((now-last)/1000,.08));
          last=now;
          if(race.time-race.lastTap>=tapInterval)race.tap();
          const {x,z,yaw}=race.track.pose(race.distance,race.side);
          player.pos.set(x,0,z);
          player.state.yaw=yaw;
          if(race.result||race.dismiss)clearInterval(tick);
        },25);
      },clear(){off.forEach(fn=>fn())}};
    });
  }
  // Verify the real socket delivers mounts and dismounts with server IDs.
  await b.evaluate(()=>{player.state.activity='scooter'});
  await waitFor(()=>a.rides.length>0);
  await b.evaluate(()=>{player.state.activity=null});
  await waitFor(()=>a.rides.length>1);
  assert.deepEqual(a.rides,[['scooter',0,0],null]);

  for(const page of [a,b]){
    await page.evaluate(()=>challenge.onlineGames.send('tennis',{op:'join',table:0}));
  }
  await a.waitForFunction(()=>challenge.steps.frame?.phase==='ready');
  await a.evaluate(()=>challenge.onlineGames.send('tennis',{op:'input',hit:'drive',x:0,depth:.95}));
  await b.waitForFunction(()=>challenge.steps.frame?.phase==='toss');
  await b.evaluate(()=>{
    window.feed=setInterval(()=>challenge.onlineGames.send('tennis',{op:'input',x:0,depth:.95}),100);
  });
  for(const page of [a,b])await page.waitForFunction(()=>challenge.steps.frame?.score[0]===1);
  await b.evaluate(()=>{clearInterval(feed);challenge.onlineGames.send('tennis',{op:'leave'})});
  await a.waitForFunction(()=>challenge.steps.end?.reason==='Opponent left');

  await checkPadel(a,b,client);

  // Exercise the real sprint controller at two tapping cadences. A throttled
  // frame must slow the runner rather than teleport them to the wall clock.
  await a.evaluate(()=>challenge.run(.115));
  await a.waitForFunction(()=>challenge.steps.waiting?.ticket);
  await b.evaluate(()=>challenge.run(.26));
  const places=[];
  for(const page of [a,b]){
    await page.waitForFunction(()=>challenge.steps.finish||challenge.steps.cancel,null,{timeout:45000});
    const result=await page.evaluate(()=>challenge.steps.finish??challenge.steps.cancel);
    assert.equal(result.op,'finish',result.reason);
    places.push(result.won);
    await page.evaluate(()=>challenge.clear());
  }
  assert.deepEqual(places.sort(),[false,true]);
  await b.tap('#scores-toggle');
  await b.selectOption('#score-event','race:chatham-north');
  await b.getByText(/^You ·/).waitFor();
  const results=await b.locator('#score-list li').allTextContents();
  assert.ok(results.length>=2);
  await b.tap('#back-chat');
  await b.tap('#chat-close');
  console.log('Vehicle changes, table tennis scoring, padel rally, paired sprint and global standings passed');
}

async function checkPadel(a,b,client){
  // Use the production HUD and court controller without loading city geometry.
  const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
  for(const page of [a,b]){
    await page.evaluate(async html=>{
      const [T,{padel},{padelCourts},{createAvatar}]=await Promise.all([
        import('three'),import('/src/padel.js'),import('/src/landmarks/padel-plan.js'),import('/src/avatar.js')
      ]);
      if(!challenge.onlineGames.padelEnabled)throw Error('The server did not enable padel');
      const template=document.createElement('template');
      template.innerHTML=html;
      const hud=template.content.querySelector('#padel');
      document.querySelector('aside').append(hud);
      const athlete=createAvatar(avatar.style),camera=new T.PerspectiveCamera();
      new T.Group().add(athlete.rig);
      const buildings={padelEnds:[{},{},{}]};
      const {spectatorFrame}=await import('/src/spectator-source.js');
      const game=padel(padelCourts[0],athlete,camera,player.pos,player.state,buildings,new Set());
      player.state.activity='padel';
      player.spectatorFrame=()=>spectatorFrame(game,null,null,player.pos,()=>0);
      const play=window.padelChallenge={game,best:0};
      const timer=setInterval(()=>{
        game.update(.05);
        const shots=game.match?.state.shots??0;
        if(play.best===0&&shots===1&&game.side===1)game.press('KeyX');
        play.best=Math.max(play.best,shots);
      },50);
      play.leave=()=>{
        clearInterval(timer);
        game.stop();
        player.state.activity=null;
        delete player.spectatorFrame;
        athlete.dispose();
        hud.remove();
      };
    },html);
  }
  await a.evaluate(()=>padelChallenge.game.press('KeyP'));
  await a.locator('#padel-options').getByText(/Waiting/).waitFor();
  await b.tap('#padel-find');
  await a.waitForFunction(()=>padelChallenge.game.match?.state.phase==='ready');
  // Join after the actors have taken their places. The observer should
  // see four players in total and only one shared ball.
  const viewer=await client();
  await viewer.evaluate(async()=>{
    const {padelCourts:[court]}=await import('/src/landmarks/padel-plan.js');
    player.pos.set(court.x,0,court.z);
  });
  await viewer.click('#play-online');
  await viewer.waitForFunction(()=>{
    const courts=scene.children.map(root=>root.getObjectByName('Guest court')).filter(Boolean);
    const props=courts.flatMap(c=>c.children);
    return courts.length===2&&props.filter(c=>c.name==='Guest ball').length===1&&
      props.filter(c=>c.isGroup).length===2;
  });
  const start=await viewer.evaluate(()=>scene.getObjectByName('Guest ball').position.z);
  await a.evaluate(()=>{
    padelChallenge.game.press('Space');
    padelChallenge.game.release('Space');
  });
  for(const page of [a,b])await page.waitForFunction(()=>padelChallenge.best>=2);
  await viewer.waitForFunction(z=>Math.abs(scene.getObjectByName('Guest ball').position.z-z)>1,start);
  await a.evaluate(()=>padelChallenge.leave());
  await b.locator('#padel-options').getByText('Opponent left').waitFor();
  await b.evaluate(()=>padelChallenge.leave());
  await viewer.waitForFunction(()=>!scene.getObjectByName('Guest court'));
  await viewer.close();
  await a.waitForFunction(()=>scene.children.length===1);
  console.log('Late padel spectator saw two people, two CPU partners, one moving ball and match cleanup');
}

async function waitFor(test){
  for(let i=0;i<50&&!test();i++)await new Promise(resolve=>setTimeout(resolve,100));
  assert.ok(test(),'The other player should receive a vehicle change');
}
