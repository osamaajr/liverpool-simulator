import assert from 'node:assert/strict';
import {campusEdge,edgeDistance} from '../src/campus-edge.js';
import {more,stops} from '../src/map.js';
import {line} from '../src/landmarks/exterior.js';
import {smith,plazaSteps,collegeFlight} from '../src/landmarks/paddington-plan.js';
import {squareSeats} from '../src/landmarks/paddington-square.js';

export async function checkPaddington(page,checkWalk,checkLocation,openAtlas){
  for(const name of ['Grove Street','Kaplan Living','Kaplan Living · Entrance','The Spine','International College',
    'Paddington Village','Smithdown Lane','Elm Grove','Novotel','University Veterinary Practice','Veterinary Practice · Forecourt','Small Animal Practice',
    'Novotel · Entrance','The Spine · Entrance','Grove Street · Brownlow Hill stop',
    'Grove Street · Smithdown Lane stop','Veterinary Practice · Car Park']){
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
  await checkWalk('Between the vent and the raised gardens',world,[[397,13],[402,12],[408,14],
    [424,14],[432,16],[431,23],[433.14,28.57]]);
  await checkWalk('Sheltered entrance',world,[[429.88,38.02],[443.88,44.01],[429.88,38.02]]);
  await checkWalk('Smithdown Lane',smith,[[.4,0],[140,0],[.4,0]]);
  await checkWalk('Pavement by the parallel bays',smith,[[4.82,-6.83],[61.03,-6.83],[4.82,-6.83]]);
  await checkWalk('Practice-side pavement to Gate 3',smith,[[5.67,6.85],[59.92,6.85],[63.2,4.73],
    [97.16,4.73],[113.44,4.73],[143,4.73]]);
  await checkWalk('Grove Street to the practice lobby',world,[[365.41,143.3],[370.13,143.13],[374.4,139.02],
    [376.7,131.43],[376.34,129.16],[377.38,126.19]]);
  await checkWalk('Practice transfer strip and dropped kerb',world,[[382.64,129.02],[381,134.05],
    [378.09,131.87],[376.28,130.88]]);
  await checkWalk('Through the open practice gates',world,[[442.4,138.5],[432.3,143.13],
    [422.28,145.11],[397.39,139.34],[390.6,138.2],[381.33,135.26]]);
  await checkWalk('Dropped kerbs near Elm Grove',smith,[[81.23,-5.31],[81.23,7.35],[81.23,-5.31]]);
  await checkWalk('Grove Street northbound',world,[[352.6,159.5],[353,132],[354.4,110],[354.42,80],[355.03,47.25]]);
  await checkWalk('Grove Street southbound',world,[[363.42,48.6],[363.43,91.86],[361.06,123.48],[360.1,150.02]]);
  await checkWalk('Elm Grove',world,[[427.23,102.44],[441,99.9],[489.79,98.93],[497.56,103.68]]);
  // The 16.4 cm risers plus the surveyed incline round to 17 cm in world space.
  const eastLanding=[[473.45,91.3],[473.55,80.43],[475.78,70.38],[477.87,65.7]];
  await checkWalk('International College service steps and landing',world,eastLanding,Array(9).fill(17),true);
  await checkWalk('International College return to Elm Grove',world,eastLanding.slice().reverse(),Array(9).fill(-17),true);
  await checkWalk('Kaplan east path and return beside the planters',world,
    [[467,44],[479,48.7],[491,54],[491.8,59],[491,54],[479,48.7],[467,44]]);
  await checkWalk('East of The Spine',world,[[434,-19],[433,-9],[432,5],[438,15]]);
  await checkWalk('Grove Street to the service barrier and back',world,
    [[372,-38.65],[389.48,-35.94],[393.2,-35.37],[372,-39.55]]);
  await checkWalk('Novotel approach',world,[[379.33,9.17],[378.86,-29.14],[381.76,-50.25],[384.72,-72.52],[397.68,-64.49]]);
  for(const flight of plazaSteps){
    const [x,z,a,w,n,apron]=flight;
    const f=line([x,z],[x+Math.cos(a),z-Math.sin(a)]);
    // Both have 15.3 cm risers. Only the College slope takes the full
    // vertical movement across a step above 15.5 cm at walking speed.
    const rise=flight===collegeFlight?16:15;
    for(const u of [0,-w/3,w/3]){
      await checkWalk('Plaza steps and return at '+x+' offset '+u,f,[[u,2.15],[u,-apron-.65],[u,2.15]],
        [...Array(n).fill(rise),...Array(n).fill(-rise)]);
    }
  }
  const approaches=squareSeats.map(([x,z],i)=>{
    const a=i===4?-1.05:-.389;
    return [x-Math.sin(a)*.98,z-Math.cos(a)*.98];
  });
  // Walk up to the long bench, stone nose, hedge, stool and pebble seat.
  approaches.push([418.3,16.92],[436.34,22.98],[393.74,6.75],[411.77,10.52],[445.6,40.15]);
  const seats=await page.evaluate(points=>points.map(([x,z])=>{
    const p=window.toolkit.player;
    const use=()=>{
      dispatchEvent(new KeyboardEvent('keydown',{code:'KeyE'}));
      p.update(1/60);
      dispatchEvent(new KeyboardEvent('keyup',{code:'KeyE'}));
    };
    p.go(x,z);
    const start=p.pos.clone();
    use();const sat=p.state.activity==='bench';
    use();
    return sat&&!p.state.activity&&p.pos.distanceTo(start)<.05;
  }),approaches);
  assert.ok(seats.every(Boolean),JSON.stringify(seats));

  // The clinic can be viewed in flight, but landing resumes only on campus.
  const blocked=await page.evaluate(points=>points.map(([x,z])=>{
    const p=window.toolkit.player;
    p.fly(true);
    p.pos.set(x,42.1,z);
    p.fly(false);
    return p.state.flying;
  }),[[502.6,66.8],[539,67.8],[562,41],[577,93],[491,54],[477.87,65.7],[489.79,98.93]]);
  assert.deepEqual(blocked,[true,true,true,true,false,false,false]);

  // Approach the limit beside Kaplan, both garage faces and the end of Smithdown Lane.
  for(const start of [[491,54,-1.99],[...smith.xy(103,0),smith.angle],[460,100,Math.PI],
    [...smith.xy(143,0),smith.angle-Math.PI/2]]){
    const contact=await page.evaluate(([x,z,yaw])=>{
      const {player:p,step}=window.toolkit;
      p.go(x,z);p.look(yaw,-.1);
      dispatchEvent(new KeyboardEvent('keydown',{code:'KeyW'}));
      let hit=false;
      for(let i=0;i<150;i++){p.update(1/60);hit ||= p.state.atEdge;}
      dispatchEvent(new KeyboardEvent('keyup',{code:'KeyW'}));
      step(1);
      return {x:p.pos.x,z:p.pos.z,hit,visible:p.rig.parent.getObjectByName('Campus boundary').visible,
        message:document.querySelector('aside').innerText.includes('Campus boundary')};
    },start);
    assert.ok(contact.hit&&contact.visible&&!contact.message,JSON.stringify(contact));
    assert.ok(edgeDistance(campusEdge,contact.x,contact.z)<.25);
  }
}
