import assert from 'node:assert/strict';

// Enter from the title, then move between activities using the paused game.
// The shared browser test has stopped the render loop at this point.
export async function checkActivities(page){
  const click=id=>page.click('#'+id);
  const press=key=>page.keyboard.press(key);
  const focused=()=>page.evaluate(()=>document.activeElement.id);
  const pause=async()=>{
    await press('Escape');
    await page.waitForFunction(()=>document.querySelector('#pause').open&&!document.pointerLockElement);
  };
  const choose=label=>page.selectOption('#activity-destination',{label});
  const go=async()=>{
    await click('activity-start');
    assert.ok(await page.isHidden('#activities')&&await page.isHidden('#pause'));
    return page.evaluate(()=>{
      const p=toolkit.player;
      for(let i=0;i<8;i++)p.update(1/60);
      return p.prompt;
    });
  };

  await click('open-activities');
  assert.equal(await focused(),'activity-padel');
  await press('ArrowDown');
  assert.equal(await page.textContent('#activity-name'),'Table tennis');
  await press('m');await press('u');
  assert.ok(await page.isHidden('#atlas')&&await page.isHidden('#studio'));
  await press('Escape');
  assert.equal(await focused(),'open-activities');
  assert.ok(await page.isVisible('main'));
  await click('open-activities');
  await click('activity-person');
  assert.doesNotMatch(await page.textContent('#activity-keys'),/\bU\b/);
  await click('activity-start');
  assert.ok(await page.isVisible('#studio'));
  await press('Escape');
  await click('open-activities');

  for(const [tab,count,prompt] of [
    ['padel',2,'Play padel'],['tableTennis',3,'Play table tennis'],['basketball',2,'Shoot ball'],
    ['volleyball',1,'Play beach volleyball'],['gym',9],['weights',2]
  ]){
    await click('activity-'+tab);
    const labels=await page.locator('#activity-destination option').allTextContents();
    assert.equal(labels.length,count);
    for(const label of labels){
      await choose(label);
      assert.equal(await go(),prompt??(label==='Boxing'?'Box':label),label);
      if(label==='Blue table'||tab==='volleyball'){
        // Serve but miss the returns. The last point must give way to the
        // final score and a single rematch must restore the live HUD.
        await press('e');
        const tally=await page.evaluate(id=>{
          const p=toolkit.player,call=document.querySelector('#'+id+'-call strong');
          const banner=document.getElementById('match-result');
          for(let i=0;i<4500&&banner.hidden;i++){
            if(call.textContent==='Your serve'){
              for(const type of ['keydown','keyup'])dispatchEvent(new KeyboardEvent(type,{code:'Space'}));
            }
            p.update(1/30);
          }
          for(let i=0;i<15;i++)p.update(1/30);
          return [banner.dataset.sport,document.getElementById('match-outcome').textContent,
            document.getElementById('match-tally').textContent,call.getClientRects().length];
        },tab==='volleyball'?'vb':'tt');
        assert.equal(tally[0],tab);
        assert.equal(tally[1],'LOST');
        const [home,away]=tally[2].split(' – ').map(Number);
        assert.ok(away>=(tab==='volleyball'?7:11)&&away-home>=2);
        assert.equal(tally[3],0);
        assert.ok(await page.isVisible('#match-result.lost'));
        await press('Space');
        await page.evaluate(()=>toolkit.player.update(1/30));
        assert.ok(await page.isHidden('#match-result'));
        assert.ok(await page.isVisible(tab==='volleyball'?'#vb-score':'#tt-score'));
        await press('e');
      }
      if(label==='Triceps dips'){
        await press('e');
        await press('Space');
        await page.evaluate(()=>{
          for(let i=0;i<90;i++)toolkit.player.update(1/30);
          toolkit.step(1);
        });
        assert.ok(await page.isVisible('#match-result[data-sport=strength].lost'));
        assert.equal(await page.textContent('#match-outcome'),'OVER');
        assert.equal(await page.textContent('#match-tally'),'0 reps');
        await press('r');
        await page.waitForFunction(()=>{
          toolkit.step(1);
          return document.getElementById('match-result').hidden;
        });
        assert.ok(await page.isVisible('#effort'));
        await press('e');
      }
      if(label==='Sit-ups'){
        await press('e');
        await press('Space');
        await pause();
        await click('pause-activities');
        assert.ok(await page.isVisible('#activity-notice'));
        await click('activity-map');
        await press('Escape');
        assert.equal(await focused(),'pause-activities');
        assert.equal(await page.evaluate(()=>toolkit.player.effort.taps),1);
        await click('pause-activities');
        await click('activity-gym');
      }else{
        await pause();
        await click('pause-activities');
      }
      assert.equal(await page.inputValue('#activity-destination'),label);
    }
  }
  await click('activity-vehicles');
  const choices=page.locator('#activity-destination option');
  assert.equal(await choices.count(),31);
  await click('vehicle-prev');
  assert.equal(await page.inputValue('#activity-destination'),'lorry');
  await click('vehicle-next');
  assert.equal(await page.inputValue('#activity-destination'),'car');
  await choose('Police car');
  assert.match(await page.textContent('#activity-keys'),/siren/);
  await choose('Sports motorbike');
  assert.equal(await page.textContent('#activity-name'),'Sports motorbike');
  assert.match(await page.textContent('#activity-place'),/51 mph/);
  assert.ok(await page.locator('#activity-art canvas').evaluate(c=>
    c.getContext('2d').getImageData(0,0,c.width,c.height).data.some(v=>v>0)));
  await choose('Green scooters');
  assert.equal(await go(),'Ride scooter');
  await pause();
  await click('pause-activities');
  await choose('Bicycle');
  assert.equal(await go(),'Dismount');
  await pause();
  await click('pause-activities');
  await click('activity-map');
  await choose('The Quadrangle');
  await go();
  assert.deepEqual(await page.evaluate(()=>[toolkit.player.pos.x,toolkit.player.pos.z]),[4.7,-19.6]);
  await pause();
  await click('pause-activities');
  await click('close-activities');
  assert.ok(await page.isVisible('#pause'));
  await click('pause-main');

  // The race borrows a coupé. Verify that leaving removes it so the
  // next race can use the exact same grid, even after a recovery.
  await click('open-activities');
  await click('activity-racing');
  const tracks=await page.locator('#activity-destination option').allTextContents();
  assert.equal(tracks.length,4);
  for(const name of tracks){
    await choose(name);
    await click('activity-start');
    const run=await page.evaluate(()=>{
      const p=toolkit.player,r=p.race;
      const start=p.pos.clone();
      dispatchEvent(new KeyboardEvent('keydown',{code:'ShiftRight'}));
      dispatchEvent(new KeyboardEvent('keyup',{code:'ShiftRight'}));
      p.update(.02);
      if(!p.rig.parent.getObjectByName('Exhaust flames').visible)throw Error('Missing race exhaust burst');
      dispatchEvent(new KeyboardEvent('keydown',{code:'KeyW'}));
      for(let i=0;i<139;i++)p.update(.02);
      const still=p.pos.distanceTo(start);
      for(let i=0;i<105;i++)p.update(.02);
      dispatchEvent(new KeyboardEvent('keyup',{code:'KeyW'}));
      return [r.track.name,p.drivenCar.name,still,r.distance>10,r.cpu.distance>10];
    });
    assert.deepEqual(run,[name,'sports coupé',0,true,true]);
    await press('c');
    await press('r');
    assert.deepEqual(await page.evaluate(()=>[toolkit.player.race.distance,toolkit.player.state.cabView]),[0,1]);
    await press('c');
    if(name===tracks[0]||name===tracks[1]){
      // Drive through the last gate with the accelerator held. Neither the
      // finish nor the victory graphic should stop the car or release W.
      const lost=name===tracks[1];
      const rolling=await page.evaluate(lost=>{
        const p=toolkit.player,r=p.race,car=p.drivenCar;
        r.passed=r.track.gates.length-1;
        if(lost){
          r.cpu.distance=r.track.length;
          r.cpu.finish=r.time-.5;
        }
        const {x,z,yaw}=r.track.pose(r.track.length-.1);
        p.pos.set(x,toolkit.heightAt(x,z),z);
        Object.assign(p.state,{yaw,camYaw:yaw,speed:15});
        dispatchEvent(new KeyboardEvent('keydown',{code:'KeyW'}));
        toolkit.step(1);
        const finish=p.pos.clone();
        for(let i=0;i<12;i++)p.update(.02);
        dispatchEvent(new KeyboardEvent('keyup',{code:'KeyW'}));
        return !p.race&&p.drivenCar===car&&p.state.speed>15&&finish.distanceTo(p.pos)>3;
      },lost);
      assert.ok(rolling);
      assert.ok(await page.isVisible('#victory')&&await page.isHidden('#race-hud'));
      assert.equal(await page.textContent('#win-outcome'),lost?'LOST':'WON!');
      assert.equal(await page.isVisible('.win-watch'),lost);
      assert.equal(await page.isVisible('.win-trophy'),!lost);
      assert.ok((await page.textContent('#win-event')).includes(name));
      await press('r');
      assert.ok(await page.isHidden('#victory'));
      assert.deepEqual(await page.evaluate(()=>[toolkit.player.race.track.name,toolkit.player.race.time]),[name,-3]);
    }
    await press('e');
    assert.ok(await page.evaluate(()=>!toolkit.player.race&&!toolkit.player.state.activity));
    await pause();
    await click('pause-activities');
  }
  // Launch the footrace, then use the finish line to run back. Space
  // during the countdown or after finishing must never jump or retry.
  await click('activity-sprint');
  await choose('Northbound');
  await page.selectOption('#race-pace',{label:'Pro'});
  await click('activity-start');
  await press('Space');
  const sprint=await page.evaluate(()=>{
    const p=toolkit.player,r=p.race;
    const start=p.pos.clone();
    for(let i=0;i<180;i++)p.update(1/60);
    const still=start.distanceTo(p.pos);
    for(let i=0;i<900&&!r.result;i++){
      // React after 200 ms and sustain 7.5 taps per second.
      if(i>=12&&(i-12)%8===0){
        dispatchEvent(new KeyboardEvent('keydown',{code:'Space'}));
        dispatchEvent(new KeyboardEvent('keyup',{code:'Space'}));
      }
      p.update(1/60);
    }
    toolkit.step(1);
    return [r.kind,r.pace.name,still,r.result?.won,r.distance,p.state.ground];
  });
  assert.deepEqual(sprint,['sprint','Pro',0,true,100,true]);
  await press('Space');
  assert.ok(await page.isVisible('#victory.sprint .win-trophy')&&await page.isHidden('#race-hud'));
  assert.match(await page.textContent('#win-time'),/^0:\d\d\.\d\d$/);
  assert.ok(await page.evaluate(()=>{
    const p=toolkit.player,finish=p.pos.clone();
    for(let i=0;i<45;i++)p.update(1/60);
    const travel=p.pos.distanceTo(finish);
    return !p.race&&!p.state.activity&&p.state.ground&&travel>2.9&&travel<3.4;
  }));
  assert.match(await page.evaluate(()=>toolkit.player.prompt),/100 m/);
  await press('e');
  assert.equal(await page.evaluate(()=>toolkit.player.race.track.direction),'Southbound');
  assert.ok(await page.isHidden('#victory'));
  await press('r');
  await pause();
  assert.equal(await page.textContent('#pause-mode'),'100 m sprint');
  await click('resume');
  await page.evaluate(()=>toolkit.step(1));
  assert.ok(await page.isVisible('#sprint-meter')&&await page.isHidden('#race-call'));
  await page.evaluate(()=>{
    const p=toolkit.player;
    for(let i=0;i<900&&!p.race.result;i++)p.update(1/30);
    toolkit.step(1);
  });
  assert.ok(await page.isVisible('#victory.sprint.lost .win-watch'));
  assert.match(await page.textContent('#win-time'),/DNF/);
  assert.equal(await page.textContent('#win-best'),'');
  await press('r');
  assert.ok(await page.isHidden('#victory'));
  await press('e');
  await page.evaluate(()=>toolkit.step(1));
  assert.ok(await page.isHidden('#race-hud'));
  assert.ok(await page.isVisible('#help')&&await page.isVisible('#map'));
  await pause();
  await click('pause-activities');
  assert.match(await page.textContent('#race-best'),/Best/);
  await click('close-activities');
  await click('pause-main');
}
