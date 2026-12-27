import {dental,ambulance,dentalStops} from '../src/landmarks/dental-plan.js';

export async function checkDentistry(page,openAtlas,checkLocation,checkWalk){
  for(const [name,x,z] of dentalStops){
    await openAtlas();
    await page.fill('#search',name);
    await page.keyboard.press('Enter');
    await checkLocation(x,z,.06);
  }
  for(const [name,f,path] of [
    ['Dentistry front pavement',dental,[[41,3.92],[53,3.92],[62.63,3.92]]],
    ['Ambulance court',ambulance,[[0,-6.84],[0,-29.87]]],
    ['Edwards east footway',dental,[[62.88,1.59],[62.88,-15.48],[62.88,-23.4],[63.69,-31.27],[63.84,-34.02],[66.73,-37],[66.73,-56.31]]],
    ['Hospital link road',dental,[[-42.11,-58.1],[25,-58.1],[67,-58.1],[90,-57.3],[118,-53.41]]],
    ['Dental rear service bay',dental,[[42.91,-61.01],[42.91,-48.97]]]
  ]){
    await checkWalk(name,f,path);
    await checkWalk(name+' return',f,path.slice().reverse());
  }
}
