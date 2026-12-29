import {streetPoint} from '../src/landmarks/pleasant-road.js';
import {ashtonRoad} from '../src/landmarks/ashton-plan.js';
import {hillFront} from '../src/landmarks/brownlow-plan.js';
import {hill} from '../src/landmarks/brownlow-east.js';
import {hotelDrive} from '../src/landmarks/paddington-plan.js';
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
  const bikes=['motorbike','moped','scrambler'];
  const cars=['sports coupé','roadster','luxury saloon','luxury SUV',
    'rally hatch','speedster','classic GT','track car','estate','camper van','off-roader','pickup',
    'police car','paramedic SUV','campus cart','double-decker',...bikes];
  const fleet=[...cars,'van','panel van','bus','lorry','taxi','excavator','dumper','loader','roller'];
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
      const jets=p.rig.parent.getObjectByName('Exhaust flames');
      dispatchEvent(new KeyboardEvent('keydown',{code:'ShiftLeft'}));
      p.update(1/60);
      const burst=jets.visible;
      for(let i=0;i<30;i++)p.update(1/60);
      dispatchEvent(new KeyboardEvent('keydown',{code:'ShiftLeft',repeat:true}));
      p.update(1/60);
      if(jets.visible)throw Error('A held Shift retriggered the exhaust');
      dispatchEvent(new KeyboardEvent('keyup',{code:'ShiftLeft'}));
      const signals=[],views=[],head=p.rig.getObjectByName('Eye line').parent;
      const count=p.drivenCar?.cabin?.views?.length??1;
      for(let i=0;i<=count;i++){
        press('KeyC');
        views.push(p.state.cabView);
        if(head.visible!==(p.state.cabView!==1))throw Error('Wrong driver visibility in view '+p.state.cabView);
      }
      press('KeyC');
      press('KeyQ',7);
      const look=p.state.camYaw-p.state.yaw;
      if(p.drivenCar?.response)for(let i=0;i<5;i++){
        press('KeyL');
        signals.push(p.drivenCar.signals);
      }
      press('KeyW',special?72:92);
      const moved=p.pos.distanceTo(start),rider=p.rig.visible;
      const yaw=p.state.yaw;
      const lookAfter=p.state.camYaw-yaw;
      if(!special)press('KeyD',10);
      const turn=p.state.yaw-yaw;
      press('Space',90);
      const braked=p.state.speed;
      press('KeyS',22);
      const reverse=p.state.speed;
      press('Space',45);
      const stop=p.pos.clone();
      press('KeyE');
      const off=p.state.activity,exit=p.pos.distanceTo(stop),verb=p.prompt,outside=p.state.cabView;
      press('KeyE');
      const back=p.state.activity,parked=p.drivenCar?.signals;
      p.go(0,0);
      p.update(1/60);
      return {activity,burst,moved,rider,turn,braked,reverse,off,exit,verb,back,signals,parked,views,look,lookAfter,outside,reset:p.state.activity};
    },special);
    const info=name+' '+JSON.stringify(result);
    assert.equal(result.activity,kind,info);
    assert.equal(result.burst,['sports coupé','roadster','speedster','classic GT','track car'].includes(name),info);
    if(name==='police car'||name==='paramedic SUV'){
      assert.deepEqual(result.signals,[1,2,0,1,2],info);
      assert.equal(result.parked,0,info);
    }
    if(special)assert.ok(result.moved>.9,info);
    else assert.ok(result.moved>3.8&&result.turn<-.01,info);
    assert.ok(result.rider,info);
    assert.deepEqual(result.views,name==='double-decker'?[1,2,3,0]:name==='bus'?[1,2,0]:[1,0],info);
    assert.ok(result.look>.15&&Math.abs(result.lookAfter-result.look)<.001,info);
    assert.equal(result.outside,0,info);
    assert.equal(result.braked,0,info);
    assert.ok(result.reverse<0,info);
    assert.ok(!result.off&&result.exit>.5,info);
    assert.equal(result.verb,bikes.includes(name)?'Ride '+name:kind==='car'?'Drive '+name:'Ride bike',info);
    assert.equal(result.back,kind,info);
    assert.equal(result.reset,null,info);
  }
  await checkParkingArms(page);
}

// The former permanently upright arms should now block walkers at rest,
// lift one lane at a time and let a car through without hitting the island.
export async function checkParkingArms(page){
  const lanes=[
    [ashtonRoad,107.54-.259,2.23,1],
    [ashtonRoad,110.68+.259,-1.32,-1],
    [hillFront,-28.34,-39.34,1]
  ];
  for(const [frame,u,v,dir] of lanes){
    const result=await page.evaluate(([[x,z],yaw])=>{
      const {player:p,heightAt}=window.toolkit;
      const arms=[];
      p.rig.parent.traverse(o=>{
        if(o.name==='Car park barrier arm'&&o.parent.name!==o.name&&Math.hypot(o.position.x-x,o.position.z-z)<10)arms.push(o);
      });
      const wait=n=>{for(let i=0;i<n;i++)p.update(1/60)};
      p.go(x,z);p.look(yaw,-.16);
      dispatchEvent(new KeyboardEvent('keydown',{code:'KeyW'}));
      wait(95);
      dispatchEvent(new KeyboardEvent('keyup',{code:'KeyW'}));
      const stop=Math.hypot(p.pos.x-x,p.pos.z-z);
      if(!p.startRide('car'))throw Error('No car available');
      p.pos.set(x,heightAt(x,z),z);
      p.state.yaw=p.state.camYaw=yaw;
      wait(24);
      const moving=arms.filter(a=>a.rotation.z>0&&a.rotation.z<Math.PI/2).length;
      wait(40);
      const open=arms.filter(a=>a.rotation.z===Math.PI/2).length;
      dispatchEvent(new KeyboardEvent('keydown',{code:'KeyW'}));
      wait(120);
      dispatchEvent(new KeyboardEvent('keyup',{code:'KeyW'}));
      const travel=Math.hypot(p.pos.x-x,p.pos.z-z);
      p.go(0,0);
      wait(140);
      return {stop,moving,open,travel,closed:arms.every(a=>a.rotation.z===0)};
    },[frame.xy(u-4*dir,v),frame.angle-dir*Math.PI/2]);
    const info=JSON.stringify({u,v,...result});
    assert.ok(result.stop>3.4&&result.stop<3.8,info);
    assert.equal(result.moving,1,info);
    assert.equal(result.open,1,info);
    assert.ok(result.travel>9,info);
    assert.ok(result.closed,info);
  }
  // Take the same car through the hotel gate and back, letting the arm
  // close between passes. A second car would meet the first parked in-lane.
  const {axis}=hotelDrive;
  const trip=await page.evaluate(([[x,z],yaw])=>{
    const {player:p,heightAt}=window.toolkit;
    if(!p.startRide('car'))throw Error('No car available');
    p.pos.set(x,heightAt(x,z),z);
    p.state.yaw=p.state.camYaw=yaw;
    function drive(code,n){
      dispatchEvent(new KeyboardEvent('keydown',{code}));
      for(let j=0;j<n;j++)p.update(1/60);
      dispatchEvent(new KeyboardEvent('keyup',{code}));
      return p.pos.x;
    }
    const inbound=drive('KeyW',213);
    drive('Space',180);
    const outbound=drive('KeyS',640);
    p.go(0,0);
    return {inbound,outbound};
  },[axis.xy(-23,0),axis.angle-Math.PI/2]);
  assert.ok(trip.inbound>403&&trip.outbound<375,JSON.stringify(trip));
}
