import {street,mouth,crossingU} from '../src/landmarks/ashton-street-plan.js';
import {ashtonRoad} from '../src/landmarks/ashton-plan.js';
import {more} from '../src/map.js';

export async function checkAshtonStreet(page,openAtlas,checkLocation,checkWalk){
  for(const name of ['Ashton Street · parking','Ashton Street · gates','Victorian Boiler House']){
    const [,x,z]=more.find(([key])=>key===name);
    await openAtlas();
    await page.fill('#search',name);
    await page.keyboard.press('Enter');
    await checkLocation(x,z,.05);
  }
  const frame={xy:street},bend=ashtonRoad.len;
  const routes=[
    ['Dover to Pembroke Place',[[1,-1.56],[bend,-1.56],[mouth,-1.56]]],
    ['West pavement',[[10,-5.4],[95.5,-5.4]]],
    ['Energy Centre doors',[[24.64,-14.41],[24.64,1.56]]],
    ['Behind the parking row',[[9,7.51],[66.61,7.51],[69.8,5.91],[79,5.91],[82,5.77]]],
    ['Zebra',[[crossingU,-5.01],[crossingU,6.02]]],
    ['Cedar House pavement',[[102,-4.66],[118.64,-4.84],[bend,-4.59],[mouth,-5.03]]],
    ['Sherrington pavement',[[101,5.81],[117,5.84],[120,7.15],[bend,7.37],[mouth,6.12]]],
    ['Kerb side of crossing posts',[[101,4.76],[117,4.79]]]
  ];
  for(const [name,points] of routes){
    await checkWalk('Ashton Street · '+name,frame,points);
    await checkWalk('Ashton Street · '+name+' return',frame,[...points].reverse());
  }
}
