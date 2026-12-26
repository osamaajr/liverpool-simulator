import assert from 'node:assert/strict';
import {stops,more} from '../src/map.js';
import {chathamWalk as walk} from '../src/landmarks/south-plan.js';
import {rendall,lane} from '../src/landmarks/rendall-plan.js';
import {vineFront,bertieDoor} from '../src/landmarks/vine-court.js';
import {line} from '../src/landmarks/exterior.js';

export async function checkSouthWalk(page,checkWalk,checkLocation,openAtlas){
  for(const name of ['Garstang Museum','Behind Abercromby Square','Rendall Building','Rendall · east entrance',
      'Rendall Courtyard','Law and Social Justice','Chatham Building','Vine Court','Vine Court East','Vine Court West',
      'Justice Garden','South Campus Teaching Hub','Management School','Bertie & Bella’s']){
    const [,x,z]=[...stops,...more].find(([label])=>label===name);
    await openAtlas();
    await page.fill('#search',name==='Bertie & Bella’s'?'Berties and Bellas':name);
    await page.keyboard.press('Enter');
    await checkLocation(x,z,.07);
  }
  assert.equal(await page.textContent('#place'),'Bertie & Bella’s');
  // Walk directly at each sliding door from the pavement. Both leaves
  // should stop the player one radius out, with no interaction behind them.
  for(const u of [bertieDoor-.31,bertieDoor+.31]){
    const end=await page.evaluate(([x,z,yaw])=>{
      const p=window.toolkit.player;
      p.go(x,z);p.look(yaw,0);
      dispatchEvent(new KeyboardEvent('keydown',{code:'KeyW'}));
      for(let i=0;i<120;i++)p.update(1/60);
      dispatchEvent(new KeyboardEvent('keyup',{code:'KeyW'}));
      return [p.pos.x,p.pos.z,!!p.prompt];
    },[...vineFront.xy(u,5),vineFront.angle]);
    const [x,z]=vineFront.xy(u,1.356);
    assert.ok(Math.hypot(end[0]-x,end[1]-z)<.045&&!end[2],JSON.stringify(end));
  }
  await checkWalk('Bertie & Bella’s pavement',vineFront,[[bertieDoor,6.5],[bertieDoor,1.6],[bertieDoor,6.5]]);
  await checkWalk('Chatham Street past Law to Vine Court',walk,[[0,-32],[0,73.7],[0,-32]]);
  for(const [name,route] of [
    ['Behind Abercromby Square',[[109.5,lane],[42,lane],[-2.57,lane],[-2.57,22.74]]],
    ['Garstang Museum',[[85,lane],[78.14,lane],[78.14,-11.05]]],
    ['Rendall passage',[[42,lane],[42,29.35],[13.64,29.35]]],
    ['Sculpture and east plaza',[[22.96,22.81],[22.96,29.34],[62.2,29.34],[62.2,40.51]]]
  ]){
    await checkWalk(name,rendall,route);
    await checkWalk(name+' return',rendall,route.slice().reverse());
  }
  await checkWalk('Law entrance',walk,[[1.28,3.12],[-10.11,3.12]]);
  await checkWalk('Justice Garden to the teaching hub',walk,[[-1,34.42],[-25.7,34.42],[-25.7,40.27]]);
  await checkWalk('Vine Court West gate',walk,[[.1,31.95],[30.07,31.95],[30.07,52.13],[23.19,52.13],[23.19,64.4]]);
  await checkWalk('Vine Court East gate',walk,[[70.28,101],[70.28,49.37],[92.1,49.37],[92.1,59.13]]);
  await checkWalk('Pedestrian link to Grove Street',walk,[[.1,-.36],[91,-.36]]);
  const chapel=line([196.2,523.2],[194.8,540.1]),mid=chapel.len/2;
  for(const s of [-1,1]){
    const bottom=[mid+s*8.18,1.57],top=[mid,1.57];
    await checkWalk('Chatham steps '+s,chapel,[bottom,top,bottom],[...Array(7).fill(17),...Array(7).fill(-17)]);
  }
  const result=await page.evaluate(([x,z])=>{
    const p=window.toolkit.player;
    p.go(x,z);p.update(1/60);
    const toggle=()=>{
      for(const type of ['keydown','keyup'])dispatchEvent(new KeyboardEvent(type,{code:'KeyE'}));
      p.update(1/60);return p.state.activity;
    };
    const kind=toggle(),stood=!toggle();
    return [kind,stood];
  },walk.xy(-3.55,17.28));
  assert.deepEqual(result,['bench',true]);
}
