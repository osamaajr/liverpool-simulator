import {readFileSync} from 'node:fs';
import {openPassages} from '../src/streets.js';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {pavements,offsetLine} from '../src/pavements.js';
import {campusFootways,mappedStreets} from '../src/footways.js';
import {crossing} from '../src/landmarks/oxford-plan.js';
import {streetPoint,eastFlare} from '../src/landmarks/pleasant-road.js';
import {at} from '../src/landmarks/brownlow-street-plan.js';
import {inside} from '../src/geom.js';
import {vernonStreet,vernonPads} from '../src/landmarks/vernon-road.js';
import {crossings,north,west,east,hotel} from '../src/landmarks/lowhill-plan.js';
import {ashtonGrade} from '../src/landmarks/ashton-grade.js';
import {vernonRoad,refuges,southKerb,greenKerb} from '../src/landmarks/vernon-plan.js';

const edge=[[-50,-50],[50,-50],[50,50],[-50,50]];
const road={name:'Test Road',k:'road',w:8,p:[-28,0,-12,0,27,0]};

test('Kerb profile follows the terrain on both sides and eases into dropped ends',()=>{
  const grade=(x,z)=>.04*x-.03*z-3;
  const walks=pavements(grade);
  for(const side of [-1,1]){
    walks.add([[0,0],[10,0],[14,0]],side,{road:0,rise:.11,width:2.5});
    const height=(x,z)=>walks.level(x,z,grade(x,z))-grade(x,z);
    assert.ok(height(6,side*.52)>.105&&height(6,side*.52)<.13);
    assert.ok(height(6,side*2.41)<.04);
    assert.equal(height(6,side*3),0);
    assert.ok(height(.5,side*.5)<height(1.1,side*.5));
    assert.equal(height(0,side*.5),0);
    assert.equal(walks.level(6,side*.5,1.2),1.2);
  }
});

test('A turn shares a mitre and a continuous pavement through the road node',()=>{
  const pts=[[-20,0],[0,0],[18,6]];
  const walks=pavements(()=>0);
  mappedStreets({edge,paths:[{...road,p:pts.flat()}]},walks);
  for(const side of [-1,1]){
    const [x,z]=offsetLine(pts,side*4.8)[1];
    for(let i=-5;i<=5;i++)assert.ok(walks.level(x+i*.1,z,0)>.085);
  }
});

test('Side streets interrupt the kerb and paint, footpaths drop only the kerb',()=>{
  const paths=[road,{name:'Side',k:'road',w:6,p:[0,0,0,24]},
    {k:'path',w:2.4,p:[16,-4,16,-20]}];
  const walks=pavements(()=>0),paint=[];
  mappedStreets({edge,paths},{...walks,stripe:(points,width)=>paint.push({points,width})});
  assert.ok(walks.level(-12,4.7,0)>.1);
  assert.equal(walks.level(0,4.7,0),0);
  assert.equal(walks.level(16,-4.7,0),0);
  assert.ok(walks.level(0,-4.7,0)>.1);
  const edgeLines=paint.filter(({width})=>width<.09).flatMap(({points})=>points);
  assert.ok(edgeLines.some(([x,z])=>Math.abs(x-16)<.5&&z<0));
  assert.ok(edgeLines.every(([x,z])=>Math.abs(x)>3||z<0));
  const dashes=paint.filter(({width})=>width===.1).map(({points})=>[points[0][0],points.at(-1)[0]]);
  assert.deepEqual(dashes.slice(0,4),[[-25,-23],[-19,-17],[-13,-12],[-12,-11]]);
  assert.ok(dashes.every(([a,b])=>a>=3||b<=-3));
});

test('Oxford crossing, Guild bus flare and Jane Herdman stair approach keep their clearances',()=>{
  const walks=pavements(()=>0);
  campusFootways({paths:[],edge},walks);
  const h=pt=>walks.level(...pt,0);
  for(const s of [-1,1]){
    assert.ok(h(crossing.xy(-12,s*5.65))>.1);
    assert.equal(h(crossing.xy(0,s*5.65)),0);
    assert.equal(h(crossing.xy(12,s*3.8)),0);
  }
  assert.ok(h(streetPoint(12,-4.7-eastFlare(12)))>.12);
  assert.equal(h(streetPoint(12,-4.36)),0);
  assert.equal(h(at(-162.5,-8.1)),0);
  assert.ok(h(at(-168,-8.1))>.1);
});

