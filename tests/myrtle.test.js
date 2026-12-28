import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {inside,toPts} from '../src/geom.js';
import {openPassages,streetName} from '../src/streets.js';
import {more} from '../src/map.js';
import {ids as closeIds,trees} from '../src/landmarks/bedford-close.js';
import {eastIds,vineBoundary,vineWood,myrtleTrees,section,west as approach,main,walk,bayRows,myrtleCars,paradeBays,bayPoint,paradeTrees,paradeZ,islands,kerbRow,coffeeLane,coffeeTrees,coffeeBays,coffeeEdge,coffeeRow} from '../src/landmarks/myrtle-plan.js';
import {ids as parade} from '../src/landmarks/myrtle-parade.js';
import {ids as west} from '../src/landmarks/myrtle-west.js';

const data=openPassages(JSON.parse(readFileSync('data/liverpool.json','utf8')));
test('Myrtle Street is open from Catharine Street through the Grove Street crossing, with both approaches in grey',()=>{
  for(let x=approach[0][0];x<=-40;x+=.5)
    assert.ok(!inside([data.edge],x,section(x,approach)[1]),String(x));
  for(const r of [main,walk])for(let x=r[0][0];x<r.at(-1)[0];x+=.5){
    const [,z,n,s]=section(x,r);
    for(const d of [-n-.83,0,s+.83])assert.equal(inside([data.edge],x,z+d),x<329.34,x+' / '+(z+d));
  }
  for(const [x,z] of myrtleCars)assert.ok(inside([data.edge],x,z),'parked car outside at '+[x,z]);
  assert.equal(streetName(-192,556),'Myrtle Street');
  assert.equal(streetName(115.8,641.25),'Myrtle Parade');
  assert.equal(streetName(280.88,628.7),'Myrtle Street');
  assert.equal(streetName(551,650),'Myrtle Street');
  assert.equal(streetName(607.8,658),'Crown Street');
  assert.equal(bayRows.reduce((n,[,bays])=>n+bays,0),16);
});

test('Myrtle frontages retain one collision footprint each and clear tree trunks',()=>{
  const ids=[...parade,...closeIds,...west,...eastIds,'w193370512','w193370513'];
  assert.equal(new Set(ids).size,ids.length);
  for(const id of ids){
    const matches=data.buildings.filter(b=>b.id===id);
    assert.equal(matches.length,1,id);
    const rings=matches[0].rings.map(toPts);
    for(const [x,z] of [...myrtleTrees,...trees])assert.ok(!inside(rings,x,z),id+' '+x+' / '+z);
  }
});

test('The Myrtle shop entrances and Rathbone approach have clear map arrivals',()=>{
  const names=['Mr Zhang’s Kitchen','Chaiiwala · Myrtle Parade','Sweet Time Bakery','Myrtle Street · west walk',
    'Eleanor Rathbone · Myrtle Street','Bedford Close','Vine Street'];
  for(const name of names){
    const [,x,z]=more.find(([label])=>label===name);
    assert.ok(inside([data.edge],x,z),name);
    for(const b of data.buildings.filter(b=>[...parade,...closeIds,'r1282618'].includes(b.id)))
      assert.ok(!inside(b.rings.map(toPts),x,z),name+' inside '+b.id);
    assert.ok(![...myrtleTrees,...trees].some(([u,v])=>Math.hypot(u-x,v-z)<.92),name);
    for(const [u,v,yaw] of myrtleCars){
      const c=Math.cos(yaw),s=Math.sin(yaw);
      assert.ok(Math.abs((u-x)*c-(v-z)*s)>2.68||Math.abs((v-z)*c+(u-x)*s)>1.4,name+' at '+[u,v]);
    }
  }
});

test('The kerb row is separate from the shop drive and its planted islands',()=>{
  assert.equal(kerbRow.length,16);
  assert.equal(paradeBays.filter(([,,,pitch])=>pitch>3).reduce((n,row)=>n+row[1],0),3);
  for(const [x,z] of paradeTrees){
    const [,centre,,south]=section(x);
    assert.ok(z>centre+south+2.36&&z<paradeZ(x)-2.7,'pavement '+x);
    assert.ok(islands.some(([a,b])=>x>a&&x<b),'missing tree bed '+x);
  }
  for(const [a,n,v,w] of paradeBays)for(let j=0;j<n;j++){
    for(const [x,z] of paradeTrees){
      const [u,t]=bayPoint(a+w*(j+.5),v);
      assert.ok(Math.abs(x-u)>w/2+.26||Math.abs(z-t)>2.74,'bay '+[a,j]+' versus tree '+x);
    }
  }
  for(const x of kerbRow){
    const [,,north,south]=section(x);
    assert.ok(north+south>8);
  }
});

test('Vine Street trees stand between the public footway and the estate railings',()=>{
  assert.equal(streetName(246,660),'Vine Street');
  const belt=myrtleTrees.filter(([x,z])=>inside([vineWood],x,z));
  assert.ok(belt.length>=25);
  assert.equal(inside([vineWood],254,638.4),false);
  assert.ok(inside([vineWood],254,647.75));
  for(const [x,z] of vineBoundary.slice(1,3)){
    const [,centre,,south]=section(x);
    assert.ok(z-centre-south>15,'boundary has drifted towards the kerb');
  }
});

test('The angled bays are on the planted side of the 92 Degrees drive with a continuous aisle beside the building',()=>{
  for(const x of coffeeBays){
    const z=coffeeRow(x);
    assert.ok(inside([coffeeLane],x,z));
    assert.ok(coffeeEdge(x)-z>3.2);
    for(const [u,v] of coffeeTrees)assert.ok(Math.hypot(u-x,v-z)>2.36);
  }
  for(let x=206;x<241;x+=.25){
    const z=coffeeEdge(x)-1.42;
    assert.ok(inside([coffeeLane],x,z),'missing rear aisle at '+x);
    assert.ok(coffeeRow(x)+2.14<z,'vehicle blocks rear aisle at '+x);
    assert.ok(section(x)[1]+7.23<coffeeRow(x)-1.88);
  }
});
