import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {performanceEffects} from '../src/performance-effects.js';

function rig(){
  const car=new T.Group(),root=new T.Group();
  const fx=performanceEffects(T,car,root);
  return {fx,jets:car.getObjectByName('Exhaust flames'),haze:root.getObjectByName('Rally tyre smoke')};
}

test('A tap gives three distinct pops in sync with the twin tailpipes at different frame rates',()=>{
  for(const fps of [15,30,60,144]){
    const {fx,jets,haze}=rig();
    const ride={shiftAction:'pops',length:2.21,speed:24};
    const state={speed:17};
    const hits=[];
    const sound={hit(...args){hits.push(args)}};
    assert.equal(jets.visible,false);
    fx.burst();
    for(let i=0;i<fps;i++){
      const before=hits.length;
      fx.update(1/fps,ride,state,sound);
      if(hits.length===before)continue;
      assert.equal(jets.visible,true);
      assert.equal(jets.position.x,-ride.length-.051);
      assert.deepEqual(jets.children.map(o=>o.position.z),[-.582,.582]);
      const [bus,name,gain]=hits.at(-1);
      assert.equal(bus,'vehicles');
      assert.equal(name,'backfire');
      assert.ok(gain>0&&Math.abs(i/fps-[0,.119,.264][before])<=1/fps);
    }
    assert.equal(hits.length,3);
    assert.equal(new Set(hits.map(h=>h[3])).size,3);
    assert.equal(state.speed,17);
    assert.ok(!jets.visible&&!haze.visible&&!fx.popping);
    fx.burst();
    fx.update(.02,ride,state);
    assert.ok(jets.visible&&fx.popping);
    fx.reset();
    fx.update(.02,ride,state,sound);
    assert.ok(!jets.visible&&!fx.popping);
    assert.equal(hits.length,3);
  }
});

test('Tyre smoke stays behind the sliding hatch, fades at grip and clears on exit',()=>{
  const {fx,jets,haze}=rig();
  const ride={shiftAction:'drift',frame:new T.Matrix4().makeTranslation(4,0,7),cabin:{axle:1.32}};
  const state={speed:12,slip:.52};
  fx.update(.016,ride,state);
  const pair=haze.children.filter(p=>p.visible);
  assert.equal(pair.length,2);
  assert.ok(haze.visible&&!jets.visible);
  assert.equal(pair[0].position.x,4-ride.cabin.axle);
  assert.deepEqual(pair.map(p=>p.position.z),[7-.81,7+.81]);
  const opacity=pair[0].material.opacity;
  ride.frame.makeTranslation(5,0,7);
  state.slip=0;
  fx.update(.08,ride,state);
  assert.equal(pair[0].position.x,4-ride.cabin.axle);
  assert.ok(pair[0].material.opacity<opacity);
  for(let i=0;i<60;i++)fx.update(.02,ride,state);
  assert.equal(haze.visible,false);
  state.slip=-.4;
  fx.update(.02,ride,state);
  assert.equal(haze.visible,true);
  fx.reset();
  assert.equal(haze.visible,false);
});
