import {at} from '../src/landmarks/brownlow-street-plan.js';
import {more,stops} from '../src/map.js';

export async function checkBrownlow(page,openAtlas,checkLocation,checkWalk){
  const world={xy:(x,z)=>[x,z]};
  for(const name of ['Brownlow Street','Foresight Centre','Waterhouse · Circular Ward','Waterhouse · Block D','Jane Herdman Building',
    'National Oceanography Centre','Brownlow Street · Dover junction','Derby Building']){
    const [,x,z]=[...stops,...more].find(([key])=>key===name);
    await openAtlas();
    await page.fill('#search',name);
    await page.keyboard.press('Enter');
    await checkLocation(x,z,1.05);
  }
  const routes=[
    ['West pavement and zebra',[at(-238,-4.46),at(-221,-4.46),at(-216.5,-4.46),at(-216.5,3.68)]],
    ['East pavement',[at(-238,3.135),at(-232,3.135),at(-221,3.135),at(-216.5,3.135)]],
    ['Visitor aisle to Brodie',[at(-216),at(-184),at(-155),at(-96),at(-69),at(-27),at(-14)]],
    ['Block C drive',[at(-94),[-104,-93],[-96,-92],[-96.67,-114.52],[-95.52,-133.75]]],
    ['Behind LSTM',[at(-182),[-115,-181],[-137,-182.65],[-152,-183.7]]],
    ['Brodie turn',[at(-36),at(-14),[-117.65,-8.14],[-95.14,-8.22]]],
    ['Ward garden',[[-65.21,-192.18],[-66.56,-174.08],[-68.26,-155.2]]],
    ['Foresight ramp',[[-97.55,-206.94],[-96.31,-223.09],[-96.17,-224.89]]],
    ['Waterhouse step-free approach',[[-91.07,-116.12],[-88.21,-146.2],[-91.34,-149.5]]],
    ['Laboratory delivery court',[[-146,-96.2],[-151.03,-99],[-150.45,-122.22]]],
    ['South lane',[[-117.88,-7.21],[-119.58,23.46],[-175.38,29.51]]],
    ['Derby service apron',[[-118.34,-8.83],[-128.55,-13.12],[-143.4,-18.6],[-157.9,-21.7]]],
    ['West of Dover',[[-110.9,-93.4],[-129,-94.8],[-154,-97.26]]],
    // Relative to the terrain. The first change also includes the paving.
    ['Jane Herdman steps',[[-111.29,-163],[-116.38,-163.18]],[18,14,14,14,14,14],[-14,-14,-14,-14,-14,-17]],
    ['Foresight steps',[[-95.74,-230.05],[-96.118,-225.35]],[19,...Array(8).fill(16)]],
    ['Waterhouse steps',[[-99.66,-144.17],[-94.469,-147.185],[-91.36,-149.56]],[19,...Array(7).fill(16)]]
  ];
  for(const [name,path,up=[],down=up.slice().reverse().map(h=>-h)] of routes){
    await checkWalk('Brownlow Street · '+name,world,path,up);
    await checkWalk('Brownlow Street · '+name+' return',world,path.slice().reverse(),down);
  }
}
