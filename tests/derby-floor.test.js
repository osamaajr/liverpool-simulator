import test from 'node:test';
import assert from 'node:assert/strict';
import {Raycaster,Vector3} from 'three';
import data from '../data/liverpool.json' with {type:'json'};
import {campusFloor} from '../src/landscape.js';
import {makeHeightField} from '../src/terrain.js';
import {ashtonGrade} from '../src/landmarks/ashton-grade.js';
import {derby} from '../src/landmarks/west-derby-plan.js';
import {walkCuts} from '../src/landmarks/chatham-plan.js';
import {cuts} from '../src/landmarks/mount-pleasant.js';
import {peachCuts} from '../src/landmarks/peach-plan.js';
import {alsopCut} from '../src/landmarks/alsop-passage.js';
import {bankCut} from '../src/landmarks/precinct-plan.js';

test('only the graded floor reaches the Royal bus bays and both footways',()=>{
  const hill=ashtonGrade(),field={...makeHeightField(data.terrain),hill,heightAt:hill.heightAt};
  const floor=campusFloor(null,field,[bankCut,...cuts,alsopCut,...peachCuts,...walkCuts]);
  const ray=new Raycaster(new Vector3(),new Vector3(0,-1,0));
  for(const u of [139,151,158,166,175,184,191])for(const d of [-7,-4,0,4,7]){
    const [x,z]=derby(u,d);
    ray.ray.origin.set(x,10,z);
    const hits=ray.intersectObject(floor,false);
    assert.equal(hits.length,1,`floor layers at station ${u}, offset ${d}`);
    assert.ok(Math.abs(hits[0].point.y-hill.heightAt(x,z))<.001);
  }
});
