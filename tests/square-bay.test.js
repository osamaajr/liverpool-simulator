import test from 'node:test';
import assert from 'node:assert/strict';
import {endPost,lightColumn,squareScooters,wall} from '../src/landmarks/square-bay.js';

test('Brownlow Hill scooter wheels and grips clear the wall, posts and kerbside walk',()=>{
  const road=Math.atan2(5.2,62.1);
  for(const [x,z,yaw] of squareScooters){
    // Axle centres and handlebar tips in the local frame of scooterFrame().
    for(const [u,v,r] of [[-.456,0,.136],[.456,0,.136],[.228,-.293,.025],[.228,.293,.025]]){
      const X=x+u*Math.cos(yaw)+v*Math.sin(yaw);
      const Z=z-u*Math.sin(yaw)+v*Math.cos(yaw);
      const pavement=(X-50.8)*Math.sin(road)+(Z-50.9)*Math.cos(road)-4.28;
      const at=`Scooter at ${x.toFixed(2)}, ${z.toFixed(2)}`;
      assert.ok(pavement-r>=3,`${at} obstructs the walking route`);
      assert.ok(Math.hypot(X-91,Z-92)-r>wall.radius,`${at} clips the inscription`);
      for(const [px,pz] of [endPost,lightColumn])
        assert.ok(Math.hypot(X-px,Z-pz)>r+.13,`${at} clips a post`);
    }
  }
});
