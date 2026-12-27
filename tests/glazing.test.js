import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {captureGlazing,clearGlass,reflectPanes} from '../src/landmarks/glazing.js';

const compile=mat=>{
  const shader={...T.ShaderLib.lambert,uniforms:{}};
  mat.onBeforeCompile(shader);
  return shader;
};

test('windows sharing a sheet with walls and signs use only their own UV rectangles',()=>{
  const map=new T.Texture({width:2048,height:2048});
  const make=rects=>reflectPanes(new T.MeshLambertMaterial({map}),rects);
  const a=make([[1024,0,1024,512]]);
  const b=make([[0,0,1536,1536],[1536,0,512,512]]);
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

test('blinds and clear panes can share a program without sharing their finish',()=>{
  const map=new T.Texture({width:1024,height:512});
  const pane=weight=>reflectPanes(new T.MeshLambertMaterial({map}),
    [[0,0,512,512,weight],[512,0,512,512]]);
  const a=pane(.5),b=pane(.25);
  assert.equal(a.customProgramCacheKey(),b.customProgramCacheKey());
  assert.deepEqual([...compile(a).uniforms.paneWeights.value],[.5,1]);
  assert.deepEqual([...compile(b).uniforms.paneWeights.value],[.25,1]);

  const sash=reflectPanes(new T.MeshLambertMaterial({map}),[],.21,1.85,true);
  assert.equal(sash.transparent,false);
  assert.notEqual(sash.customProgramCacheKey(),clearGlass(T).customProgramCacheKey());
});

test('panes compiled before capture share five views, reusing the street and library',()=>{
  const {uniforms}=compile(clearGlass(T));
  const street=new T.CubeTexture(),library=new T.CubeTexture(),captures=[];
  class Probe extends T.CubeCamera {
    update(){
      assert.equal(uniforms.glazingReady.value,false);
      captures.push(this.renderTarget.texture);
    }
  }
  captureGlazing({...T,CubeCamera:Probe},null,null,{update(){}},street,library);
  assert.equal(captures.length,3);
  assert.equal(uniforms.glazingReady.value,true);
  assert.equal(uniforms.streetView.value,street);
  assert.equal(uniforms.libraryView.value,library);
  assert.deepEqual(new Set([uniforms.quadView.value,uniforms.doverView.value,uniforms.courtView.value]),new Set(captures));
  assert.equal(compile(reflectPanes(new T.MeshLambertMaterial())).uniforms.quadView,uniforms.quadView);
});
