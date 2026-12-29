import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {Grid,inside,toPts} from '../src/geom.js';
import {openPassages,streetName} from '../src/streets.js';
import {ashtonGrade} from '../src/landmarks/ashton-grade.js';
import {exterior,line} from '../src/landmarks/exterior.js';
import {road,pembrokeStops,station} from '../src/landmarks/pembroke-plan.js';
import {londonIds,londonStops,londonMap,gill,moor} from '../src/landmarks/london-plan.js';
import {buildLondon} from '../src/landmarks/london-frontages.js';
import {londonBus} from '../src/landmarks/london-bus.js';

const raw=JSON.parse(readFileSync('data/liverpool.json','utf8')),plan=openPassages(raw);
const {heightAt}=ashtonGrade();

test('10A side glazing clears the bodywork with one pane per opening on both sides',()=>{
  const paint=new T.MeshLambertMaterial(),panes=new T.MeshLambertMaterial();
  const m=exterior(T,null,{paint,panes,decals:new T.MeshBasicMaterial()});
  londonBus(T,m,{text:()=>[0,0,1,1]});
  m.root.updateMatrixWorld(true);
  for(const side of [-1,1]){
    const ray=new T.Raycaster();
    ray.ray.direction.set(0,0,-side);
    for(const x of [-4.88,-3.33,-1.78,-.23,1.32,2.85,3.32,4.27,5.10]){
      ray.ray.origin.set(x,2.124,side*2);
      const hits=ray.intersectObject(m.root,true);
      const windows=hits.filter(h=>h.object.material.transparent&&h.point.z*side>0);
      const panel=hits.find(h=>h.object.material===paint);
      assert.equal(windows.length,1,`glazing at ${x}, side ${side}`);
      assert.ok(!panel||panel.distance-windows[0].distance>.08,`clearance at ${x}, side ${side}`);
    }
  }
});

test('the mapped bend and downhill profile continue past Anson and Moor Place',()=>{
  for(const [x,z] of [[-256.2,-265.4],[-317.6,-273.1],[-443.3,-296.1]]){
    const [u]=station(x,z),[X,Z]=road(u);
    assert.ok(Math.hypot(X-x,Z-z)<1e-6);
  }
  for(const [u,h] of [[-260,41],[-320,40.3],[-360,39.2],[-400,37.8]]){
    assert.ok(Math.abs(heightAt(...road(u))+50.79-h)<.13);
  }
  for(let u=-230;u> -408;u--)assert.ok(heightAt(...road(u))>heightAt(...road(u-1)));
  for(const [p,name] of [[road(-256,0),'Pembroke Place'],[road(-321,1),'London Road'],
    [gill(0,14),'Lower Gill Street'],[moor(0,23),'Moor Place'],[road(-350,-17),'Monument Place'],
    [road(-367,7),'Windsor Court'],[road(-302,6.7),'Pembroke Studios']]){
    assert.equal(streetName(...p),name);
  }
});

test('London Road stays in the backdrop and Pembroke Place map arrivals stay on campus',()=>{
  const rings=plan.buildings.map(b=>b.rings.map(toPts));
  const clear=(p,playable=false)=>{
    assert.equal(inside([plan.edge],...p),playable,'boundary at '+p);
    assert.ok(!rings.some(r=>inside(r,...p)),'building '+p);
  };
  for(let i=-235;i>=-408;i--)for(const d of [-6.86,0,6.86])clear(road(i,d));
  for(let i=7;i<37;i++){clear(gill(0,i));clear(moor(0,i))}
  for(const [,x,z] of pembrokeStops)clear([x,z],true);
  for(const {side,back,u,from,to} of londonStops){
    assert.ok(u>from&&u<to);clear(road(u,side*back));
    assert.ok(londonMap.some(([p])=>inside([p],...road(u,side*(back-.4)))));
  }
  for(const id of londonIds)assert.equal(plan.buildings.filter(b=>b.id===id).length,1,id);
});

test('the market, double stair, shops and rooflines have finite geometry and usable collisions',()=>{
  const records=plan.buildings.filter(b=>londonIds.includes(b.id)||b.id==='w208567245')
    .map(b=>({...b,rings:b.rings.map(toPts)}));
  const buildings={records,grid:new Grid(16)},paint=new T.MeshLambertMaterial(),uv=[0,0,1,1];
  const art=new Proxy({text:()=>uv},{get:(o,k)=>o[k]??uv});
  const mat={paint,panes:paint,decals:paint,soft:paint,timber:paint,brick:paint,art};
  const m=exterior(T,buildings,mat);
  buildLondon(T,m,mat,buildings,heightAt);
  assert.ok(m.root.children.length>=7);
  for(const {geometry:g} of m.root.children){
    for(const v of Object.values(g.attributes))assert.ok(v.array.every(Number.isFinite));
    assert.ok(g.index.array.every(i=>i<g.attributes.position.count));
  }
  const at=(u,d)=>{
    const [x,z]=road(u,d),y=heightAt(x,z);
    return buildings.grid.at(x,z).filter(b=>b.base<=y+.5&&b.top>=y+.5&&inside(b.rings,x,z));
  };
  assert.ok(at(-397.8,-16.6).length);
  for(const u of [-305.8,-330.4])for(let d=-9;d<8;d+=.25)assert.equal(at(u,d).length,0);
  const r=records.find(b=>b.id==='w1178122531').rings[0],f=line(r[1],r[0]),x=f.len/2;
  const base=heightAt(...f.xy(x,0));
  for(const k of [-1,1])for(let j=0;j<9;j++){
    const p=f.xy(x+k*(3.64-(j+.5)*2.28/9),1.11);
    assert.ok(Math.abs(buildings.gillFloor(...p)-base-(j+1)*.164)<.001);
  }
  for(const [id,h] of [['w596647462',20.38],['w270881018',19.46]]){
    const b=records.find(b=>b.id===id),f=line(...b.rings[0].slice(0,2));
    assert.ok(Math.abs(b.top-heightAt(...f.xy(f.len/2,0))-h)<.01);
  }
});
