import assert from 'node:assert/strict';
import test from 'node:test';
import {appearance, looks, options, ranges} from '../src/appearance.js';
import {decodeLook, encodeLook} from '../src/online-look.js';

test('compact looks preserve all presets, choices, and true-colour customisations', () => {
  const styles = looks.map(({style}) => style);
  for (const [key, choices] of Object.entries(options)) {
    for (const choice of choices) styles.push({...appearance(), [key]:choice});
  }
  for (const style of styles) {
    const packet = encodeLook(style);
    assert.ok(packet.every(Number.isInteger));
    assert.deepEqual(decodeLook(JSON.parse(JSON.stringify(packet))), style);
  }
  const custom = {skin:'#001234', hairColour:'#000000', top:'#abCDEF', freckles:true,
    highlights:true, matchBeard:false, height:110, build:80, shoulders:112, text:'private'};
  const encoded = encodeLook(custom);
  assert.deepEqual(decodeLook(encoded), appearance(custom));
  assert.ok(!JSON.stringify(encoded).includes('private'));
});

test('version 1 has bounded numeric slots, even for 19 fully dressed peers', () => {
  const max = appearance();
  for (const [key, value] of Object.entries(max)) {
    max[key] = options[key]?.at(-1) ?? ranges[key]?.[1] ?? (typeof value === 'boolean' ? true : '#ffffff');
  }
  const look = encodeLook(max);
  assert.equal(look[0], 1);
  assert.deepEqual(decodeLook(look), max);
  assert.ok(JSON.stringify(look).length <= 400);
  assert.ok(JSON.stringify({type:'look', look}).length <= 512);
  const peer = {id:'1234abcd', pose:[-9999.99,-9999.99,-9999.99,-3.14], look};
  assert.ok(JSON.stringify({type:'welcome', id:'abcdef12', peers:Array(19).fill(peer)}).length <= 8192);
});

test('reject unsupported versions, missing fields and invalid numbers rather than repairing them', () => {
  const packet = encodeLook('female');
  for (const value of [null, {}, 1, 'female', packet.slice(1), [...packet, 0]]) {
    assert.equal(decodeLook(value), null);
  }
  for (const [slot, value] of [
    [0,2], [1,89], [1,111], [2,79], [3,113], [4,0x1000000], [4,-1],
    [5,options.face.length], [5,-1], [9,2], [9,true], [10,'Ponytail'],
    [10,null], [10,{}], [10,[]], [10,NaN], [10,Infinity], [10,0.5]
  ]) {
    assert.equal(decodeLook(packet.with(slot, value)), null);
  }
});
