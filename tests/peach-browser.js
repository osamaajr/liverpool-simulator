import assert from 'node:assert/strict';
import {line} from '../src/landmarks/exterior.js';
import {more,stops} from '../src/map.js';
import {peach,world,southPeach} from '../src/landmarks/peach-plan.js';

export async function checkPeachStreet(page,checkWalk,checkLocation,openAtlas){
  for(const name of ['Peach Street Crossing','Peach Street · Chinese Garden','Peach Street Car Park','The Augustus John','Chadwick North Entrance','Chadwick Building']){
    const [,x,z]=more.find(([title])=>title===(name==='Chadwick North Entrance'?'Chadwick Building':name));
    await openAtlas();
    await page.fill('#search',name);
    await page.keyboard.press('Enter');
    await checkLocation(x,z,.07);
  }

  for(const [query,name=query] of [['Ground Place','Crown Place'],['Crown Place · Brownlow Hill'],
    ['Ground Place reception','Crown Place · Reception'],['Crown Place · Gardens'],['Crown Place · Grove Street'],['Central Teaching Hub'],
    ['Grove Street · Chemistry gate'],['Crown Place · Grove Walk'],['Chemistry Garden']]){
    const [,x,z]=[...stops,...more].find(([title])=>title===name);
    await openAtlas();
    await page.fill('#search',query);
    await page.keyboard.press('Enter');
    await checkLocation(x,z,.07);
  }
  const campus=line([0,0],[1,0]);
  await checkWalk('Peach Street to Chesnut Street',southPeach,[[0,-53],[0,50],[0,-2]]);
  await checkWalk('Laboratory footway',southPeach,[[3.64,-11],[3.64,41.4]]);
  await checkWalk('Garden paths and both dropped kerbs',campus,[[157,224.38],[146.06,223.51],[143.73,253.44],[155.3,254.31]]);
  await checkWalk('Architecture terrace approach',campus,[[144,249],[118,247],[118,252.6]]);
  const arrival=name=>[...stops,...more].find(([title])=>title===name).slice(1,3);
  await checkWalk('Crown Place to reception',campus,[arrival('Crown Place'),[230,111],[227.52,105.14],[225.45,112.8],[226.23,122.41]]);
  await checkWalk('Crown Place door from map',campus,[arrival('Crown Place · Reception'),[227.52,105.14]]);
  await checkWalk('From Peach Street to Crown Place',campus,[[170.6,94.7],[187.7,95.89],[201.25,100.44],
    [221.29,105.67],[225.92,107.07],[227.93,105.25]]);
  await checkWalk('Crown Place Chatham Street',campus,[[239,117],[238.5,108],[239.42,95.44],[242.13,69.41]]);
  await checkWalk('Crown Place diagonal garden path',campus,[[270,120.91],[252.92,114.17],[240.03,109.44]]);
  await checkWalk('Walk from Grove Street to Crown Place',campus,[arrival('Grove Street · Chemistry gate'),
    [340.43,144.88],[333.28,133.1],[320.9,110.48]]);
  await checkWalk('Grove Walk to Chemistry Garden',campus,[arrival('Crown Place · Grove Walk'),
    [293.65,130.17],[292.15,138.84],[290.62,148],[288.26,166.91],[286.53,193.68],arrival('Chemistry Garden')]);
  await checkWalk('Garden table spurs',campus,[[302.48,194.95],[302.76,189.84],[302.48,194.95],
    [309.21,195.52],[309.59,190.32]]);
  await checkWalk('Grove Street side path',campus,[[347.51,113.7],[332.71,123.3],[324.49,124.38]]);
  await checkWalk('Walk along the railway wall',campus,[[365.41,143.3],[375.26,145.15],[395.34,150.97],[418.86,157.65]]);
  await checkWalk('Augustus John to Crown Place',peach,[[-7.2,.54],[18,.54],[-7.2,.54]]);
  await checkWalk('Crossing to north doors',peach,[[.1,.72],[10,3.99],[17,8.55],[23,19.5],[28.03,20],[28.03,30.46],[28.03,18.55]]);
  await checkWalk('Under north doors',peach,[[5,30],[51.63,30],[5,30]]);
  // Walk sideways through both former handrails, then up to the sill.
  await checkWalk('Chadwick cycle apron',peach,[[45.67,26.52],[45.7,34.94],[48.32,34.94],[43.7,34.94],[45.7,34.94],[45.7,35.01]]);
  await checkWalk('Cutting to Bikiosk via Chatham Street',peach,[[46,24],[58.95,25.8],[60.45,29.1],[60.45,53.15],[60.45,25.8]]);
  await checkWalk('Chadwick setts and empty permit bay',peach,[[45.7,30],[51.82,30],[51.82,47.4],[51.82,38.42],[61,38.42]]);
  await checkWalk('Maths footway',peach,[[.1,8],[.1,16.1],[-4,16.1],[-4,35.2]]);
  await checkWalk('Maths rear steps',peach,[[-4.27,40],[-4.27,49]],Array(5).fill(16));
  await checkWalk('Theatre footway',peach,[[6.36,11.1],[6.36,28.1]]);
  await checkWalk('Open parking bay',peach,[[12,50.3],[8,50.3]]);

  const {seats,stopped}=await page.evaluate(({benches,lanes})=>{
    const p=window.toolkit.player;
    function press(code,frames){
      dispatchEvent(new KeyboardEvent('keydown',{code}));
      for(let i=0;i<frames;i++)p.update(1/60);
      dispatchEvent(new KeyboardEvent('keyup',{code}));
    }
    const seats=benches.map(([x,z])=>{
      p.go(x,z);
      const start=p.pos.clone();
      press('KeyE',1);
      const seated=p.state.activity==='bench';
      press('KeyE',1);
      return seated&&!p.state.activity&&start.distanceTo(p.pos)<.05;
    });
    const stopped=lanes.map(([[x,z],[X,Z]])=>{
      p.go(x,z);
      p.look(Math.atan2(x-X,z-Z),-.14);
      press('KeyW',150);
      const distance=Math.hypot(p.pos.x-x,p.pos.z-z);
      return distance>1&&distance<5&&p.state.ground;
    });
    return {seats,stopped};
  },{benches:[...world([[14.68,17.52],[18.02,20.9],[19.5,6.16],[27,2.53]]),[243.02,117.97],[270.75,123.23],[302.81,189.57],[309.61,190.07]],
    lanes:[-1,3].map(x=>world([[x,16],[x,24]]))});
  assert.deepEqual(seats,[true,true,true,true,true,true,true,true],'Sit and stand by the railway cutting, Chadwick, Crown Place and Chemistry Garden');
  assert.deepEqual(stopped,[true,true],'Both closed barrier arms stop the player');
}
