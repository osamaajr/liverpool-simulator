import {along,crossing} from '../src/landmarks/dover-plan.js';
import {more} from '../src/map.js';

export async function checkDover(page,openAtlas,checkLocation,checkWalk){
  for(const name of ['Dover Street','Dover Street · crossing','George Holt · Dover Street']){
    const [,x,z]=more.find(([key])=>key===name);
    await openAtlas();
    await page.fill('#search',name);
    await page.keyboard.press('Enter');
    await checkLocation(x,z,.05);
  }
  const world={xy:(x,z)=>[x,z]};
  const routes=[
    ['Bend',[[56.6,-89],[55.5,-84],[48.2,-82.43],[40,-80.55],along(12),along(-31)]],
    ['Zebra',[crossing.xy(-1,0),crossing.xy(crossing.len+.48,0)]],
    ['Granite setts',[[32.76,-85.51],[32.78,-72.03]]],
    ['Pavement behind parking bays',[[29,-71.35],[13,-73.19],[-4,-74.32]]],
    ['George Holt service lane',[[57.7,-67.5],[31,-66.91],[13,-65.56],[13.05,-57]]],
    ['Ashton Street to the precinct',[[57.6,-82.1],[58.75,-59.5]]]
  ];
  for(const [name,path] of routes){
    await checkWalk('Dover Street · '+name,world,path);
    await checkWalk('Dover Street · '+name+' return',world,[...path].reverse());
  }
}
