import test from 'node:test';
import assert from 'node:assert/strict';
import {loadSettings} from '../src/pause.js';

test('Camera, clock and display preferences survive a reload and reject invalid saved values',t=>{
  // Keep storage private to this test, including when run without test isolation.
  const descriptor=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
  t.after(()=>{
    if(descriptor)Object.defineProperty(globalThis,'localStorage',descriptor);
    else delete globalThis.localStorage;
  });
  let data;
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:()=>data}});
  const defaults=loadSettings();
  assert.equal(defaults.time,14*60);
  assert.equal(defaults.dayLength,30);
  assert.equal(defaults.cycle,true);
  assert.equal(defaults.streaming,false);
  assert.equal(defaults.scenery,100);
  data=JSON.stringify({scenery:65});
  assert.equal(loadSettings().scenery,65);
  for(const scenery of [0,'40',46,105]){
    data=JSON.stringify({scenery});
    assert.equal(loadSettings().scenery,100);
  }
  data=JSON.stringify({streaming:true});
  assert.deepEqual(loadSettings(),{...defaults,streaming:true});
  data=JSON.stringify({streaming:'true'});
  assert.deepEqual(loadSettings(),defaults);
  data=JSON.stringify({night:true});
  assert.deepEqual(loadSettings(),{...defaults,time:23*60});
  data=JSON.stringify({night:false});
  assert.deepEqual(loadSettings(),defaults);
  data=JSON.stringify({night:true,time:0});
  assert.deepEqual(loadSettings(),{...defaults,time:0});
  const custom={...defaults,sensitivity:145,fov:73,quality:'fast',invert:true,minimap:false,hints:false,
    time:1439.75,cycle:false,dayLength:120};
  data=JSON.stringify(custom);
  assert.deepEqual(loadSettings(),custom);
  data=JSON.stringify({master:0,muted:true,actions:43,ambience:101,vehicles:-5,sports:'loud'});
  assert.deepEqual(loadSettings(),{...defaults,master:0,muted:true,actions:43});
  data=JSON.stringify({...custom,fov:500,sensitivity:0,quality:'invalid',hints:'false',night:'true',
    time:1440,cycle:0,dayLength:0});
  assert.deepEqual(loadSettings(),{...defaults,invert:true,minimap:false});
  data=JSON.stringify({time:-1,cycle:'false',dayLength:'60'});
  assert.deepEqual(loadSettings(),defaults);
  data='{';
  assert.deepEqual(loadSettings(),defaults);
  Object.defineProperty(globalThis,'localStorage',{configurable:true,get(){throw Error('Storage disabled')}});
  assert.deepEqual(loadSettings(),defaults);
});
