import assert from 'node:assert/strict';
import {more} from '../src/map.js';
import {line} from '../src/landmarks/exterior.js';

// A single walk using the normal movement and collision code. Cross Grove
// between the rail ends, then take the footway beside the cycle track.
const promenade=[
  [-221,539.3],[-203,545],[-161,557.9],[-120,570.3],[-75,584.2],[-40,595.3],
  [-29,599.9],[-20,605.4],[-8,605.6],[19,607.6],[48,609.9],[62,613.6],[110,617],
  [175,621.64],[183,621],[192,620.8],[210,622.45],[218,624.3],[235,625.65],
  [241,625.84],[247,626.56],[255,626.85],[260,625.58],[281.4,627.46],[296,628.72],
  [304,628.79],[310,625.35],[322,625.35],[326.24,628.67],[339,628.9],[352,632.3],
  [374,636.14],[391,635.7],[410,637.7],[428,640.5],[442,639],[454,642.2],
  [497,644.6],[547,647.26],[558,649.22],[591,652.23],[597,653.25],[601,657.3],[615,658.5]
];
export async function checkMyrtle(page,checkWalk,checkLocation,openAtlas){
  const world=line([0,0],[1,0]);
  for(const [label,query=label] of [['Myrtle Street'],['Chemist Cares','pharmacy']]){
    const [,x,z]=more.find(([name])=>name===label);
    await openAtlas();
    await page.fill('#search',query);
    await page.keyboard.press('Enter');
    await checkLocation(x,z,.07);
  }
  await page.keyboard.press('c');
  const view=await page.evaluate(()=>{
    const {player,renderer,step}=window.toolkit;
    const render=renderer.render;
    let eye;
    renderer.render=function(scene,camera){
      if(scene.children.includes(player.rig))eye=camera.position.y-player.pos.y;
      return render.call(this,scene,camera);
    };
    try{step()}finally{renderer.render=render}
    return [player.state.firstPerson,player.rig.visible,eye,player.eyeHeight];
  });
  assert.deepEqual(view.slice(0,2),[true,false]);
  assert.ok(Math.abs(view[2]-view[3])<1e-6, 'First-person camera must match the avatar eye height');
  await checkWalk('Hope Street to Crown Street',world,promenade);
  await checkWalk('Vine Court pharmacy',world,[[281.4,627.46],[283.3,625.1]]);
  await checkWalk('Vine Court forecourt',world,[[248,627.36],[248,620.6]]);
  await checkWalk('Grove Street signals',world,[[303.6,628],[303.6,642.1]]);
  await checkWalk('Myrtle Parade shops',world,[[65,646.06],[102,648.8]]);
  await checkWalk('Myrtle Parade to Tesco',world,[[103.45,642.96],[165,647.23]]);
  await checkWalk('Myrtle Street cafe',world,[[185.8,638.03],[241,641.63]]);
  await checkWalk('Myrtle Street post box',world,[[19.7,619.53],[51,621.88]]);
  await checkWalk('Arts Centre zebra',world,[[-37.42,595.95],[-41.61,609.31]]);
  await page.keyboard.press('c');
  assert.equal(await page.evaluate(()=>toolkit.player.state.firstPerson),false);
}
