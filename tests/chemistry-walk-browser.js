import assert from 'node:assert/strict';
import {eastGarden,gardenRoute,gardenStops,seats,pathX} from '../src/landmarks/chemistry-walk-plan.js';

export async function checkEastGarden(page,openAtlas,checkLocation,checkWalk){
  for(const [name,x,z] of gardenStops){
    await openAtlas();
    await page.fill('#search',name);
    await page.keyboard.press('Enter');
    await checkLocation(x,z,.06);
  }
  for(const [title,path] of [
    ['east garden',[[4.3,9],...gardenRoute,[4.36,73.81]]],
    ['Chemistry walk',[[9.7,6],[9.85,25],[10.16,54],[10.28,72.19],[10.29,76.54]]],
    ['factory approach',[[-4,73.19],[4.33,73.19],[10.29,76.54],[39.68,76.54]]],
    ['Regius court',[[10.21,71.96],[16,71.95],[16.15,57.41],[44.68,57.41],[44.68,73.31],[42.7,76.4]]],
    ['cycle gate',[[9.63,24.71],[13.08,24.72],[19.69,24.66]]]
  ]){
    await checkWalk(title,eastGarden,path);
    await checkWalk(title+' return',eastGarden,path.slice().reverse());
  }
  const approaches=[...seats.map(([x,v,t])=>t==='lounger'?[x,v+.94]:[x-.33,v]),
    [pathX(39.65)+.31,39.65]];
  const results=await page.evaluate(points=>{
    const p=window.toolkit.player;
    function use(){
      dispatchEvent(new KeyboardEvent('keydown',{code:'KeyE'}));
      p.update(1/60);
      dispatchEvent(new KeyboardEvent('keyup',{code:'KeyE'}));
    }
    return points.map(([x,z])=>{
      p.go(x,z);
      p.update(1/60);
      const start=p.pos.clone();
      use();
      const seated=p.state.activity==='bench';
      use();
      return seated&&!p.state.activity&&start.distanceTo(p.pos)<.06;
    });
  },approaches.map(pt=>eastGarden.xy(...pt)));
  assert.deepEqual(results,approaches.map(()=>true),'Sit down and stand up at the four pads and study perch');
}
