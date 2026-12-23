import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {exterior} from '../src/landmarks/exterior.js';
import {ashtonGrade} from '../src/landmarks/ashton-grade.js';
import {ashtonRoad} from '../src/landmarks/ashton-plan.js';
import {energyFrontage,energyTrees,gate} from '../src/landmarks/ashton-planting.js';

const {heightAt}=ashtonGrade();
const [x0,z0]=ashtonRoad.xy(0,-10.36);
const c=Math.cos(ashtonRoad.angle),s=Math.sin(ashtonRoad.angle);
const local=(x,z)=>[(x-x0)*c-(z-z0)*s,(x-x0)*s+(z-z0)*c];
const paint=new T.MeshBasicMaterial(),shrub=new T.MeshBasicMaterial();
const model=exterior(T,{}, {paint}),paving=[];
// Only geometry is needed here. Skip the browser's canvas painting.
energyFrontage(T,model,{shrub,canvas:()=>({setTransform(){},fillRect(){}}),texture:()=>null},
  heightAt,(a,b,width)=>paving.push([local(...a),local(...b),width]));
const [border,soil,bushes,grasses]=model.root.children;

test('Energy Centre paving leaves the sloping soil uncovered',()=>{
  let area=0;
  for(const [[a,d],[b],w] of paving){
    if(w<.16)continue; // outer trim
    assert.ok(b<=8.00001||a>=41.99999||a>=gate[0]-.00001&&b<=gate[1]+.00001||Math.abs(d)-w/2>=.98499);
    area+=(b-a)*w;
  }
  assert.ok(Math.abs(area-(41*7.82-28*1.97))<1e-5);
  const p=soil.geometry.attributes.position;
  for(let i=0;i<p.count;i++){
    const [u]=local(p.getX(i),p.getZ(i));
    assert.ok(u<=gate[0]+.0001||u>=gate[1]-.0001);
    const lift=p.getY(i)-heightAt(p.getX(i),p.getZ(i));
    assert.ok(Math.abs(lift-.024)<1e-5);
  }
});

test('Ashton Street roots, grass tips and crowns stay inside the stone edging',()=>{
  assert.equal(border.material,paint);
  assert.equal(bushes.material,shrub);
  for(let i=0;i<energyTrees.length;i+=2){
    const [u,d]=local(energyTrees[i],energyTrees[i+1]);
    assert.ok(u<gate[0]||u>gate[1]);
    assert.ok(u>8.6&&u<41.4&&Math.abs(d)<.3);
  }
  for(const mesh of [bushes,grasses]){
    const p=mesh.geometry.attributes.position;
    for(let i=0;i<p.count;i++){
      const [u,d]=local(p.getX(i),p.getZ(i));
      assert.ok(u<gate[0]||u>gate[1]);
      assert.ok(u>8.06&&u<41.94&&Math.abs(d)<.925,mesh.name+' overlaps edging');
    }
  }
});
