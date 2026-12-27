import assert from 'node:assert/strict';
import {rear} from '../src/landmarks/dif-plan.js';
import {along} from '../src/landmarks/dover-plan.js';
import {bayPoint} from '../src/landmarks/waterhouse-plan.js';
import {more,stops} from '../src/map.js';

export async function checkEngineering(page,openAtlas,checkLocation,checkWalk){
  for(const name of ['Dover Street · west','Digital Innovation Facility','DIF · rear terrace','Brodie · service court','Engineering Lane','Engineering · workshop yard']){
    const [,x,z]=[...stops,...more].find(([key])=>key===name);
    await openAtlas();
    await page.fill('#search',name);
    await page.keyboard.press('Enter');
    await checkLocation(x,z,.07);
  }
  const world={xy:(x,z)=>[x,z]},climb=[16,16,16,16,16];
  const paths=[
    ['Dover Street end to end',[along(-111),along(-80),along(-40),along(33),[47.7,-81.8],[55.4,-84.2]]],
    ['Dover footway',[-103,-82,-76,-58,-42].map(x=>bayPoint(x,8.83))],
    ['Front door',[bayPoint(-80.31,0),bayPoint(-80.31,8.46)]],
    ['Waterhouse pavement',[along(-91,-4.09),along(-69,-4.09),along(-44,-4.09)]],
    ['East path from the Whelan garden',[[-40.19,-66.69],[-55,-67.44],[-62,-67.78],[-65,-65.58],[-70.34,-63.94],rear.xy(10.78,5.11),rear.xy(10.78,9.87),rear.xy(-.21,9.87)]],
    ['Brodie to the terrace',[[-74.06,-43.5],[-74.94,-52.15],[-75,-58],rear.xy(6.21,9.67),rear.xy(-.31,9.67)]],
    ...[-.89,.39].map(u=>['Rear steps '+u,[[u,9.43],[u,2.17]].map(p=>rear.xy(...p)),climb]),
    ['Side steps',[[-10,1.43],[-3,1.43],[-2.11,2.25],[-.24,2.25]].map(p=>rear.xy(...p)),climb],
    ['Return ramp',[[2.16,9.45],[2.16,6.76],[7.49,6.76],[7.49,5.11],[2.13,5.11],[2.13,2.49],[0,2.49]].map(p=>rear.xy(...p))],
    ['West passage',[[-110.17,-69.69],[-105.42,-69.35],[-96.53,-68.62],rear.xy(-9.25,1.56)]],
    ['Brodie delivery court',[[-74.17,-43.6],[-76.74,-46.11],[-78.32,-44.77]]],
    ['Whelan turn',[[-71.46,-17.12],[-73.05,-21.41],[-75.36,-23.57],[-74.91,-28.01],[-74.99,-33.1],[-74.4,-38.29],[-74.31,-43.66]]],
    ['Workshop approach',[[-117.93,-7.91],[-118.84,17.84],[-104.77,17.65],[-88.31,20.46],[-64.77,20.07]]],
    ['Rear yard to Walker',[[-104.77,17.65],[-90.94,22.35],[-68.47,30.08],[-49.85,32.3]]],
    ['Workshop shutters',[[-63,32.96],[-78.6,36.94],[-82.16,39.94]]],
    ['Active Learning Lab return',[[-155.46,27.54],[-120.65,23.74],[-114.02,27.69],[-88.14,25.78]]],
    ['Engineering Lane',[[-115.91,-8.66],[-100.83,-8.78],[-80.07,-8.33],[-73.49,-10.86],[-66.24,-12.55],[-40.17,-12.94]]]
  ];
  for(const [name,path,steps=[]] of paths){
    await checkWalk(name,world,path,steps);
    await checkWalk(name+' return',world,path.slice().reverse(),steps.slice().reverse().map(n=>-n));
  }
  const seats=await page.evaluate(()=>{
    const p=window.toolkit.player;
    function use(){
      for(const type of ['keydown','keyup'])dispatchEvent(new KeyboardEvent(type,{code:'KeyE'}));
      p.update(1/60);
    }
    return [[-74.14,17.45],[-68.61,17.24],[-59.71,26.59],[-55.65,26.22],[-51.56,25.79]].map(([x,z])=>{
      p.go(x,z);
      const start=p.pos.clone();
      use();
      const sat=p.state.activity==='bench';
      use();
      return sat&&!p.state.activity&&p.pos.distanceTo(start)<.01;
    });
  });
  assert.ok(seats.every(Boolean),'Workshop benches and picnic tables '+JSON.stringify(seats));
}
