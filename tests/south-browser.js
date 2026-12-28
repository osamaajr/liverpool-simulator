import {frame as cambridge,steps as northSteps,entry} from '../src/landmarks/cambridge-plan.js';
import {checkBedfordWalk} from './bedford-browser.js';
import assert from 'node:assert/strict';
import {stops,more} from '../src/map.js';
import {chathamWalk as walk} from '../src/landmarks/south-plan.js';
import {links,loungers,tableCentres,walkAxis,doorAxis,roofLevel} from '../src/landmarks/rathbone-plan.js';
import {rendall,lane} from '../src/landmarks/rendall-plan.js';
import {vineFront,bertieDoor} from '../src/landmarks/vine-court.js';
import {line} from '../src/landmarks/exterior.js';

export async function checkSouthWalk(page,checkWalk,checkLocation,openAtlas){
  await checkBedfordWalk(checkWalk);
  for(const [name,route] of [
    ['Mulberry Street school pavement',[[.33,53.72],[.33,90.4]]],
    ['Mulberry Street beside the Arts Centre',[[-8.12,54],[-8.12,86],[-8.12,94],[-5.1,103],[-4.35,143]]],
    ['Cambridge Street and Back Bedford gate',[[1.94,0],[23.66,0],[23.66,39.18]]],
    ['Cambridge Street barrier to the undercroft',[[26.01,-2.95],[26.01,-27.27],[12.71,-27.27],[12.71,-43.97],[14.33,-45.71],[14.33,-52.14]]],
    ['Abercromby Square to Gordon Stephenson',[[74.74,-44.5],[66.78,-44.5],[66.78,entry],[57.95,entry]]]
  ]){
    await checkWalk(name,cambridge,route);
    await checkWalk(name+' return',cambridge,[...route].reverse());
  }
  for(const [x,z,,landing,n,going] of northSteps){
    const bottom=[x,z-landing-n*going-.35],top=[x,z-.47];
    await checkWalk('Cambridge steps '+x,cambridge,[bottom,top,bottom],[...Array(n).fill(18),...Array(n).fill(-18)]);
  }
  for(const name of ['The Cambridge Hotel','Bedford House','Cambridge Street Car Park','Gordon Stephenson Building',
      'Liverpool University Press','Sir Alastair Pilkington · Mulberry Street',
      'Cedar House · Mulberry Street','Back Bedford Street','Mulberry Place','Mulberry Place Car Park','School of Music',
      'University of Liverpool Maths School','Music · Bedford Street South','Garstang Museum','Behind Abercromby Square','Rendall Building','Rendall · east entrance',
      'Rendall Courtyard','Rathbone Garden','Eleanor Rathbone Building','Law and Social Justice','Chatham Building','Vine Court','Vine Court East','Vine Court West',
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
    ['Bedford to Eleanor Rathbone',[[doorAxis,26],[doorAxis,77.26]]],
    ['Rathbone Green to Roxby',[[doorAxis,walkAxis],[42.42,walkAxis],[42.42,29.36]]],
    ['Covered cycle aisle',[[32.37,walkAxis],[32.37,52.58]]],
    ...links.map(x=>['Rathbone garden link '+x,[[x,walkAxis],[x,73],[doorAxis,73]]]),
    ['Sculpture and east plaza',[[22.96,22.81],[22.96,29.34],[62.2,29.34],[62.2,40.51]]]
  ]){
    await checkWalk(name,rendall,route);
    await checkWalk(name+' return',rendall,route.slice().reverse());
  }
  // Test both sides of the tables, all six loungers and a return from
  // flight mode over clear felt, rather than over a duct or light well.
  const seats=[...loungers.flatMap(x=>[-1,0,1].map(i=>[x+i*1.75,63.16])),
    ...tableCentres.flatMap(x=>[[x,66.02],[x,69.41]])];
  const report=await page.evaluate(({seats,roof})=>{
    // The level landmark roof follows the median survey correction at
    // its footprint vertices, not the terrain under the landing point.
    const [outline]=window.campusData.buildings.find(b=>b.id==='r1282618').rings;
    const offsets=[];
    for(let i=0;i<outline.length;i+=2)offsets.push(window.toolkit.shift(outline[i],outline[i+1]));
    offsets.sort((a,b)=>a-b);
    const p=window.toolkit.player,missed=[];
    function use(){
      for(const type of ['keydown','keyup'])dispatchEvent(new KeyboardEvent(type,{code:'KeyE'}));
      p.update(1/60);
      return p.state.activity;
    }
    for(const [x,z] of seats){
      p.go(x,z);p.update(1/60);
      if(use()!=='bench'||use()||Math.hypot(p.pos.x-x,p.pos.z-z)>.06)missed.push([x,z]);
    }
    p.fly(true);p.pos.set(roof[0],16,roof[1]);p.fly(false);
    for(let i=0;i<100;i++)p.update(1/60);
    return {missed,height:p.pos.y,lift:offsets[offsets.length>>1]};
  },{seats:seats.map(p=>rendall.xy(...p)),roof:rendall.xy(-29,96)});
  assert.deepEqual(report.missed,[]);
  assert.equal(report.height,roofLevel+report.lift);
  await checkWalk('Law entrance',walk,[[1.28,3.12],[-10.11,3.12]]);
  await checkWalk('Justice Garden to the teaching hub',walk,[[-1,34.42],[-25.7,34.42],[-25.7,40.27]]);
  for(const [name,route] of [
    ['Vine Court West gate',[[.1,31.95],[30.07,31.95],[30.07,52.13],[29.37,52.13],[29.37,64.4],
      [29.37,82.68],[42.47,82.68],[42.47,61.03]]],
    ['Vine Court East gate',[[70.28,101],[70.28,49.37],[92.1,49.37],[92.1,59.13],[94.65,59.13],
      [94.65,57.66],[94.03,66],[94.03,81.17],[108.6,81.17],[111,81.17],[111,59.4],[95,59.4]]],
    ['Chatham to Grove behind Vine Court',[[30.07,52.13],[67.7,52.4],[72.6,49.3],[91,48.7],
      [91.4,37.3],[120.7,37.29],[129,37.29]]],
    ['Grove Wing living wall',[[119.24,34.29],[92.34,34.29],[92.34,21.03]]],
    ['Myrtle Street to the school',[[68.2,98.1],[67.7,52.4],[68,42],[71.95,42]]]
  ]){
    await checkWalk(name,walk,route);
    await checkWalk(name+' return',walk,route.slice().reverse());
  }
  await checkWalk('Pedestrian link to Grove Street',walk,[[.1,-.36],[91,-.36]]);
  const chapel=line([196.2,523.2],[194.8,540.1]),mid=chapel.len/2;
  for(const s of [-1,1]){
    const bottom=[mid+s*8.18,1.57],top=[mid,1.57];
    await checkWalk('Chatham steps '+s,chapel,[bottom,top,bottom],[...Array(7).fill(17),...Array(7).fill(-17)]);
  }
  for(const point of [[-3.55,17.28],[34.22,47.34],[38.55,38.55],[62.72,44.72]]){
    const result=await page.evaluate(([x,z])=>{
      const p=window.toolkit.player;
      p.go(x,z);p.update(1/60);
      const toggle=()=>{
        for(const type of ['keydown','keyup'])dispatchEvent(new KeyboardEvent(type,{code:'KeyE'}));
        p.update(1/60);return p.state.activity;
      };
      const kind=toggle(),stood=!toggle();
      return [kind,stood];
    },walk.xy(...point));
    assert.deepEqual(result,['bench',true],point.toString());
  }
}
