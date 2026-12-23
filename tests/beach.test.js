import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {inside,toPts} from '../src/geom.js';
import {streetName} from '../src/streets.js';
import {beach,fromBeach,beachLevel,inBeach,beachTrees,sandHeight,court,sand,
  drive,gate,beds,worksCars,beachMap,catchLine,rail,cornerPost} from '../src/landmarks/beach-plan.js';

test('Oxford Street court and drive align with the surveyed corner and gate',()=>{
  for(const [x,z,X,Z] of [[0,0,240.76,359.43],[drive,gate,272.68,360.06]]){
    const p=beach.xy(x,z),q=fromBeach(...p);
    assert.ok(Math.hypot(p[0]-X,p[1]-Z)<.35);
    assert.ok(Math.hypot(q[0]-x,q[1]-z)<1e-8);
  }
  for(const [x,z,name] of [[12,2.6,'Oxford Street'],[11,-7,'Beach Volleyball Court'],
    [8.43,-42.46,'Oliver Lodge Garden'],[drive,-6,'Materials Innovation Factory']])
    assert.equal(streetName(...beach.xy(x,z)),name);
  assert.equal(beachLevel(275,453.9),0);
  assert.equal(inBeach(...beach.xy(12,6)),false);
});

test('The 8 by 16 m playing area has a 3 m run-off on the sand and level edges',()=>{
  const {width,length,x,z,side,end,post}=court;
  assert.equal(side*2,8);
  assert.equal(end*2,16);
  assert.equal(width/2-side,3);
  assert.equal(length/2-end,3);
  assert.ok(post>side&&post<width/2-1);
  const footprint=sand.map(p=>beach.xy(...p));
  assert.ok(beachMap.some(([ring])=>ring.length===4&&ring.every(([X,Z],i)=>
    X===footprint[i][0]&&Z===footprint[i][1])));
  for(let u=-7;u<=7;u+=.25)for(let v=-11;v<=11;v+=.25){
    const y=beachLevel(...beach.xy(x+u,z+v));
    if(Math.abs(u)===7||Math.abs(v)===11)assert.ok(Math.abs(y-.085)<1e-8);
    assert.ok(y>=.06&&y<=.11);
    assert.ok(Math.abs(y-sandHeight(x+u,z+v))<1e-8);
  }
});

test('Only the short ball-stop returns flank the street end of the sand',()=>{
  const {poles,front,back}=catchLine;
  assert.equal(poles.length,5);
  assert.ok(Math.abs(cornerPost-poles[1])<.25);
  assert.ok(front<rail.front&&back>court.z+court.end);
  assert.ok(back<court.z+court.length/2);
  assert.ok(poles[0]>0&&poles[0]<court.x-court.width/2);
  assert.ok(poles.at(-1)>court.x+court.width/2&&poles.at(-1)<rail.east);
  assert.ok(rail.end<court.z-court.length/2);
  assert.ok(rail.start>2.68+.35&&rail.start<court.x-court.width/2);
  const netOnMap=(x,z)=>beachMap.some(([ring,colour])=>
    colour==='#36624e'&&inside([ring],...beach.xy(x,z)));
  assert.ok(netOnMap(court.x,front));
  for(const u of [poles[0],poles.at(-1)]){
    assert.ok(netOnMap(u,back+.1));
    assert.ok(!netOnMap(u,back-.1));
  }
});

test('Court trees, cars and plots clear the buildings, sand and garden aisle',()=>{
  const data=JSON.parse(readFileSync('data/liverpool.json','utf8'));
  const blocks=data.buildings.map(b=>b.rings.map(toPts));
  for(const [X,Z] of [...beachTrees,...worksCars,...beds.map(p=>beach.xy(...p))]){
    assert.ok(inBeach(X,Z));
    assert.ok(!blocks.some(rings=>inside(rings,X,Z)),X+', '+Z);
    const [u,v]=fromBeach(X,Z);
    assert.ok(!inside([sand],u,v));
    assert.ok(Math.abs(u-drive)>2.69);
    if(v< -41&&v> -54)assert.ok(Math.abs(u-8.43)>2);
  }
});
