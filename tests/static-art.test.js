import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from 'three';
import {doverSurfaces} from '../src/landmarks/dover-surfaces.js';
import {setts} from '../src/landmarks/myrtle-street.js';
import {houseArt} from '../src/landmarks/bedford-south.js';

function factory(){
  let draws=0;
  function canvas(width,height){
    draws++;
    return {
      canvas:{width,height},fillRect(){},strokeRect(){},beginPath(){},ellipse(){},stroke(){},fillText(){},
      createLinearGradient:()=>({addColorStop(){}}),
      getImageData:()=>({data:[]}),putImageData(){}
    };
  }
  return {canvas,texture:ctx=>new T.CanvasTexture(ctx.canvas),draws:()=>draws};
}

test('district palettes reuse Dover images while keeping local paint and material batches',()=>{
  const mat=factory(),district={...mat,paint:new T.MeshBasicMaterial()};
  const a=doverSurfaces(T,null,mat),b=doverSurfaces(T,null,district);
  assert.equal(mat.draws(),5);
  assert.equal(b.paint,district.paint);
  assert.equal(doverSurfaces(T,null,mat).flags,a.flags);
  for(const name of ['tar','flags','pavers','setts','stone']){
    assert.notEqual(a[name],b[name]);
    assert.notEqual(a[name].map,b[name].map);
    assert.equal(a[name].map.source,b[name].map.source);
    assert.equal(a[name].userData.metres,b[name].userData.metres);
    assert.equal(a[name].map.userData.paving,true);
  }
  assert.equal(b.tar.map.userData.footing,'asphalt');
});

test('red and grey setts share only their own image and retain independent UV transforms',()=>{
  const mat=factory(),red=setts(T,mat),grey=setts(T,mat,true);
  red.map.repeat.set(1,2);
  const copy=setts(T,{...mat});
  assert.equal(mat.draws(),2);
  assert.notEqual(grey.map.source,red.map.source);
  assert.equal(copy.map.source,red.map.source);
  assert.deepEqual(copy.map.repeat.toArray(),[.61,.61]);
  assert.equal(copy.map.rotation,Math.PI/4);
  assert.equal(grey.map.rotation,-.059);
  assert.notEqual(setts(T,factory()).map.source,red.map.source);
});

test('Bedford and Cambridge share static sash and slate artwork without shared UV state',()=>{
  const mat=factory(),a=houseArt(T,mat),b=houseArt(T,mat);
  assert.equal(mat.draws(),2);
  assert.equal(a.decals.map.source,b.decals.map.source);
  assert.equal(a.tiles.map.source,b.tiles.map.source);
  assert.equal(b.tiles.userData.uv,true);
  assert.deepEqual(a.art,b.art);
  assert.notEqual(a.art.school,b.art.school);
});
