import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from 'three';
import {surface} from '../src/garden.js';

test('lawns share their seeded image but keep independent material and texture settings',t=>{
  const previous=globalThis.document;
  t.after(()=>{
    if(previous===undefined)delete globalThis.document;
    else globalThis.document=previous;
  });
  let canvases=0;
  globalThis.document={createElement(){
    canvases++;
    return {getContext:()=>({
      fillRect(){},beginPath(){},moveTo(){},lineTo(){},fill(){},
      getImageData:()=>({data:[]}),putImageData(){}
    })};
  }};

  const garden=surface(true),beach=surface(true);
  assert.equal(canvases,1);
  assert.equal(garden.map.source,beach.map.source);
  assert.deepEqual([garden.map.image.width,garden.map.image.height],[512,512]);
  beach.color.set(0xe4f1cc);
  beach.map.rotation=-.081;
  beach.map.repeat.set(.078,.161);
  beach.map.userData.footing='custom';
  beach.map.dispose();
  for(const mat of [garden,surface(true)]){
    assert.equal(mat.map.source,garden.map.source);
    assert.equal(mat.side,T.DoubleSide);
    assert.equal(mat.color.getHex(),0xffffff);
    assert.equal(mat.map.rotation,0);
    assert.deepEqual(mat.map.repeat.toArray(),[.165,.165]);
    assert.equal(mat.map.userData.footing,'grass');
    assert.equal(mat.map.anisotropy,8);
    assert.equal(mat.map.colorSpace,T.SRGBColorSpace);
    assert.equal(mat.map.wrapS,T.RepeatWrapping);
    assert.equal(mat.map.wrapT,T.RepeatWrapping);
  }
  assert.equal(canvases,1);
});
