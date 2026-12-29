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
  await click('activity-start');
  assert.ok(await page.isVisible('#studio'));
  await press('Escape');
  await click('open-activities');

  for(const [tab,count,prompt] of [
    ['padel',2,'Play padel'],['tableTennis',3,'Play table tennis'],['basketball',2,'Shoot ball'],
    ['gym',9],['weights',2]
  ]){
    await click('activity-'+tab);
    const labels=await page.locator('#activity-destination option').allTextContents();
    assert.equal(labels.length,count);
    for(const label of labels){
      await choose(label);
      assert.equal(await go(),prompt??(label==='Boxing'?'Box':label),label);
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
      dispatchEvent(new KeyboardEvent('keydown',{code:'KeyW'}));
      for(let i=0;i<140;i++)p.update(.02);
      const still=p.pos.distanceTo(start);
      for(let i=0;i<105;i++)p.update(.02);
      dispatchEvent(new KeyboardEvent('keyup',{code:'KeyW'}));
      return [r.track.name,p.drivenCar.name,still,r.distance>10,r.cpu.distance>10];
    });
    assert.deepEqual(run,[name,'sports coupé',0,true,true]);
    await press('r');
    assert.equal(await page.evaluate(()=>toolkit.player.race.distance),0);
    await press('e');
    assert.ok(await page.evaluate(()=>!toolkit.player.race&&!toolkit.player.state.activity));
    await pause();
    await click('pause-activities');
  }
  await click('close-activities');
  await click('pause-main');
}
