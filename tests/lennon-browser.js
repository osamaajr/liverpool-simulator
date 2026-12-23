import assert from 'node:assert/strict';
import {more,stops} from '../src/map.js';
import {lennon,bays,parkAxis} from '../src/landmarks/lennon-plan.js';

export async function checkLennon(page,checkWalk,checkLocation,openAtlas){
  const destinations=['Yoko Ono Lennon Centre','Tung Auditorium · Oxford Street',
    'Lennon Centre · Plaza','Grove Street · Linear Park'];
  for(const name of destinations){
    const [,x,z]=[...stops,...more].find(([label])=>label===name);
    await openAtlas();
    await page.fill('#search',name);
    await page.keyboard.press('Enter');
    await checkLocation(x,z,.07);
  }
  const upper=[[28.01,1.26],[28.01,13.76],[26.45,15.67],[26.45,18.46]];
  const ramp=[[39.22,-9.14],[27.43,-9.14],[3.61,-9.14],[3.61,-3.78],[25.29,-3.78],[25.29,-.44],...upper];
  const park=[[39.29,-9.23],[38.92,18.72],[38.17,64.91],[34.09,65.72],[31.96,66.64],[31.96,73.75]];
  for(const [name,route,steps] of [
    ['Oxford steps',[[27.31,-14.88],[27.31,-.31],...upper],Array(11).fill(13)],
    ['Park steps',[[39.21,1.38],[29.1,1.38],...upper],Array(13).fill(13)],
    ['Plaza steps',[[-6.29,-14.52],[-6.29,2.91],[-6.78,11.06],[-1.12,11.29],[-1.12,22.05],[.78,22.05]],Array(12).fill(14)],
    ['Short steps to the turning space',[[3.51,-14.61],[3.51,-3.78],...ramp.slice(4)],Array(5).fill(15)],
    ['Ramp to upper doors',ramp,[]],['Grove path to zebra',park,[]]
  ]){
    await checkWalk(name,lennon,route,steps,true);
    await checkWalk(name+' return',lennon,route.slice().reverse(),steps.map(h=>-h),true);
  }
  await checkWalk('Upper perimeter walk',lennon,[[28.01,13.7],[28.01,-.43],[-.73,-.43],[-.61,11.34],[-.52,22.05]]);
  await checkWalk('Upper door sidelight',lennon,[[28.07,3.07],[28.07,18.81]]);
  await checkWalk('Lower entrance',lennon,[[38.93,18.72],[29.58,18.42]]);
  for(const z of [-31.51,-6.63])await checkWalk('Grove Street dotted crossing',lennon,[[47.61,z],[61.21,z]]);
  for(const x of [41.3,64.8])await checkWalk('Oxford Street dotted crossing',lennon,[[x,-27.2],[x,-14.21]]);
  const seated=await page.evaluate(points=>{
    const p=window.toolkit.player;
    const key=type=>dispatchEvent(new KeyboardEvent(type,{code:'KeyE'}));
    const toggle=()=>{key('keydown');key('keyup');p.update(1/60);return p.state.activity};
    return points.map(([x,z])=>{
      p.go(x,z);
      const seated=toggle()==='bench';
      return seated&&!toggle();
    });
  },bays.map(([z,s])=>lennon.xy(parkAxis(z)+s*1.44,z)));
  assert.ok(seated.every(Boolean),JSON.stringify(seated));
}
