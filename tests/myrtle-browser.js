import assert from 'node:assert/strict';
import {lot,crossing,chatham} from '../src/landmarks/myrtle-gate-plan.js';
import {stops,more} from '../src/map.js';
import {line} from '../src/landmarks/exterior.js';
import {campusEdge,edgeDistance} from '../src/campus-edge.js';

// A single walk using the normal movement and collision code. Cross Grove
// between the rail ends and finish at the east crossing.
const promenade=[
  [-29,599.9],[-20,605.4],[-8,605.6],[19,607.6],[48,609.9],[62,613.6],[110,617],
  [175,621.64],[183,621],[192,620.8],[210,622.45],[218,624.3],[235,625.65],
  [241,625.84],[247,626.56],[255,626.85],[260,625.58],[281.4,627.46],[296,628.72],
  [304,628.79],[310,625.35],[322,625.35],[326.24,628.67]
];
export async function checkMyrtle(page,checkWalk,checkLocation,openAtlas){
  const world=line([0,0],[1,0]);
  for(const [label,query=label] of [['Mr Zhang’s Kitchen','Mr Zhang'],['Philharmonic Court'],['Myrtle Street · Catharine Street'],['Myrtle Street'],
      ['Roxby · Table Tennis'],['Bedford Close'],['Vine Street'],['Chaiiwala · Myrtle Parade','Chawla'],['Sweet Time Bakery','Sweet Time'],['Chemist Cares','pharmacy']]){
    const [,x,z]=[...stops,...more].find(([name])=>name===label);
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
  await checkWalk('Catharine Street to Grove Street',world,promenade);
  await checkWalk('Myrtle Street east crossing',world,[[325.4,628.67],[325.4,644.1]]);
  await checkWalk('Vine Court pharmacy',world,[[281.4,627.46],[283.3,625.1]]);
  await checkWalk('Vine Court forecourt',world,[[248,627.36],[248,620.6]]);
  await checkWalk('Grove Street signals',world,[[303.6,628],[303.6,642.1]]);
  await checkWalk('Vine Street corner',world,[[247.2,630.1],[247.2,636.5],[251.63,640],[250.44,650]]);
  await checkWalk('Myrtle footway along the trees',world,[[253.9,638.18],[268,639.39],[291,641.05],[303.6,642.1]]);
  await checkWalk('Open ground before the railings',world,[[254,638.4],[253.21,647.75],[252.2,651.26]]);
  await checkWalk('Myrtle to the Teaching Hub',world,[[137,618.35],[138.5,604],[139.4,593.5],[140.9,573.6],[141.7,565.3],[148,565.8]]);
  await checkWalk('Myrtle through the planted refuge to Roxby',lot,[
    [crossing+.78,31.1],[crossing+.78,26],[crossing,22],[crossing,-4.38],[11.16,-4.38],
    [5.18,-4.38],[5.18,-11.61],[1,-11.61],[-6.58,-17.92]]);
  await checkWalk('Myrtle along the east wall of Rathbone',world,[
    [110.85,616.6],[111.03,611.1],[114.43,567],[114.65,562.1]]);
  await checkWalk('Chatham Street parking loop',world,[[177.3,601.4],[170.1,600.7],[161.7,606.1],[121.4,602.5],[122.3,591.8],[161.8,595.7],[170.1,600.7]]);
  await checkWalk('Rendall to Eleanor Rathbone',world,[[76.4,533],[74.37,552.05],[73.55,560.32]]);
  // Pass between the bicycle stands and the kerb before the first terrace.
  await checkWalk('Chatham Street beside Myrtle Parade',chatham,[[-21,-5.8],[-2.5,-5.8]]);
  await checkWalk('Myrtle Parade shops',world,[[65,645.56],[102,648.45]]);
  await checkWalk('Myrtle Parade to Tesco',world,[[103.45,642.96],[165,647.23]]);
  await checkWalk('Chaiiwala to bakery',world,[[98.58,644.19],[98.56,648.12],[87.58,647.18],[87.64,644.7]]);
  await checkWalk('Rathbone south entrance',world,[[68.9,613.5],[70.07,597.83],[68.9,613.5]]);
  await checkWalk('Bedford Street South',world,[[64.55,622],[63.07,642.7],[60.09,679.52],[59.33,686.55]]);
  await checkWalk('Bedford Close to the Myrtle Parade service path',world,[
    [60.3,677.2],[60,682.6],[133.7,688.6],[135.3,668.1]]);
  await checkWalk('Myrtle Street cafe',world,[[185.8,638.03],[198.76,638.87],[205.38,640.94],[241,643.48]]);
  await checkWalk('Vine Street to 92 Degrees along the footway',world,[[243,636.16],[204,633.92],[189.61,632.92]]);
  await checkWalk('Myrtle Street post box',world,[[19.7,619.53],[51,621.88]]);
  await checkWalk('Myrtle Street via Catharine Street to Philharmonic Court',world,[
    [41,613.95],[17,613.02],[-7.9,610.88],[-16,611.9],[-25.7,614.2],
    [-28.4,625.7],[-41.6,657.4],[-137.2,625.8]]);
  // Check the college crossing, the shop alley and the limits east and south of Myrtle.
  const result=await page.evaluate(()=>{
    const {player:p,step}=window.toolkit;
    const attempts=[[-24,604,Math.PI/2],[16.45,614,Math.PI],[321,635.9,-Math.PI/2],
      [17,671,Math.PI],[55.4,681,Math.PI],[93.9,685,Math.PI],
      [177,659,Math.PI],[247,645,Math.PI],[313.85,655,Math.PI]].map(([x,z,yaw])=>{
      p.go(x,z);p.look(yaw,0);step(1);
      const visible=p.rig.parent.getObjectByName('Campus boundary').visible;
      dispatchEvent(new KeyboardEvent('keydown',{code:'KeyW'}));
      for(let i=0;i<255;i++)p.update(1/60);
      dispatchEvent(new KeyboardEvent('keyup',{code:'KeyW'}));
      return {visible,blocked:p.state.atEdge,position:[p.pos.x,p.pos.z]};
    });
    const blockedDrop=[[-40,551],[374.7,641.3],[54,707],[90.2,740.7],[123.7,710],
      [174,713],[227,706],[280,684]].every(([x,z])=>{
      p.fly(true);p.pos.set(x,28,z);p.fly(false);
      return p.state.flying;
    });
    p.go(16.45,614);
    return {attempts,blockedDrop};
  });
  assert.ok(result.blockedDrop);
  for(const {blocked,visible,position} of result.attempts)
    assert.ok(blocked&&visible&&edgeDistance(campusEdge,...position)<.1,JSON.stringify(result));
  await page.keyboard.press('c');
  assert.equal(await page.evaluate(()=>toolkit.player.state.firstPerson),false);
}
