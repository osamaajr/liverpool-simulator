import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {Grid,closest,inside,toPts} from '../src/geom.js';
import {exterior} from '../src/landmarks/exterior.js';
import {guildFootprint} from '../src/landmarks/guild.js';
import {guildRooms,hall,roomFloor} from '../src/landmarks/guild-rooms.js';
import {guildDoors} from '../src/landmarks/guild-doors.js';
import {reception,retail,passageHeight} from '../src/landmarks/mount-pleasant.js';

test('The public Guild routes reach the serving bays and Mountford stalls',()=>{
  const buildings={grid:new Grid()},paint=new T.MeshBasicMaterial();
  const tile=[0,0,1,1],art={text:()=>tile,banners:[tile,tile]};
  const materials={paint,art,timber:paint,lights:paint,panes:paint,decals:paint,
    canvas:()=>({fillRect(){},beginPath(){},moveTo(){},lineTo(){},fill(){},fillText(){}}),texture:()=>null};
  const m=exterior(T,buildings,materials);
  m.orient(reception);
  const pair=guildDoors(T,buildings,m,materials);
  guildRooms(T,m,materials,pair);
  const wings=guildFootprint().map(toPts);
  function clear(x,d){
    const q=reception.xy(x,-d);
    const nearby=buildings.grid.at(...q).flatMap(b=>b.rings);
    for(const ring of [...wings,...nearby]){
      if(inside([ring],...q))return false;
      for(let k=0;k<ring.length;k++)
        if(closest(...q,...ring[k],...ring[(k+1)%ring.length])[2]<.35**2)return false;
    }
    return true;
  }
  for(let x=12;x<41;x+=.1)assert.ok(clear(x,23.55),`Canteen at ${x}`);
  for(const x of retail.gates)for(let d=14;d<23.55;d+=.1)assert.ok(clear(x,d),`Gate ${x} at ${d}`);
  for(let x=12;x<22.5;x+=.1)assert.ok(clear(x,hall.entry));
  for(let d=hall.entry;d<42;d+=.1)assert.ok(clear(22.5,d));
  for(let x=22.5;x<48.6;x+=.1)assert.ok(clear(x,hall.axis));
  assert.ok(!clear(49,hall.axis));
  assert.equal(hall.front-hall.rear,35.5);
  assert.equal(hall.far-hall.near,18);
  assert.equal(hall.front-hall.stage,6);
  assert.equal(roomFloor(22,hall.entry),passageHeight(hall.entry));
  const doors=m.root.getObjectByName('Mountford Hall · swing doors');
  const [x,z]=reception.xy(hall.rear,-hall.entry);
  buildings.updateGuildDoors({x,y:hall.level,z},.02,false);
  assert.equal(doors.children[0].rotation.y,-Math.PI/2);
  assert.equal(doors.children[1].rotation.y,Math.PI/2);
  for(let i=0;i<100;i++)buildings.updateGuildDoors({x:x+8,y:hall.level,z},.02,false);
  assert.equal(Math.abs(doors.children[0].rotation.y),0);
});
