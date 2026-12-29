import test from 'node:test';
import assert from 'node:assert/strict';
import {gzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import * as T from 'three';
import {fillReflection,loadReflections,probeSizes,reflectionBytes,splitReflections} from '../src/reflections.js';

test('reflection faces share the lossless payload, with the original orientation and format',()=>{
  const bytes=new Uint8Array(reflectionBytes);
  assert.throws(()=>splitReflections(bytes.subarray(1)),/size/);
  const pack=splitReflections(bytes);
  let offset=0;
  for(const [name,size] of Object.entries(probeSizes)){
    const target=new T.WebGLCubeRenderTarget(size,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});
    const original=target.texture;
    assert.equal(fillReflection(T,target,null),false);
    assert.equal(fillReflection(T,target,pack[name]),true);
    assert.equal(target.texture,original);
    assert.equal(original.isRenderTargetTexture,true);
    assert.equal(original.generateMipmaps,true);
    assert.equal(original.image.length,6);
    for(const face of original.image){
      assert.equal(face.flipY,false);
      const {data,width,height}=face.image;
      assert.equal(data.buffer,bytes.buffer);
      assert.equal(data.byteOffset,offset);
      assert.deepEqual([width,height,data.length],[size,size,size*size*4]);
      offset+=data.length;
    }
  }
  assert.equal(offset,bytes.length);
});

test('hosted pack is checked before use, with local rendering on unsupported or failed downloads',async t=>{
  const bytes=gzipSync(new Uint8Array(reflectionBytes));
  const integrity='sha256-'+createHash('sha256').update(bytes).digest('base64');
  const pack={content:'./reflections.bin',dataset:{integrity}};
  const request=t.mock.method(globalThis,'fetch',async()=>new Response(bytes));
  assert.equal(await loadReflections(null),null);
  assert.equal(request.mock.callCount(),0);
  const faces=await loadReflections(pack);
  assert.equal(faces.street.length,6);
  assert.equal(request.mock.calls[0].arguments[1].integrity,integrity);
  t.mock.method(console,'warn',()=>{});
  for(const response of [new Response('',{status:404}),new Response('bad gzip'),new Response(gzipSync('short'))]){
    request.mock.mockImplementation(async()=>response);
    assert.equal(await loadReflections(pack),null);
  }
  request.mock.mockImplementation(async()=>{throw new TypeError('Network error')});
  assert.equal(await loadReflections(pack),null);
});
