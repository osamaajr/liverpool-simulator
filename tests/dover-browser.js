import {along,crossing} from '../src/landmarks/dover-plan.js';
import {plantDrive} from '../src/landmarks/waterhouse-plan.js';
import {more} from '../src/map.js';

export async function checkDover(page,openAtlas,checkLocation,checkWalk){
  for(const name of ['Dover Street','Dover Street · crossing','George Holt · Dover Street',
    'Thompson Yates · Veterinary Science','Johnston · Dover Street']){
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
    ['Veterinary entrance',[along(-38.98,-3.5),along(-38.98,3.2),[-39,-74],[-38,-65.21],[-29.54,-64.46]]],
    ['Whelan garden',[along(-38.98,3.2),[-39.92,-76],[-39.74,-66.9],[-40.43,-61.72],[-38.84,-37.2],[-37.55,-17]]],
    ['Front Runner',[[-40.13,-59.52],[-43.64,-59.66],[-44.34,-62.52],[-48.73,-62.87],[-48.36,-57.07],[-40.21,-57.17]]],
    ['Cross path',[[-30,-65.25],[-39.7,-66.02],[-50.96,-66.92],[-55.26,-67.29]]],
    ['DIF garden wall',[[-39.7,-66.22],[-50.96,-67.12],[-55.26,-67.53],[-61.77,-67.92]]],
    ['Laboratory walk',[[-38,-64.71],[-32.71,-64.36],[-33.12,-56.2],[-33.72,-46.96]]],
    ['Johnston service court',[[8.61,-69.41],[-3.32,-69.97],[-4.47,-66.51],[-8.47,-65.66],[-9.72,-51.34]]],
    ['Energy Centre drive',[plantDrive(0,1),plantDrive(0,39)]],
    ['Block A kerb',[plantDrive(-8.84,14.33),plantDrive(-8.84,39.42)]],
    ['George Holt service lane',[[57.7,-67.5],[31,-66.91],[13,-65.56],[13.05,-57]]],
    ['Ashton Street to the precinct',[[57.6,-82.1],[58.75,-59.5]]]
  ];
  for(const [name,path] of routes){
    await checkWalk('Dover Street · '+name,world,path);
    await checkWalk('Dover Street · '+name+' return',world,[...path].reverse());
  }
}
