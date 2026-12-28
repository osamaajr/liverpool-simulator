import assert from 'node:assert/strict';
import {more,stops} from '../src/map.js';
import {line} from '../src/landmarks/exterior.js';
import {smith,plazaSteps} from '../src/landmarks/paddington-plan.js';
import {squareSeats} from '../src/landmarks/paddington-square.js';

export async function checkPaddington(page,checkWalk,checkLocation,openAtlas){
  for(const name of ['Grove Street','Kaplan Living','Kaplan Living · Entrance','The Spine','International College',
    'Paddington Village','Smithdown Lane','Elm Grove','Novotel','Small Animal Practice','Paddington Village Car Park']){
    const [,x,z]=[...stops,...more].find(([label])=>label===name);
    await openAtlas();
    await page.fill('#search',name==='Kaplan Living'?'Kaplan':name);
    await page.keyboard.press('Enter');
    await checkLocation(x,z,.07);
  }
  const world=line([0,0],[1,0]);
  await checkWalk('Brownlow Hill junction',world,[[270,29.68],[340,27.1],[363.18,28.42],[381.91,35.52],[393.3,44.5]]);
  await checkWalk('Grove Street crossing',world,[[342.45,20.2],[348.22,7.63],[373.49,8.05],[379.53,10.28]]);
  await checkWalk('Paddington Square to Kaplan',world,[[379.53,10.28],[384.22,14.49],[389.59,16.32],
    [396.76,18.13],[402.04,21.52],[408.03,25.62],[420.84,29.03],[430.92,32.93],[430.41,39.88]]);
  await checkWalk('Sheltered entrance',world,[[429.88,38.02],[443.88,44.01],[429.88,38.02]]);
  await checkWalk('Smithdown Lane',smith,[[.4,0],[140,0],[.4,0]]);
  await checkWalk('Pavement by the parallel bays',smith,[[4.82,-6.83],[61.03,-6.83],[4.82,-6.83]]);
  await checkWalk('Elm Grove',world,[[427.23,102.44],[441,99.9],[489.79,98.93],[497.56,103.68]]);
  await checkWalk('Kaplan eastern bypass to the diagnostic centre',world,
    [[467,44],[479,48.7],[491,54],[507,61],[518,65],[528,67],[539,67.8],[540,63]]);
  await checkWalk('East of The Spine',world,[[434,-19],[433,-9],[432,5],[438,15]]);
  await checkWalk('Novotel approach',world,[[379.33,9.17],[378.86,-29.14],[381.76,-50.25],[384.72,-72.52],[397.68,-64.49]]);
  for(const [x,z,a,,n] of plazaSteps){
    const f=line([x,z],[x+Math.cos(a),z-Math.sin(a)]);
    await checkWalk('Plaza steps',f,[[0,2.15],[0,-1.28],[0,2.15]],[...Array(n).fill(15),...Array(n).fill(-15)]);
  }
  const seats=await page.evaluate(points=>points.map(([x,z],i)=>{
    const p=window.toolkit.player;
    const use=()=>{
      dispatchEvent(new KeyboardEvent('keydown',{code:'KeyE'}));
      p.update(1/60);
      dispatchEvent(new KeyboardEvent('keyup',{code:'KeyE'}));
    };
    const a=i===4?-1.05:-.389;
    p.go(x-Math.sin(a)*.98,z-Math.cos(a)*.98);
    const start=p.pos.clone();
    use();const sat=p.state.activity==='bench';
    use();
    return sat&&!p.state.activity&&p.pos.distanceTo(start)<.05;
  }),squareSeats);
  assert.ok(seats.every(Boolean),JSON.stringify(seats));
}
