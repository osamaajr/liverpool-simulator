import test from 'node:test';
import assert from 'node:assert/strict';
import {schoolApproach} from '../src/landmarks/newton-street.js';

test('School approach places both lights and the parking sign parallel to the road',()=>{
  const headings=[];
  const skip=()=>{};
  schoolApproach({
    m:{matrix:{identity:skip},box:skip,rod:skip,post:skip,face:skip,finish:skip,
      local:(x,z,angle,draw)=>draw()},
    p:{fill:skip,mark:skip,edge:skip},mat:{art:{}},solid:skip,
    unit:([x,z],heading)=>{
      assert.ok(Number.isFinite(x)&&Number.isFinite(z));
      if(heading!==undefined)headings.push(heading);
    }
  });
  assert.equal(headings.length,3);
  assert.ok(headings.every(angle=>Number.isFinite(angle)&&angle===headings[0]));
});
