import assert from 'node:assert/strict';
import {campusEdge,edgeDistance} from '../src/campus-edge.js';
import {line} from '../src/landmarks/exterior.js';
import {road,end,crossing} from '../src/landmarks/pembroke-plan.js';
import {derby,derbyStops,busBays,signal,crown,split} from '../src/landmarks/west-derby-plan.js';
import {stops as royal} from '../src/landmarks/royal-plan.js';
import {stops as clinical,cycleScooters} from '../src/landmarks/clinical-plan.js';
import {stops as lowHill} from '../src/landmarks/lowhill-plan.js';

export async function checkDerby(page,checkWalk,checkLocation,openAtlas){
  for(const [name,x,z] of [...derbyStops,...royal,...clinical,...lowHill]){
    await openAtlas();
    await page.fill('#search',name);
    await page.keyboard.press('Enter');
    // At these two stops the third-person camera has to clear the façade
    // or the drop-off bays. The map moves the arrival along the pavement.
    const offset=name==='West Derby Street · crossing'||name==='Royal Liverpool · main entrance';
    await checkLocation(x,z,offset?2.01:.09);
  }
  const world=line([0,0],[1,0]);
  const route=[
    road(-56.3,.24),road(7.7,.24),road(46.65,.24),road(crossing,.24),road(end,.24),
    derby(crown,.24),derby(signal,.24),derby(135,.24),derby(split,.24),
    [326.32,-131.84],[345.3,-127.04],[370,-120],[365,-93],[357.55,6.91],
    [378,8],[379,12.6],[384.22,14.49],[389.59,16.32],[396.76,18.13],[402.04,21.52],
    [408.03,25.62],[420.84,29.03],[430.92,32.93],[430.41,39.88]
  ];
  // Keep behind the lamp posts, then pass in front of the shelter seats.
  const side=(v,atShelter=v)=>[0,crown,signal,93.82,135.31,139.77,163,177]
    .map(u=>derby(u,u<=135.31?v:atShelter));
  for(const [name,pts] of [
    ['Dentistry to Kaplan Living',route],
    ['Grove Street climb',[[358,6],[362.5,-51],[366.7,-92],[366,-118],[355.6,-130]]],
    ['Royal footway on Low Hill',[[359.1,-152.5],[361.12,-158],[363.05,-178.2],[366.34,-212],[368.88,-246],[371.6,-281],[373.6,-318]]],
    ['Novotel north pavement',[[391,-91],[395.2,-93.7],[400,-95.4],[405,-95.4],[411,-94.8],[419,-91.3],[444,-87.1]]],
    ['Diagonal walk at the NMR centre',[[315.1,21.41],[337.04,1],[351.29,-12.4]]],
    ['Grove Street west footway',[[357.45,-95.88],[354.04,-53.47],[349.51,6.12]]],
    ['Brownlow Hill eastbound',[[265.41,29.85],[307,28.07],[340.13,26.84],[365.21,27.22]]],
    ['Royal crossing',[derby(signal,-8.17),derby(signal,7.86)]],
    ['Royal north pavement',side(-6.83)],
    ['University pavement',[derby(0,7.2),[120.65,-201.2],[121.29,-198.47],[123.57,-198.24],[130.79,-196.75],
      [132.31,-196.19],[138.455,-193.225],[146.21,-189.89],derby(36.5,7.2),...side(7.2,6.86).slice(2)]],
    ['Past the cycle stands and gate',[[113.76,-200.11],[114.01,-196.04],[113.86,-191.64],[113.12,-190.11],
      [112.31,-186],[112.53,-176.72],[112.64,-164.5],[112.4,-153.52]]],
    ['Elizabeth Street to the lecture theatres',[[101.02,-208.9],[102.93,-200.25],
      [103.49,-194.5],[104.01,-185.88],[103.06,-178.76]]],
    ['Grove Street north crossing',[[298.28,-134.44],[323.7,-121.86],[342.86,-114.22],[349.44,-110.42],
      [356.32,-100.36],[371.29,-99.77],[371.21,-96.4],[384.67,-95.1],[391,-90.3]]]
  ]){
    await checkWalk(name,world,pts);
    await checkWalk(name+' return',world,pts.slice().reverse());
  }
  const ride=await page.evaluate(([x,z])=>{
    const p=window.toolkit.player;
    p.go(x+1.1,z);p.look(-Math.PI/2,0);
    function toggle(){
      for(const type of ['keydown','keyup'])dispatchEvent(new KeyboardEvent(type,{code:'KeyE'}));
      p.update(1/60);
      return p.state.activity;
    }
    const mounted=toggle()==='scooter';
    return mounted&&!toggle()&&toggle()==='scooter'&&!toggle();
  },cycleScooters[2]);
  assert.ok(ride,'Hire, park and collect a scooter at Elizabeth Street');
  const seats=await page.evaluate(spots=>spots.map(([x,z])=>{
    const p=window.toolkit.player;
    p.go(x,z);p.update(1/60);
    function toggle(){
      for(const type of ['keydown','keyup'])dispatchEvent(new KeyboardEvent(type,{code:'KeyE'}));
      p.update(1/60);return p.state.activity;
    }
    return toggle()==='bench'&&!toggle();
  }),busBays.map(({u,side})=>derby(u,side*7.18)));
  assert.deepEqual(seats,[true,true]);
  const checks=await page.evaluate(()=>{
    const p=window.toolkit.player;
    return [[174,-268],[198,-255],[373.6,-309]].map(([x,z])=>{
      p.go(x,z);p.look(0,-.09);
      dispatchEvent(new KeyboardEvent('keydown',{code:'KeyW'}));
      let hit=false;
      for(let i=0;i<360;i++){p.update(1/60);if(p.state.atEdge)hit=true}
      dispatchEvent(new KeyboardEvent('keyup',{code:'KeyW'}));
      return [hit,p.pos.x,p.pos.z];
    });
  });
  for(const [hit,x,z] of checks)assert.ok(hit,'Boundary missed near '+x+', '+z);
  // Walk out from the hospital, the junction and the hotel. The grid
  // must appear before the player can enter either grey road.
  const contacts=await page.evaluate(()=>{
    const {player:p,step}=window.toolkit;
    return [[371.6,-281,-Math.PI/2],[366,-122,0],[373,-111,-Math.PI/2],
      [403,-90,0],[440,-83,0]].map(([x,z,yaw])=>{
      p.go(x,z);p.look(yaw,-.1);step(1);
      const visible=p.rig.parent.getObjectByName('Campus boundary').visible;
      dispatchEvent(new KeyboardEvent('keydown',{code:'KeyW'}));
      for(let i=0;i<300;i++)p.update(1/60);
      dispatchEvent(new KeyboardEvent('keyup',{code:'KeyW'}));
      return {visible,hit:p.state.atEdge,x:p.pos.x,z:p.pos.z};
    });
  });
  for(const {visible,hit,x,z} of contacts)
    assert.ok(visible&&hit&&edgeDistance(campusEdge,x,z)<.1,'Street boundary near '+[x,z]);
  const blocked=await page.evaluate(points=>points.map(([x,z])=>{
    const p=window.toolkit.player;
    p.fly(true);p.pos.set(x,51,z);p.fly(false);
    return p.state.flying;
  }),[[381,-230],[380,-180],[376,-145],[393,-130],[412,-112],[534,-106],[597,-91],
      [364.1,-111.1],[384.4,-77.5],[412,17.2]]);
  assert.deepEqual(blocked,[true,true,true,true,true,true,true,false,false,false]);
}
