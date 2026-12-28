import {street,mouth,crossingU} from '../src/landmarks/ashton-street-plan.js';
import {ashtonRoad} from '../src/landmarks/ashton-plan.js';
import {more} from '../src/map.js';

export async function checkAshtonStreet(page,openAtlas,checkLocation,checkWalk){
  for(const name of ['Ashton Street · parking','Ashton Street · gates','Victorian Boiler House',
    'Boiler House · service yard','Boiler House · rear court']){
    const [,x,z]=more.find(([key])=>key===name);
    await openAtlas();
    await page.fill('#search',name);
    await page.keyboard.press('Enter');
    await checkLocation(x,z,.05);
  }
  const frame={xy:street},bend=ashtonRoad.len;
  const routes=[
    // Walk via the crossing and pavement beside the two lowered arms.
    ['Dover to Pembroke Place',[[1,-1.56],[crossingU,-1.56],[crossingU,-4.66],
      [115,-4.66],[116,-1.56],[bend,-1.56],[mouth,-1.56]]],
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
  const world={xy:(x,z)=>[x,z]};
  const yards=[
    ['Dover turn',[[11.5,-83.3],[14.5,-123.4],[22.15,-129.73],[48,-131.48]]],
    ['Cedar court',[[33.55,-182],[21.1,-182.9],[18.68,-150.57]]],
    ['Link walk',[[10.1,-142.6],[25,-141.4]]],
    ['Ward approach',[[16,-126],[11,-138]]],
    ['Plant pavement',[[45.9,-129],[44,-155]]]
  ];
  for(const [name,points] of yards){
    await checkWalk(name,world,points);
    await checkWalk(name+' return',world,[...points].reverse());
  }
}
