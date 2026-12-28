import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {exterior} from '../src/landmarks/exterior.js';
import {collegeSign} from '../src/landmarks/college-sign.js';
import {courtCars,courtLines,courtFloor} from '../src/landmarks/college-court.js';
import {inside} from '../src/geom.js';

test('College lettering sits on the pier and scales uniformly between elevations',()=>{
  const m=exterior(T,{}, {paint:new T.MeshBasicMaterial(),decals:new T.MeshBasicMaterial()});
  const art={liverBird:m.full,openBook:m.full,collegeBand:[m.full,m.full]};
  const sign=collegeSign(T,m,art);
  for(const [wall,width] of [[.01,3.48],[.2935,4.95],[.201,5.16],[.01,6.13]]){
    m.root.clear();
    sign(0,0,wall,width);
    m.finish('College');
    const bounds=new T.Box3().setFromObject(m.root);
    assert.ok(Math.abs(bounds.max.x-width/2)<1e-5);
    assert.ok(Math.abs(bounds.min.x+width/2)<1e-5);
    assert.ok(Math.abs(bounds.max.y-bounds.min.y-.42*width)<1e-5);
    assert.ok(bounds.min.z<=wall&&bounds.max.z<wall+.015*width);
  }
});

test('The two College parking rows keep full vehicles inside their lines and clear of the steps',()=>{
  for(const [i,[x,z,a,paint]] of courtCars.entries()){
    const j=i<8?i:i+1;
    const [p,q]=courtLines[j],[r,s]=courtLines[j+1];
    const half=paint%3===0?1.95:2.215;
    for(const u of [-half,half])for(const d of [-.91,.91]){
      const X=x+u*Math.cos(a)+d*Math.sin(a),Z=z-u*Math.sin(a)+d*Math.cos(a);
      assert.ok(inside([[p,q,s,r]],X,Z),'vehicle outside bay '+i);
      assert.equal(courtFloor(X,Z),undefined);
    }
  }
});
