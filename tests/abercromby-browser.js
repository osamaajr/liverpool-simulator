import assert from 'node:assert/strict';
import {plant,gardenPaths} from '../src/landmarks/square.js';
import {toPts} from '../src/geom.js';
import {more} from '../src/map.js';

export async function checkAbercromby(page,openAtlas,checkLocation,checkWalk){
  for(const name of ['Garden House','Liverpool Heroes Memorial','Abercromby Square · east lawn']){
    const [,x,z]=more.find(([key])=>key===name);
    await openAtlas();await page.fill('#search',name);await page.keyboard.press('Enter');
    await checkLocation(x,z,.05);
  }
  const routes=[
    ['west gate',[[-58,-1.96],[-1.91,-1.96]]],
    ['north gate',[[1.29,-37.58],[1.29,-5.15]]],
    ['south gate',[[1.29,40.5],[1.29,1.04]]],
    ['northeast gate',[[52.6,-27.3],[45,-27.6],[39.6,-27.3]]],
    ['southeast gate',[[52.6,20.3],[44,20.1],[38.7,20.3]]],
    ['east pavement',[[52.74,22],[52.74,37]]]
  ];
  for(const [key,path] of routes){
    await checkWalk('Abercromby '+key,{xy:plant},path);
    await checkWalk('Abercromby '+key+' return',{xy:plant},[...path].reverse());
  }
  const loop=toPts(gardenPaths[0].p);
  for(const path of [loop,[...loop].reverse()])await checkWalk('Abercromby loop',{xy:(x,z)=>[x,z]},path);
  // Stand in front of each of the nine timber seat bays and toggle E.
  const tested=await page.evaluate(points=>{
    const p=window.toolkit.player;
    function toggle(){
      for(const type of ['keydown','keyup'])dispatchEvent(new KeyboardEvent(type,{code:'KeyE'}));
      p.update(1/60);
    }
    return points.every(([x,z])=>{
      p.go(x,z);toggle();
      const sat=p.state.activity==='bench';
      toggle();
      return sat&&!p.state.activity&&Math.hypot(p.pos.x-x,p.pos.z-z)<.03;
    });
  },[0,1,2,3,4,6,7,8,9].map(i=>plant(1.29+2.97*Math.sin(i*Math.PI/5),-1.96+2.97*Math.cos(i*Math.PI/5))));
  assert.ok(tested,'Garden House seating');
}
