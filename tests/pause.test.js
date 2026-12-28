import test from 'node:test';
import assert from 'node:assert/strict';
import {loadSettings} from '../src/pause.js';

test('Camera and display preferences survive a reload and reject invalid saved values',t=>{
  // Keep storage private to this test, including when run without test isolation.
  const descriptor=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
  t.after(()=>{
    if(descriptor)Object.defineProperty(globalThis,'localStorage',descriptor);
    else delete globalThis.localStorage;
  });
  let data;
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:()=>data}});
  const defaults=loadSettings();
  assert.equal(defaults.night,false);
  const custom={...defaults,sensitivity:145,fov:73,quality:'fast',invert:true,minimap:false,hints:false,night:true};
  data=JSON.stringify(custom);
  assert.deepEqual(loadSettings(),custom);
  data=JSON.stringify({master:0,muted:true,actions:43,ambience:101,vehicles:-5,sports:'loud'});
  assert.deepEqual(loadSettings(),{...defaults,master:0,muted:true,actions:43});
  data=JSON.stringify({...custom,fov:500,sensitivity:0,quality:'invalid',hints:'false',night:'true'});
  assert.deepEqual(loadSettings(),{...defaults,invert:true,minimap:false});
  data='{';
  assert.deepEqual(loadSettings(),defaults);
  Object.defineProperty(globalThis,'localStorage',{configurable:true,get(){throw Error('Storage disabled')}});
  assert.deepEqual(loadSettings(),defaults);
});
