import test from 'node:test';
import assert from 'node:assert/strict';
import {campusMap} from '../src/map.js';
import {Grid} from '../src/geom.js';

// Only the radar draw count matters here. The full browser suite checks
// the rendered chart, search results, pin layout and map travel.
function fixture(paths=[],markers=[]){
  const canvas=new EventTarget(),noop=()=>{};
  let paints=0;
  const context=new Proxy({canvas,drawImage(){paints++}},{
    get:(target,key)=>target[key]??noop
  });
  const element={style:{setProperty:noop},prepend:noop,getContext:()=>context};
  const document=globalThis.document,observer=globalThis.ResizeObserver;
  const player={pos:{x:0,z:0},state:{camYaw:0}};
  try{
    globalThis.document={getElementById:()=>element,createElement:()=>element};
    globalThis.ResizeObserver=class {observe(){}};
    const edge=[[-2000,-2000],[2000,-2000],[2000,2000],[-2000,2000]];
    const map=campusMap({edge,paths,areas:[],buildings:[]},player,{grid:new Grid(),heightAt:()=>0},markers,noop);
    return {map,player,canvas,paints:()=>paints};
  }finally{
    if(document)globalThis.document=document;else delete globalThis.document;
    if(observer)globalThis.ResizeObserver=observer;else delete globalThis.ResizeObserver;
  }
}

test('radar reuses only identical static views and refreshes after a race or context loss',()=>{
  const {map,player,canvas,paints}=fixture();
  map.draw();map.draw();
  assert.equal(paints(),1);
  player.pos.x+=.001;map.draw();
  player.pos.z-=.001;map.draw();
  player.state.camYaw+=.001;map.draw();
  assert.equal(paints(),4);
  player.race={track:{samples:[[0,0]],length:0,gates:[]},distance:0,passed:0,cpu:{pose:{x:1,z:1}}};
  map.draw();
  player.race.cpu.pose.x++;map.draw();
  assert.equal(paints(),6);
  player.race=null;map.draw();map.draw();
  assert.equal(paints(),7);
  canvas.dispatchEvent(new Event('contextrestored'));map.draw();
  assert.equal(paints(),8);
});

test('label lookup preserves road priority, ties and strict radius across grid cells',()=>{
  const {map}=fixture([
    {name:'First',w:2,p:[-1100,-1000,-1000,-1000,-950,-1000]},
    {name:'Second',w:2,p:[-1000,-1100,-1000,-950]},
    {name:'Too narrow',w:1,p:[-1100,-992,-950,-992]}
  ],[{name:'Marker (entrance)',x:-1000,z:-1006,a:0}]);
  assert.equal(map.location(-1000,-1000),'First');
  assert.equal(map.location(-1000,-1000),'First');
  assert.equal(map.location(-1000,-999.999),'Second');
  assert.equal(map.location(-1005,-995.001),'First');
  assert.equal(map.location(-1005,-995),'Marker');
  assert.equal(map.location(-1008,-992),'Marker');
  assert.equal(map.location(-1016,-984),'North Campus');
});