test('Inside bends retain upward faces throughout the mapped network',()=>{
  // Exercise the actual triangle indices, without requiring a canvas in Node.
  const walks=pavements(()=>0);
  campusFootways(openPassages(JSON.parse(readFileSync('data/liverpool.json','utf8'))),walks);
  for(const side of [-1,1]){
    assert.equal(walks.level(...streetPoint(-28.84,side*4.9),0),0);
    assert.ok(walks.level(...streetPoint(-22,side*4.9),0)>.1);
  }
  for(const {geometry:g,name} of walks.finish(null).children){
    const pos=g.attributes.position,indices=g.index.array;
    assert.ok(indices.length>0&&pos.array.every(Number.isFinite));
    for(let i=0;i<indices.length;i+=3){
      const a=indices[i],b=indices[i+1],c=indices[i+2];
      const y=(pos.getZ(b)-pos.getZ(a))*(pos.getX(c)-pos.getX(a))
        -(pos.getX(b)-pos.getX(a))*(pos.getZ(c)-pos.getZ(a));
      if(y<-.00001)assert.fail(name+' folds at '+pos.getX(a)+', '+pos.getZ(a));
    }
  }
});

test('Mount Vernon tactile tiles sit entirely on the footway or the island',()=>{
  const skip=()=>{},pads=[];
  vernonStreet({patch:skip,kerb:skip,strip:skip,symbol:skip,cycleBox:skip,mat:{},tactile:p=>pads.push(p)});
  assert.equal(pads.length,4);
  for(const p of pads){
    const {centre:[x,z],angle}=p,c=Math.cos(angle),s=Math.sin(angle);
    for(const u of [-1.56,0,1.56])for(const v of [-.64,0,.64]){
      const point=[x+c*u+s*v,z-s*u+c*v];
      if(vernonPads.includes(p))assert.ok(!inside([vernonRoad],...point));
      else assert.ok(inside(refuges,...point));
    }
  }
});

test('Hillside paving and foot height follow the steep Irvine Street crossing',()=>{
  const {heightAt}=ashtonGrade(),walks=pavements(heightAt);
  const drop=walks.landings(vernonPads.map(p=>p.lip),2.33);
  for(const [path,side] of [[southKerb,1],[greenKerb,-1]])
    walks.add(path,side,{width:2.36,road:.046,base:.059,drop,fitTerrain:true});
  for(const {centre:[x,z],angle} of vernonPads){
    for(let i=-15;i<=15;i++){
      const u=x+i*.1*Math.cos(angle),v=z-i*.1*Math.sin(angle);
      const rise=walks.level(u,v,0)-heightAt(u,v);
      assert.ok(rise>.054&&rise<.061);
    }
  }
  const mesh=walks.finish(null).children.find(m=>m.name.includes('hillside'));
  const p=mesh.geometry.attributes.position;
  assert.ok(p.count>0);
  for(let i=0;i<p.count;i++){
    const y=p.getY(i)-heightAt(p.getX(i),p.getZ(i));
    assert.ok(y>.027&&y<.166);
  }
});

test('Grove Street north crossing has no step at the back of the flags',()=>{
  const {heightAt}=ashtonGrade(),walks=pavements(heightAt);
  const drop=walks.landings(crossings.flat(),2.33);
  for(const edge of [north,west,east,hotel])
    walks.add(edge,[north,east].includes(edge)?-1:1,{width:2.36,road:.046,base:.059,drop,fitTerrain:true});
  const path=[[342.86,-114.22],[349.44,-110.42],[356.32,-100.36],[371.29,-99.77],
    [371.21,-96.4],[384.67,-95.1],[391,-90.3]];
  const height=(x,z)=>walks.level(x,z,heightAt(x,z));
  for(let i=1;i<path.length;i++){
    const [x,z]=path[i-1],[X,Z]=path[i];
    const frames=Math.ceil(Math.hypot(X-x,Z-z)*60/3.45);
    let h=height(x,z);
    for(let j=1;j<=frames;j++){
      const next=height(x+(X-x)*j/frames,z+(Z-z)*j/frames);
      assert.ok(Math.abs(next-h)<.05);
      h=next;
    }
  }
});
