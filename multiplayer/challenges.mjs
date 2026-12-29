import assert from 'node:assert/strict';

// Run only on the isolated Worker in smoke.mjs. The fixture uses the same
// client socket as the game without loading two copies of the city in CI.
export async function checkChallenges(a,b){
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
  console.log('Vehicle changes, table tennis scoring, paired sprint and global standings passed');
}

async function waitFor(test){
  for(let i=0;i<50&&!test();i++)await new Promise(resolve=>setTimeout(resolve,100));
  assert.ok(test(),'The other player should receive a vehicle change');
}
