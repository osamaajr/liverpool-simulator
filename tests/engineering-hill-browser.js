import {hillFront} from '../src/landmarks/brownlow-plan.js';
import {more,stops} from '../src/map.js';

export async function checkEngineeringHill(page,openAtlas,checkLocation,checkWalk){
  for(const name of ['Great Newton Street','Engineering · west court','Active Learning Lab',
    'Mechanical Engineering','Engineering Posters','Brownlow Hill Bus Stop','Walker Building','Victoria Arch · street']){
    const [,x,z]=[...stops,...more].find(([key])=>key===name);
    await openAtlas();
    await page.fill('#search',name);
    await page.keyboard.press('Enter');
    await checkLocation(x,z,1.05);
  }
  const routes=[
    // Stay inside the guard rail until the end of the return.
    ['Brownlow west pavement',[[-56,5.73],[-41,5.26],[-37.04,5.11],[-37.04,-4.26]]],
    ['west return',[[-38.8,-13],[-37.9,1],[-36.9,5.71]]],
    ['Great Newton road',[[-33.77,-42],[-32.05,-9],[-31.31,6],[-30.96,10.91]]],
    ['curve to directory',[[-28.4,-30],[-27.66,-7],[-28.01,-2],[-25.35,2.1],[-21,3.44],[-8,3.16]]],
    ['west pavement',[[-31.28,4.37],[-18.48,3.6],[10,2.6],[56,2.6],[77,2.6]]],
    ['through gate beside the island',[[-32.51,-39.28],[-30.51,-36.69],[-24.11,-36.69],
      [-21,-39.28],[2,-38.32],[28,-37.66]]],
    ['access to shutter',[[-5.81,-37.95],[-5.81,-30],[-5.66,-9.43],[1.92,-9.43]]],
    ['inside west wall',[[-5.97,-37.3],[-5.97,-28.96],[-13.91,-28.96],[-17.44,-26.48],[-17.44,-6.61],[-8.46,-6.61]]],
    ['glass link',[[78,2.1],[86,2.1],[99,1.72],[111,1.72],[134.71,1.83],[139.54,1.83],[139.54,-17]]],
    ['crypt kerb',[[31.91,10.24],[61,10.14],[88,9.52],[110,9.11],[136.58,9.11]]]
  ];
  for(const [name,path] of routes){
    await checkWalk('Engineering · '+name,hillFront,path);
    await checkWalk('Engineering · '+name+' return',hillFront,path.slice().reverse());
  }
}
