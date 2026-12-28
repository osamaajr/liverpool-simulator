import assert from 'node:assert/strict';
import {more} from '../src/map.js';
import {line} from '../src/landmarks/exterior.js';
import {front as labs} from '../src/landmarks/donnan-plan.js';
import {campusEdge,edgeDistance} from '../src/campus-edge.js';

export async function checkGroveStreet(page,checkWalk,checkLocation,openAtlas){
  for(const name of ['Behind Sydney Jones','Grove Street Car Park','Melville Grove · Gate','ADHD Foundation Garden',
    'Robert Robinson · Grove Street','Grove Street · Laboratories']){
    const [,x,z]=more.find(([label])=>label===name);
    await openAtlas();
    await page.fill('#search',name);
    await page.keyboard.press('Enter');
    await checkLocation(x,z,.07);
  }
  const world=line([0,0],[1,0]);
  await checkWalk('Grove Street across the nursery drive',world,[
    [360.7,193.9],[359.8,206.5],[358.7,217.29],labs.xy(97,14.56)]);
  await checkWalk('Grove Street east pavement past the clearing',labs,[[97,14.56],[-21,14.56]]);
  await checkWalk('Grove Street through lane towards the practice',labs,[[-21,7],[92,7]]);
  async function checkEdge([x,z],yaw,drop){
    const bank=await page.evaluate(([x,z,yaw,drop])=>{
      const {player:p,step}=window.toolkit;
      p.go(x,z);p.look(yaw,0);
      dispatchEvent(new KeyboardEvent('keydown',{code:'KeyW'}));
      for(let i=0;i<80;i++)p.update(1/60);
      dispatchEvent(new KeyboardEvent('keyup',{code:'KeyW'}));
      const blocked=p.state.atEdge;
      step(1);
      const position=[p.pos.x,p.pos.z],visible=p.rig.parent.getObjectByName('Campus boundary').visible;
      p.fly(true);p.pos.set(drop[0],26,drop[1]);p.fly(false);
      const outside=p.state.flying;
      p.go(x,z);
      return {position,blocked,visible,outside};
    },[x,z,yaw,drop]);
    assert.ok(bank.blocked&&bank.visible&&bank.outside,JSON.stringify(bank));
    assert.ok(edgeDistance(campusEdge,...bank.position)<.15);
  }
  await checkEdge([360.3,199.85],-Math.PI/2,[367.9,200.3]);
  await checkEdge(labs.xy(103,14.56),labs.angle-Math.PI,[376,204.3]);
  await checkEdge(labs.xy(85.64,14.56),labs.angle-Math.PI,[374,234]);
  await checkEdge(labs.xy(0,14.56),labs.angle-Math.PI,[372.1,354.9]);
  const path=[[308.91,459.93],[308.27,464.55],[307.31,469.84],[303.38,470.46],[303.02,474.65],
    [301.32,493.6],[285.13,505.98],[283.5,523.76]];
  await checkWalk('Zebra to the Management School',world,path);
  await checkWalk('Grove Wing return to the zebra',world,path.slice().reverse());
  await checkWalk('Melville Grove covered way',world,[[337.21,470.18],[343.27,470.91],[356.39,471.69]]);
  await checkWalk('Grove Street pavement to the south walk',world,[[324.3,459.18],[323.91,471.78],[319.19,526.49],[303.23,525.28],[283.5,523.76]]);
  await checkWalk('Path into the umbrella garden',world,[[258.5,445.68],[257.8,442.01],[257.67,438.34],[255.08,436.78]]);
  const results=await page.evaluate(()=>{
    const p=window.toolkit.player;
    const key=(code,type='keydown')=>dispatchEvent(new KeyboardEvent(type,{code}));
    const blocked=[[313.36,466.35,Math.PI-.08],[310.44,466.28,Math.PI-.08],[307.4,462.41,Math.PI/2-.16]].map(([x,z,a])=>{
      p.go(x,z);p.look(a,0);key('KeyW');
      for(let j=0;j<190;j++)p.update(1/60);
      key('KeyW','keyup');return Math.hypot(p.pos.x-x,p.pos.z-z);
    });
    const seats=[[250.33,434.71],[256.05,435.15],[252.53,438.47]].map(([x,z])=>{
      p.go(x,z);
      const toggle=()=>{key('KeyE');key('KeyE','keyup');p.update(1/60);return p.state.activity};
      return toggle()==='bench'&&!toggle();
    });
    return {blocked,seats};
  });
  assert.ok(results.blocked.every(d=>d>.7&&d<8.2),JSON.stringify(results));
  assert.ok(results.seats.every(Boolean),JSON.stringify(results));
}
