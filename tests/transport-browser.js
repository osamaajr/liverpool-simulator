import {streetPoint} from '../src/landmarks/pleasant-road.js';
import {hill} from '../src/landmarks/brownlow-east.js';
import assert from 'node:assert/strict';

// Run on the actual map and parking layout, including the active collision grid.
export async function checkTransport(page){
  // Use the ordinary E interaction at real parking spaces before testing
  // the map shortcuts. Check the kerbside delivery van on Grove Street too.
  for(const [kind,point,prompt] of [
    ['car',hill.xy(16.69,3.64),'Drive car'],
    ['bike',streetPoint(56.65,-7),'Ride bike'],
    ['car',[351.18,288.13],'Drive van']
  ]){
    const result=await page.evaluate(point=>{
      const p=window.toolkit.player;
      p.go(...point);
      p.update(1/60);
      const prompt=p.prompt;
      dispatchEvent(new KeyboardEvent('keydown',{code:'KeyE'}));
      dispatchEvent(new KeyboardEvent('keyup',{code:'KeyE'}));
      p.update(1/60);
      const activity=p.state.activity;
      p.go(0,0);
      return {prompt,activity};
    },point);
    assert.deepEqual(result,{prompt,activity:kind});
  }
  const fleet=['van','panel van','bus','lorry','taxi','excavator','dumper','loader','roller'];
  for(const name of ['car','bike',...fleet]){
    const special=fleet.includes(name),kind=special?'car':name;
    await page.keyboard.press('m');
    if(special){
      await page.selectOption('#vehicle',name);
      await page.click('#dispatch');
    }else await page.click('#transport [data-kind="'+kind+'"]');
    assert.ok(await page.locator('#atlas').isHidden(),name+' did not start');
    const result=await page.evaluate(special=>{
      const p=window.toolkit.player;
      function press(code,n=1){
        dispatchEvent(new KeyboardEvent('keydown',{code}));
        for(let i=0;i<n;i++)p.update(1/60);
        dispatchEvent(new KeyboardEvent('keyup',{code}));
      }
      const start=p.pos.clone(),activity=p.state.activity;
      press('KeyW',special?72:92);
      const moved=p.pos.distanceTo(start),rider=p.rig.visible;
      const yaw=p.state.yaw;
      if(!special)press('KeyD',10);
      const turn=p.state.yaw-yaw;
      press('Space',90);
      const braked=p.state.speed;
      press('KeyS',22);
      const reverse=p.state.speed;
      press('Space',45);
      const stop=p.pos.clone();
      press('KeyE');
      const off=p.state.activity,exit=p.pos.distanceTo(stop),verb=p.prompt;
      press('KeyE');
      const back=p.state.activity;
      p.go(0,0);
      p.update(1/60);
      return {activity,moved,rider,turn,braked,reverse,off,exit,verb,back,reset:p.state.activity};
    },special);
    const info=name+' '+JSON.stringify(result);
    assert.equal(result.activity,kind,info);
    if(special)assert.ok(result.moved>.9,info);
    else assert.ok(result.moved>3.8&&result.turn<-.01,info);
    assert.equal(result.rider,kind==='bike',info);
    assert.equal(result.braked,0,info);
    assert.ok(result.reverse<0,info);
    assert.ok(!result.off&&result.exit>.5,info);
    assert.equal(result.verb,kind==='car'?'Drive '+name:'Ride bike',info);
    assert.equal(result.back,kind,info);
    assert.equal(result.reset,null,info);
  }
}
