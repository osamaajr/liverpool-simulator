import assert from 'node:assert/strict';
import {more,stops} from '../src/map.js';
import {beach,drive,pathZ,rail,catchLine,court as pitch} from '../src/landmarks/beach-plan.js';

export async function checkBeach(page,checkWalk,checkLocation,openAtlas){
  const arrivals=['Beach Volleyball Court','Volleyball · Oxford Street',
    'Oliver Lodge Garden','Materials Innovation Factory · Gates'];
  for(const name of arrivals){
    const [,x,z]=[...stops,...more].find(([label])=>label===name);
    await openAtlas();
    await page.fill('#search',name);
    await page.keyboard.press('Enter');
    await checkLocation(x,z,.07);
    if(name==='Beach Volleyball Court'){
      const match=await page.evaluate(()=>{
        const p=window.toolkit.player,spot=p.pos.clone();
        function tap(code){
          for(const type of ['keydown','keyup'])dispatchEvent(new KeyboardEvent(type,{code}));
          p.update(1/60);
        }
        const call=()=>document.querySelector('#vb-call strong').textContent;
        const active=()=>!!p.rig.parent.getObjectByName('Beach volleyball match');
        tap('KeyE');
        const entry=[p.state.activity,call(),active()];
        tap('KeyT');
        const format=document.querySelector('#vb-rule').textContent;
        tap('Space');
        tap('KeyH');
        for(let i=0;i<90;i++)p.update(1/60);
        const paused=[call(),!document.querySelector('#vb-guide').hidden];
        tap('Enter');
        for(let i=0;i<48;i++)p.update(1/60);
        const live=call();
        tap('KeyE');
        const exit=[p.state.activity,active(),document.querySelector('#volleyball').hidden,p.pos.distanceTo(spot)];
        return {entry,format,paused,live,exit};
      });
      assert.deepEqual(match.entry,['volleyball','Your serve',true]);
      assert.equal(match.format,'To 21');
      assert.deepEqual(match.paused,['Serving',true]);
      assert.equal(match.live,'CPU receiving');
      assert.deepEqual(match.exit.slice(0,3),[null,false,true]);
      assert.ok(match.exit[3]<.07);
    }
  }
  const court=[[drive,3],[drive,pathZ],[2.68,pathZ],[2.68,-24.72],[10,-24.72],
    [10,-18],[5.53,-18],[5.53,-10],[10.09,-7.14],[17.76,-10],[17.76,-19]];
  for(const [name,points] of [
    ['Oxford Street railings',[[.74,2.22],[43.5,2.22]]],
    ['Drive to sand and around both ends of the net',court],
    ['Oliver Lodge side of the net',[[1.46,-24.68],[1.46,-8.01],[4.02,-8.01],[4.02,-24.68]]],
    ['Grass inside the east rail',[[19.41,-24.15],[19.41,-6.84],[17.62,-6.84]]],
    ['Oliver Lodge growing beds',[[8.43,pathZ],[8.43,-58.04]]],
    ['Pavement past the barrier',[[38,2.5],[38,-51],[31,-51],[31,-64.21]]]
  ]){
    await checkWalk(name,beach,points);
    await checkWalk(name+' return',beach,points.slice().reverse());
  }
  // A walk straight into each obstacle should end just short of its face.
  const probes=[
    ['street railings',12,3,0,3-rail.front],['net',11,-11,0,-11-pitch.z],
    ['timber',10,-25,0,-25-rail.end],['catch net',9,-4.5,2,4.5+catchLine.front],
    ['west return',4.91,-4,1,4.91-catchLine.poles[0]],
    ['east return',16.31,-4,3,catchLine.poles.at(-1)-16.31],
    ['tree side',16.31,-9,3,rail.east-16.31],
    ['yellow upright',pitch.x+pitch.post,-12,0,3],
    ['garden bed',8.4,-43.74,1,1.5],['barrier',drive,-30,0,2.86]
  ];
  const distances=await page.evaluate(starts=>starts.map(([x,z,yaw])=>{
    const p=window.toolkit.player;
    p.go(x,z);p.look(yaw,-.14);
    dispatchEvent(new KeyboardEvent('keydown',{code:'KeyW'}));
    for(let i=0;i<107;i++)p.update(1/60);
    dispatchEvent(new KeyboardEvent('keyup',{code:'KeyW'}));
    return Math.hypot(x-p.pos.x,z-p.pos.z);
  }),probes.map(([,x,z,q])=>[...beach.xy(x,z),beach.angle+q*Math.PI/2]));
  probes.forEach(([name,,,,end],i)=>{
    assert.ok(distances[i]<end&&distances[i]>end-.58,name+' '+distances[i]);
  });
}
