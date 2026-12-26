import assert from 'node:assert/strict';
import {gill,moor,londonStops} from '../src/landmarks/london-plan.js';
import {line} from '../src/landmarks/exterior.js';
import {pembrokeStops,road,cedar,crossing,practice,stops} from '../src/landmarks/pembroke-plan.js';

export async function checkPembroke(page,openAtlas,checkLocation,checkWalk){
  for(const [name,x,z] of [...pembrokeStops,['322',26.21,-230.91]]){
    await openAtlas();
    await page.fill('#search',name);
    await page.keyboard.press('Enter');
    await checkLocation(x,z,.055);
  }
  const street={xy:road},dental=line([-12.9,-248.7],[5.1,-246.6]);
  const steps=line([-259.3,-254.3],[-270.2,-255.1]),mid=steps.len/2;
  const routes=[
    ['Lower Gill east stair',steps,[[mid-4.36,1.11],[mid,1.11]],[12,...Array(8).fill(16)]],
    ['Lower Gill west stair',steps,[[mid+4.36,1.11],[mid,1.11]],[21,...Array(8).fill(16)]],
    ['Bullring to Pembroke Studios',street,[[-233.5,7.328],[-260,7.328],[-281.2,7.317],[-300,7.317],[-319.1,7.312]]],
    ['Shuttered shops',street,[[-241.2,-8.15],[-285,-8.15],[-305.8,-8.15],[-315,-8.15]]],
    ['Moor Place east crossing',street,[[-305.8,-9.44],[-305.8,7.614]]],
    ['Moor Place west crossing',street,[[-330.4,-9.21],[-330.4,8.07]]],
    ['Lower Gill Street', {xy:gill},[[0,6.33],[0,34.7]]],
    ['Moor Place contraflow', {xy:moor},[[2.69,6.33],[2.69,34.7]]],
    ['London Road shopfronts',street,[[-319.1,7.312],[-329,7.47],[-345.4,7.47],[-358.24,8.91],[-379.3,8.9],[-396.44,8.86]]],
    ['Monument Place to the statue',street,[[-330.4,-7.64],[-330.4,-11.21],[-350,-11.21],[-381,-11.21],[-398.37,-11.21]]],
    ['Market square',street,[[-350,-11.21],[-350,-35.63],[-336,-36.1]]],
    ['Old School entrance',line([-124.4,-236.4],[-164.3,-239.6]),[[11.63,6.781],[11.63,.988]],[17,16,16,16,16,16,16]],
    ['Pembroke Street beneath the link',street,[[-166.65,4.6],[-166.25,35.21]]],
    ['Old School pavement',street,[[-94,7.13],[-124,7.13],[-166,7.13],[-214.3,7.13]]],
    ['Monk and Wolfson pavement',street,[[-93.45,-7.49],[-124,-7.49],[-162,-7.49],[-163.96,-8.86],[-168,-8.86],[-171,-7.49],[-215,-7.49]]],
    ['Wolfson doors',street,[[-193.05,-7.394],[-193.05,-9.788]]],
    ['Wolfson turn into Anson Street',street,[[-214.41,-7.78],[-219,-8],[-221.3,-11],[-225.1,-17],[-228.21,-25]]],
    ['Great Newton corner',street,[[-214.41,7.328],[-227,7.328],[-233.5,7.328]]],
    ['Wolfson crossing',street,[[-207,-8.76],[-207,8.01]]],
    ['LSTM reception colonnade',street,[[-176.05,5.42],[-176.05,10.066],[-185.47,10.066]]],
    ['Daulby staggered crossing',street,[[-91.63,-7.7],[-91.63,-1.01],[-86.07,-1.01],[-86.07,6.71]]],
    ['Daulby entrance',street,[[-74.84,-10.87],[-62.94,-10.87]]],
    ['Brownlow junction',street,[[-69.18,6.83],[-69.18,-.34],[-72,-.41],[-72,-14.15]]],
    ['Dental Hospital west pavement',street,[[-12.31,-7.652],[-62.11,-7.652]]],
    ['Veterinary Science pavement',street,[[-61.72,6.84],[-93.61,6.84]]],
    ['Pembroke House entrance',street,[[-82.63,-7.16],[-82.63,-14.88]]],
    ['Sherrington crossing',street,[[crossing,8.9],[crossing,-10]]],
    ['North footway',street,[[43.96,-8.83],[24,-8.83],[9.76,-8.83],[-2,-8.83]]],
    ['South footway',street,[[39,8.03],[16.5,8.03],[8.72,8.03],[6.2,7.27],[4.16,6.81],[-5.7,6.81]]],
    ['Under the carriage porch',practice,[[18.32,3.19],[30.7,3.19]]],
    ['Colonnade at Clatterbridge',line([82.1,-242.3],[155,-213.9]),[[.81,-.61],[52,-.61]]],
    ['Hospital steps',dental,[[-6.5,4.73],[-6.5,-1.61]],Array(9).fill(21)],
    ['Hospital ramp',dental,[[18.57,-1.67],[-6.25,-1.67]]],
    ['Dentistry ramp',dental,[[58.64,-1.61],[41.8,-1.61]]],
    ['Cedar House steps',cedar,[[cedar.len/2,7.12],[cedar.len/2,3.636]],Array(7).fill(17)],
    ['School of Dentistry steps',dental,[[40.95,13.11],[40.95,-1.23]],Array(4).fill(19)]
  ];
  for(const [name,frame,points,steps=[]] of routes){
    await checkWalk(name,frame,points,steps);
    await checkWalk(name+' return',frame,[...points].reverse(),[...steps].reverse().map(h=>-h));
  }
  const activity=await page.evaluate(points=>{
    const p=window.toolkit.player;
    return points.map(([x,z])=>{
      p.go(x,z);p.update(1/60);
      return p.prompt;
    });
  },[...stops.map(({u,side,back})=>road(u,side*(back-.87))),road(1.52,7.27)]);
  assert.match(activity[0],/sit/i);assert.match(activity[1],/sit/i);
  assert.equal(activity[2],'Ride scooter');
  const benches=await page.evaluate(points=>points.map(([x,z])=>{
    const p=window.toolkit.player;
    function interact(){
      dispatchEvent(new KeyboardEvent('keydown',{code:'KeyE'}));
      dispatchEvent(new KeyboardEvent('keyup',{code:'KeyE'}));
      p.update(1/60);
    }
    p.go(x,z);p.update(1/60);
    const start=p.pos.clone(),prompt=p.prompt;
    interact();
    const seated=p.state.activity;
    interact();
    return [prompt,seated,p.state.activity,p.pos.distanceTo(start)<.01,p.state.ground];
  }),londonStops.map(({u,side,back})=>road(u,side*(back-.87))));
  benches.forEach((result,i)=>assert.deepEqual(result,['Sit down','bench',null,true,true],
    'London Road stop '+londonStops[i].stand));
}
