import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {ashtonGrade} from '../src/landmarks/ashton-grade.js';
import {fitStreet} from '../src/landmarks/fit-street.js';
import {mountFloor} from '../src/landmarks/paddington-mount.js';
import {streetName} from '../src/landmarks/lowhill-plan.js';
import {inside} from '../src/geom.js';

const {heightAt,ring}=ashtonGrade();
test('Grove Street, Low Hill and Mount Vernon follow the measured rises from Brownlow Hill',()=>{
  for(const [x,z,y] of [[361,27,0],[365,-40,1.05],[370,-110,2.35],[375,-155,2.96],
    [379,-200,4.65],[382,-240,6.3],[385,-300,8.5],[418,-100,3.9],[450,-100,5.4],[505,-95,9.1]]){
    assert.ok(inside([ring],x,z));
    assert.ok(Math.abs(heightAt(x,z)-y)<.45,[x,z,heightAt(x,z)]);
  }
  for(const [x,z] of [[312,26],[336,-50],[426,27],[255,0],[278,-74]])
    assert.equal(heightAt(x,z),0);
  assert.equal(streetName(383,-268),'Low Hill');
  assert.equal(streetName(473,-95),'Mount Vernon Road');
  assert.equal(mountFloor(390,-164,heightAt),undefined);
  assert.ok(Math.abs(mountFloor(451,-131,heightAt)-heightAt(451,-131)-4)<.05);
});

test('asphalt and markings stay flush across the old terrain seam and both grid diagonals',()=>{
  const g=new T.PlaneGeometry(93,155).rotateX(-Math.PI/2).translate(373,.06,-75);
  fitStreet(T,g,heightAt);
  const p=g.attributes.position,uv=g.attributes.uv;
  for(let k=0;k<g.index.count;k+=3){
    let x=0,y=0,z=0;
    for(let j=k;j<k+3;j++){
      const i=g.index.getX(j);
      x+=p.getX(i)/3;y+=p.getY(i)/3;z+=p.getZ(i)/3;
      assert.ok(Math.abs(uv.getX(i)-(p.getX(i)-326.5)/93)<1e-5);
    }
    assert.ok(Math.abs(y-.06-heightAt(x,z))<1e-5,[x,z,y]);
  }
});
