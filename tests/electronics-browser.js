import {more} from '../src/map.js';
import {libraryRear} from '../src/landmarks/cohen-plan.js';
import {entryU,storeU,frontage} from '../src/landmarks/electronics-plan.js';

export async function checkElectronics(page,openAtlas,checkLocation,checkWalk){
  for(const name of ['Electrical Engineering · East','Electrical Engineering · Link',
    'Electrical Engineering · Rear','Brownlow Hill · Posters','Electronics · Service Lane','IT Services']){
    const [,x,z]=more.find(([key])=>key===name);
    await openAtlas();
    await page.fill('#search',name);
    await page.keyboard.press('Enter');
    await checkLocation(x,z,.06);
  }
  for(const [name,path] of [
    // Stay in the centre of the passage past the yard lamp, then use
    // the clear strip of pavement outside the lighting and cabinets.
    ['link to car park',[[-3.2,6.27],[-3.2,-7.56],[-3.2,-17.42],[-3.2,-45.06],[.88,-54.45]]],
    ['Brownlow Hill frontage',[[-4,7.49],[26,7.49],[44,7.49],[67,7.49],[82,7.49]]],
    ['delivery doorway',[[storeU,-54.5],[storeU,-47]]],
    ['rear ramp',[[entryU,-54.5],[entryU,-49.6],[entryU,-46.99]]],
    ['service lane',[[entryU,-54.49],[61.74,-54.49],[61.74,-41.8],[61.74,-11.58]]],
    ['IT service path',[[80.86,-42.14],[80.86,-34.21],[80.86,-10]]]
  ]){
    await checkWalk('Block B · '+name,frontage,path);
    await checkWalk('Block B · '+name+' return',frontage,path.slice().reverse());
  }
  for(const [name,path] of [
    ['cycle gate',[[-44.5,13.51],[-33.16,13.51]]],
    ['loading lane',[[8.54,17.5],[8.85,1],[8.87,-8.75],[7.46,-10.17],[7.25,-36.32],[7.36,-44.88]]],
    ['parking aisle',[[7.84,-27.78],[43,-28.81]]]
  ]){
    await checkWalk('Harold Cohen · '+name,libraryRear,path);
    await checkWalk('Harold Cohen · '+name+' return',libraryRear,path.slice().reverse());
  }
}
