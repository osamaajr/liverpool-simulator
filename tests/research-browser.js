import {front,plazaStop,ramp,steps} from '../src/landmarks/research-plan.js';
import {rossDoor,duncanDoor} from '../src/landmarks/life-plan.js';

export async function checkResearch(page,openAtlas,checkLocation,checkWalk){
  await openAtlas();
  await page.fill('#search',plazaStop[0]);
  await page.keyboard.press('Enter');
  await checkLocation(plazaStop[1],plazaStop[2],1);
  const world={xy:(x,z)=>[x,z]};
  for(const u of [1.51,4.77,8.58,13.03]){
    await checkWalk('West Derby Street ascent '+u,front,[[u,-1.2],[u,3.35]],Array(steps).fill(14));
    await checkWalk('West Derby Street descent '+u,front,[[u,3.35],[u,-1.2]],Array(steps).fill(-14));
  }
  await checkWalk('Duncan steps return',world,[[219.73,-160],[219.73,-155]],Array(steps).fill(14));
  const route=[ramp.xy(20.56,-.98),ramp.xy(.15,-.98),[237.4,-150.82],[233,-150],[227,-149],duncanDoor.xy(0,2.09)];
  await checkWalk('West Derby Street ramp to Duncan',world,route);
  await checkWalk('Duncan to West Derby Street ramp',world,[...route].reverse());
  await checkWalk('Stairs past Form A to Ross',world,[front.xy(8.58,3.35),[230,-147],[232,-139],rossDoor.xy(0,2.1)]);
}
