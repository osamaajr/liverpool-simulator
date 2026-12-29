import test from 'node:test';
import assert from 'node:assert/strict';
import {instrument} from '../tools/districts.mjs';

function context() {
  class WebGL {
    ARRAY_BUFFER = 1;
    ARRAY_BUFFER_BINDING = 2;
    TEXTURE_2D = 3;
    TEXTURE_BINDING_2D = 4;
    TEXTURE_CUBE_MAP = 5;
    TEXTURE_BINDING_CUBE_MAP = 6;
    RGBA8 = 7;
    R8 = 8;
    createBuffer() { return this.buffer = {}; }
    createTexture() { return this.texture = {}; }
    getParameter(binding) { return binding === this.ARRAY_BUFFER_BINDING ? this.buffer : this.texture; }
    bufferData() {}
    texStorage2D() {}
    deleteBuffer() {}
    deleteTexture() {}
  }
  instrument(WebGL.prototype);
  return new WebGL();
}

test('district sampling counts replacement, typed array ranges and explicit deletes', () => {
  const gl = context();
  const buffer = gl.createBuffer();
  gl.bufferData(gl.ARRAY_BUFFER,128);
  const first = gl.districtStats();
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(8),0,2,3);
  assert.equal(gl.districtStats().buffers.liveBytes,12);
  gl.bufferData(gl.ARRAY_BUFFER,new Uint16Array(8),0,2);
  assert.equal(gl.districtStats().buffers.liveBytes,12);
  gl.deleteBuffer(buffer);
  gl.deleteBuffer(buffer);
  assert.equal(first.liveBytes,128);
  const last = gl.districtStats();
  assert.equal(last.peakBytes,128);
  assert.deepEqual(last.buffers,{created:1,deleted:1,requestedBytes:152,liveBytes:0});
});

test('texture estimates include mip tails and all six faces of a cube', () => {
  const gl = context();
  const atlas = gl.createTexture();
  gl.texStorage2D(gl.TEXTURE_2D,3,gl.RGBA8,5,2);
  const sheet = (5*2 + 2*1 + 1*1) * 4;
  assert.equal(gl.districtStats().liveBytes,sheet);
  gl.createTexture();
  gl.texStorage2D(gl.TEXTURE_CUBE_MAP,2,gl.R8,2,2);
  gl.deleteTexture(atlas);
  const stats = gl.districtStats();
  assert.equal(stats.liveBytes,30);
  assert.equal(stats.peakBytes,sheet+30);
  gl.createTexture();
  assert.throws(() => gl.texStorage2D(gl.TEXTURE_2D,1,999,1,1),/Unknown/);
});
