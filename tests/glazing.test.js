import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {clearGlass,reflectPanes} from '../src/landmarks/glazing.js';

test('windows sharing a sheet with walls and signs use only their own UV rectangles',()=>{
  const map=new T.Texture({width:2048,height:2048});
  const make=rects=>reflectPanes(new T.MeshLambertMaterial({map}),rects);
  const a=make([[1024,0,1024,512]]);
  const b=make([[0,0,1536,1536],[1536,0,512,512]]);
  const compile=mat=>{
    const shader={...T.ShaderLib.lambert,uniforms:{}};
    mat.onBeforeCompile(shader);
    return shader;
  };
  const first=compile(a),second=compile(b);
  assert.deepEqual([...first.uniforms.paneBounds.value],[.5,.75,1,1]);
  assert.deepEqual([...second.uniforms.paneBounds.value],[0,.25,.75,1,.75,.75,1,1]);
  assert.notEqual(a.customProgramCacheKey(),b.customProgramCacheKey());
  assert.ok(first.vertexShader.includes('paneBounds[0]'));
  assert.ok(second.vertexShader.includes('paneBounds[1]'));
  const door=clearGlass(T);
  assert.equal(door.depthWrite,false);
  assert.equal(door.transparent,true);
  assert.equal(compile(door).uniforms.courtView,first.uniforms.courtView);
  assert.equal(compile(door).vertexShader.includes('vMapUv'),false);
});
