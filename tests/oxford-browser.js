import assert from 'node:assert/strict';
import {crossing,scooters} from '../src/landmarks/oxford-plan.js';
import {entrances,shelter,school,arts} from '../src/landmarks/terrace-plan.js';
import {more} from '../src/map.js';

export async function checkOxford(page,openAtlas,checkLocation,checkWalk){
  for(const name of ['Oxford Street crossing','Architecture · Abercromby Square','25 Abercromby Square']){
    const [,x,z]=more.find(([key])=>key===name);
    await openAtlas();
    await page.fill('#search',name);
    await page.keyboard.press('Enter');
    await checkLocation(x,z,.05);
  }
  // Traverse the old sign position as well as the two traffic lanes.
  const routes=[
    ['Centreline',[[-55,.05],[60,.05]]],
    ['Towards Mulberry Street',[[59,2.44],[-55,2.44]]],
    ['Towards the library',[[-55,-2.44],[59,-2.44]]],
    ['Pool to Architecture',[[-57,-6.07],[54.7,-6.07],[57.21,-6.97],[61.63,-6.97],[64.2,-6.07],[114,-6.07]]],
    ['Square footway',[[-42,6.08],[62,6.08]]],
    ['Signal crossing',[[-.12,20.54],[-.12,-11.63],[2.29,-15.7],[2.29,-32.55]]],
    ['Scooters and directory',[[-10.6,-8.51],[2.49,-8.51],[8.86,-8.6],[9.34,-7.93]]],
    ['School lawn',[[1.7,-5.97],[1.7,-12],[4.02,-18.4],[4.22,-25.27]]]
  ];
  for(const [label,points] of routes){
    await checkWalk('Oxford Street · '+label,crossing,points);
    await checkWalk('Oxford Street · '+label+' return',crossing,[...points].reverse());
  }
  for(const {axis,x,number,depth} of entrances){
    const route=[[x,3.12],[x,depth+.53]];
    await checkWalk('Steps to No. '+number,axis,route,Array(5).fill(17));
    await checkWalk('No. '+number+' to kerb',axis,route.reverse(),Array(5).fill(-17));
  }
  await checkWalk('Architecture area railings',school,[[.4,2.52],[43.61,2.52],[.4,2.52]]);
  await checkWalk('Behind the bus shelter',arts,[[.2,2.36],[5.87,2.36],[8.13,3.18],[13,3.18]]);
  const seat=await page.evaluate(([x,z])=>{
    const p=window.toolkit.player;
    function toggle(){
      for(const type of ['keydown','keyup'])dispatchEvent(new KeyboardEvent(type,{code:'KeyE'}));
      p.update(1/60);
    }
    p.go(x,z);toggle();
    const seated=p.state.activity==='bench';
    toggle();
    return seated&&!p.state.activity&&Math.hypot(p.pos.x-x,p.pos.z-z)<.03;
  },crossing.xy(shelter[0],shelter[1]-.973));
  assert.ok(seat,'Sit and stand at the Abercromby Square shelter');
  // Start beside a scooter at each fence, ride to the opposite pavement
  // and park short of the cellar railings. E should remount the same bike.
  const results=await page.evaluate(trips=>trips.map(([[x,z],yaw])=>{
    const p=window.toolkit.player;
    function key(code,down){dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code}))}
    function toggle(){key('KeyE',true);key('KeyE',false);p.update(1/60)}
    function run(frames){for(let i=0;i<frames;i++)p.update(1/60)}
    p.go(x,z);p.look(yaw,-.16);toggle();
    const mounted=p.state.activity==='scooter';
    key('KeyW',true);run(104);key('KeyW',false);run(40);
    const travelled=Math.hypot(p.pos.x-x,p.pos.z-z);
    toggle();const parked=p.prompt;
    toggle();const remounted=p.state.activity==='scooter';
    p.go(0,0);
    return {mounted,travelled,parked,remounted};
  }),[0,5].map(index=>{
    const [x,z]=scooters[index];return [crossing.xy(x,z+1.01),crossing.angle+Math.PI];
  }));
  for(const r of results){
    assert.ok(r.mounted&&r.travelled>14.38&&r.travelled<14.87&&r.parked==='Ride scooter'&&r.remounted,JSON.stringify(r));
  }
}
