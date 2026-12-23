import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {Grid,inside,closest,toPts} from '../src/geom.js';
import {line,exterior} from '../src/landmarks/exterior.js';
import {steps} from '../src/landmarks/cathedral-steps.js';
import {garagePlan,stairFoot,turn,head,eastStairs} from '../src/landmarks/cathedral-east.js';

const data=JSON.parse(readFileSync(new URL('../data/liverpool.json',import.meta.url)));
const ring=toPts(data.buildings.find(b=>b.id==='w44722328').rings[0]);
test('The cathedral drive opens into a recessed bay beneath the continuous deck',()=>{
  const {wall,centre,cut,recess}=garagePlan(ring);
  assert.ok(line(wall.xy(centre,0),[-82.34,241.26]).len<.15);
  for(const lane of [-1.58,1.58])for(let z=-7;z<0;z+=.25){
    const p=wall.xy(centre+lane,z);
    assert.ok(inside([cut],...p));
    assert.ok(!inside([recess],...p));
  }
  for(const x of [-3.96,6.77])assert.ok(inside([recess],...wall.xy(centre+x,-1)));
  assert.ok(inside([recess],...wall.xy(centre,-8.36)));
});

test('The turning east stair has a continuous climb to the deck and a clear return',()=>{
  const buildings={grid:new Grid()},level=7.81;
  const paint=new T.MeshLambertMaterial(),mat={paint,pavers:paint,granite:paint};
  const m=exterior(T,buildings,mat),stairs=steps(T,m,mat);
  eastStairs(m,mat,stairs,level,paint);
  m.finish('East staircase');
  assert.ok(m.root.children.every(mesh=>mesh.geometry.attributes.position.array.every(Number.isFinite)));
  let y=.51,count=0;
  for(const f of [line(stairFoot,turn),line(turn,head)]){
    for(let d=0;d<f.len;d+=.025){
      const p=f.xy(d,0);
      const h=stairs.heightAt(...p)||.51;
      if(h>y+.01)count++;
      assert.ok(h>=y-1e-6&&h<=y+.18,'Unexpected rise at '+p+' from '+y+' to '+h);
      for(const b of buildings.grid.at(...p)){
        if(b.top<=h||b.base>h+1.8)continue;
        const r=b.rings[0];
        assert.ok(!inside(b.rings,...p)&&r.every((v,i)=>closest(...p,...v,...r[(i+1)%r.length])[2]>=.35**2),
          'Obstacle at '+p+' height '+h+' from '+b.top+' '+JSON.stringify(r));
      }
      y=h;
    }
  }
  assert.equal(count,43);
  assert.equal(y,level);
});
