import test from 'node:test';
import assert from 'node:assert/strict';
import {DAY_LENGTHS,SUNRISE,SUNSET,advanceTime,formatTime,phaseName,solarState,campusOccupancy} from '../src/time-of-day.js';

test('a full day takes the chosen play duration and wraps cleanly at midnight',()=>{
  for(const length of DAY_LENGTHS){
    assert.equal(advanceTime(11.25,length*60,length),11.25);
    assert.equal(advanceTime(0,length*15,length),360);
    assert.equal(advanceTime(1439,length/24,length),0);
  }
  assert.equal(formatTime(0),'00:00');
  assert.equal(formatTime(1439.99),'23:59');
  assert.equal(formatTime(SUNRISE),'05:37');
  assert.equal(formatTime(SUNSET),'20:41');
  assert.equal(phaseName(SUNRISE),'Sunrise');
  assert.equal(phaseName(SUNSET),'Sunset');
  assert.equal(phaseName(SUNSET+20),'Blue hour');
  assert.equal(phaseName(0),'Night');
});

test('the May sun rises in the northeast, transits due south and sets in the northwest',()=>{
  const rise=solarState(SUNRISE),set=solarState(SUNSET),noon=solarState(789);
  assert.ok(rise.x>0&&rise.z<0&&set.x<0&&set.z<0);
  assert.ok(Math.abs(rise.y)<.006&&Math.abs(set.y)<.006);
  assert.ok(noon.z>0&&Math.abs(noon.x)<1e-6&&Math.abs(noon.altitude-51.8)<.05);
  assert.equal(rise.dusk,0);
  assert.equal(set.dusk,1);
  assert.ok(rise.twilight>.99&&set.twilight>.99);
  assert.equal(noon.twilight,0);
  assert.equal(noon.lamps,0);
  assert.equal(noon.rooms,0);
  assert.ok(set.rooms>set.lamps&&set.lamps>0);
  assert.equal(solarState(SUNSET+45).lamps,1);
  assert.ok(campusOccupancy(21*60)>campusOccupancy(23*60));
  assert.ok(campusOccupancy(23*60)>.7);
  assert.ok(campusOccupancy(3*60)>.1&&campusOccupancy(3*60)<.3);
});

test('lighting, room occupancy and sky motion stay continuous over a whole day',()=>{
  let last=solarState(1439);
  for(let i=0;i<1440;i++){
    const state=solarState(i);
    for(const k of ['night','twilight','lamps','rooms']){
      assert.ok(state[k]>=0&&state[k]<=1);
      assert.ok(Math.abs(state[k]-last[k])<.04);
    }
    assert.ok(Math.abs(Math.cos(state.rotation)-Math.cos(last.rotation))<.005);
    assert.ok(Math.abs(state.y-last.y)<.004);
    assert.ok(Math.abs(campusOccupancy(i)-campusOccupancy((i+1439)%1440))<.01);
    last=state;
  }
});
