import assert from 'node:assert/strict';
import {campusEdge,edgeDistance} from '../src/campus-edge.js';
import {more,stops} from '../src/map.js';
import {point,across,vetEntry,way,spine} from '../src/landmarks/newton-plan.js';

export async function checkGreatNewton(page,openAtlas,checkLocation,checkWalk){
  const frame={xy:(x,z)=>[x,z]};
  for(const name of ['Newton Way','Great Newton House','Veterinary School','Dover Court','Dansie Street','Engineering · access road']){
    const [,x,z]=[...stops,...more].find(([key])=>key===name);
    await openAtlas();
    await page.fill('#search',name);
    await page.keyboard.press('Enter');
    await checkLocation(x,z,1.05);
  }
  const paths=[
    ['Great Newton Street',spine],
    ['Newton west footway',spine.map(([,z])=>point(z,-4.66))],
    ['Newton east footway',spine.map(([,z])=>point(z,4.66))],
    ['Dansie Street junction',[across.xy(4.15,0),across.xy(-18,0)]],
    ['Newton Way junction',[way.xy(-10,-.75),way.xy(-1,-.75)]],
    ['Veterinary ramp',[[6.25,7.7],[6.25,-4.3],[2.93,-4.3],[2.93,.81],[1,.81]].map(p=>vetEntry.xy(...p))],
    ['West gate',[[-174,29.3],[-119.5,23.47],[-104,18]]],
    ['Workshop apron',[[-104,18],[-85,23],[-64,26],[-52,30]]]
  ];
  for(const u of [-1,1]){
    await checkWalk('Veterinary steps down',vetEntry,[[u,.8],[u,5]],Array(6).fill(-15));
    await checkWalk('Veterinary steps up',vetEntry,[[u,5],[u,.8]],Array(6).fill(15));
  }
  await checkWalk('Great Newton side steps down',vetEntry,[[6.3,-4.3],[9.7,-4.3]],Array(4).fill(-16));
  await checkWalk('Great Newton side steps up',vetEntry,[[9.7,-4.3],[6.3,-4.3]],Array(4).fill(16));
  for(const [name,path] of paths)for(const route of [path,[...path].reverse()])await checkWalk(name,frame,route);
  // The boundary should be visible on the pavement before the avatar
  // reaches the railway parapet. Keep the lower HUD free for actions.
  const contact=await page.evaluate(([x,z])=>{
    const {player:p,step}=window.toolkit;
    p.go(x,z);p.look(Math.PI/2,-.1);
    dispatchEvent(new KeyboardEvent('keydown',{code:'KeyW'}));
    for(let i=0;i<80;i++)p.update(1/60);
    dispatchEvent(new KeyboardEvent('keyup',{code:'KeyW'}));
    step(1);
    return {x:p.pos.x,z:p.pos.z,visible:p.rig.parent.getObjectByName('Campus boundary').visible,
      message:document.querySelector('aside').innerText.includes('Campus boundary')};
  },point(-10,-4.55));
  assert.ok(contact.visible&&!contact.message);
  assert.ok(edgeDistance(campusEdge,contact.x,contact.z)<.25);
}
