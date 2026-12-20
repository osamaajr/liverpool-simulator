import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {Grid,inside} from '../src/geom.js';
import {exterior} from '../src/landmarks/exterior.js';
import {closedPair} from '../src/landmarks/guild-frontage.js';

test('Fixed Guild doors block both leaves from the threshold to the lintel',()=>{
  for(const y of [-.51,0,1.26]){
    const grid=new Grid(),paint=new T.MeshBasicMaterial();
    const model=exterior(T,{grid},{paint,timber:paint,lights:paint,decals:paint,panes:paint});
    closedPair(model,{glass:[0,0,1,1]},2,3,y,2.4,2.3);
    for(const x of [.85,1.4,2,2.6,3.15]){
      assert.ok(grid.at(x,3).some(b=>b.base<=y && b.top>=y+2 && inside(b.rings,x,3)));
    }
  }
});
