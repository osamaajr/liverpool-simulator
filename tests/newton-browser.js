import {more,stops} from '../src/map.js';
import {point,across,vetFront,way,spine} from '../src/landmarks/newton-plan.js';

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
    ['Dansie Street',[across.xy(36,0),across.xy(-18,0)]],
    ['Newton Way',[way.xy(-4,-.75),way.xy(4,-.75),way.xy(9,0),way.xy(43,0)]],
    ['Veterinary ramp',[vetFront.xy(14.63,6.3),vetFront.xy(7.01,6.3),vetFront.xy(7.01,4.54)]],
    ['West gate',[[-174,29.3],[-119.5,23.47],[-104,18]]],
    ['Workshop apron',[[-104,18],[-85,23],[-64,26],[-52,30]]]
  ];
  await checkWalk('Veterinary steps down',vetFront,[[4,4.4],[4,8.6]],[-15,-15,-15,-15,-15,-21]);
  await checkWalk('Veterinary steps up',vetFront,[[4,8.6],[4,4.4]],[21,15,15,15,15,15]);
  for(const [name,path] of paths)for(const route of [path,[...path].reverse()])await checkWalk(name,frame,route);
}
