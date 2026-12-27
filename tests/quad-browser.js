import {entryCentre,brodieEast} from '../src/landmarks/engineering-plan.js';
import assert from 'node:assert/strict';
import {court,polar,seatArcs} from '../src/quad-plan.js';
import {portal} from '../src/landmarks/harrison-entrance.js';
import {line} from '../src/landmarks/exterior.js';
import {stops,more} from '../src/map.js';

export async function checkQuadrangle(page,openAtlas,checkLocation,checkWalk){
  const [,x,z]=[...stops,...more].find(s=>s[0]==='Harrison Hughes');
  await openAtlas();
  await page.fill('#search','Harrison Hughes');
  await page.keyboard.press('Enter');
  await checkLocation(x,z,.05);
  const wall=line([-16.2,22.4],[-20.5,-5.7]);
  await checkWalk('Harrison Hughes arch',wall,[[portal.x,6.11],[portal.x,.54],[portal.x,6.11]]);

  const world=line([0,0],[1,0]);
  await checkWalk('Walker window frontage',world,[[-14.15,20.52],[-7.42,19.71],[-14.15,20.52]]);
  await checkWalk('Quadrangle to Brodie',world,[[-30,-13],[-47,-13],[-67,-13],[-71.5,-17]]);
  await checkWalk('Brodie recessed entrance',brodieEast,[[entryCentre,2.83],[entryCentre,-2.51],[entryCentre,2.83]]);
  await checkWalk('Whelan passage north',world,[[-37.55,-17],[-38.01,-25],[-38.97,-35.74],[-39.65,-44.6]]);
  await checkWalk('Whelan passage south',world,[[-39.65,-44.6],[-38.97,-35.74],[-38.01,-25],[-37.55,-17]]);
  for(const name of ['Whelan Building','Brodie Tower']){
    const [,x,z]=[...stops,...more].find(row=>row[0]===name);
    await openAtlas();
    await page.fill('#search',name);
    await page.keyboard.press('Enter');
    await checkLocation(x,z,.07);
  }
  const center=[court.cx,court.cz];
  for(const [side,a,r] of [['west',court.west,19],['east',court.east,16.34]]){
    const edge=polar(a,r);
    await checkWalk('Quadrangle '+side+' entry',world,[edge,center],[],true);
    await checkWalk('Quadrangle '+side+' exit',world,[center,edge],[],true);
  }
  for(const [side,a,r] of [['north',-Math.PI/2,17],['south',Math.PI/2,27]]){
    const high=polar(a,12),low=polar(a,r);
    await checkWalk('Quadrangle '+side+' descent',world,[high,low],[-12,-12,-12],true);
    await checkWalk('Quadrangle '+side+' ascent',world,[low,high],[12,12,12],true);
  }
  const seats=await page.evaluate(approaches=>{
    const player=window.toolkit.player;
    function interact(){
      for(const type of ['keydown','keyup'])dispatchEvent(new KeyboardEvent(type,{code:'KeyE'}));
      player.update(1/60);
    }
    return approaches.map(([x,z])=>{
      player.go(x,z);
      const start=player.pos.clone();
      interact();
      const seated=player.state.activity==='bench';
      interact();
      return seated&&!player.state.activity&&player.pos.distanceTo(start)<.01;
    });
  },seatArcs.map(({from,to})=>polar((from+to)/2,2.54)));
  assert.deepEqual(seats,[true,true,true],'Sit and stand at the three curved benches');
}
