// One repeatable early-May day, in Liverpool local time (BST). Minutes may
// be fractional. Only the playing simulation advances the clock.
export const DEFAULT_TIME=14*60,DEFAULT_LENGTH=30;
export const DAY_LENGTHS=[10,30,60,120];
export const SUNRISE=5*60+37,SUNSET=20*60+41;
const noon=(SUNRISE+SUNSET)/2;
const rad=Math.PI/180,lat=53.4065*rad,declination=15.2*rad;
const sinLat=Math.sin(lat),cosLat=Math.cos(lat);
const sinDec=Math.sin(declination),cosDec=Math.cos(declination);

export const wrapTime=t=>t-1440*Math.floor(t/1440);
export function advanceTime(time,seconds,dayLength){
  return wrapTime(time+seconds*24/dayLength);
}
export function formatTime(time){
  const pad=n=>String(Math.floor(n)).padStart(2,'0');
  return pad(time/60)+':'+pad(time%60);
}
export function phaseName(t){
  if(t<SUNRISE-40||t>=SUNSET+41)return 'Night';
  if(t<SUNRISE-10)return 'Dawn';
  if(t<SUNRISE+11)return 'Sunrise';
  if(t<12*60)return 'Morning';
  if(t<13*60)return 'Midday';
  if(t<SUNSET-60)return 'Afternoon';
  if(t<SUNSET-10)return 'Golden hour';
  if(t<SUNSET+11)return 'Sunset';
  return 'Blue hour';
}

function smooth(x,min,max){
  const t=Math.max(0,Math.min(1,(x-min)/(max-min)));
  return t*t*(3-2*t);
}

// Stagger rooms over the evening. A few occupied rooms and security lights
// remain overnight. The sky controls how visible those windows actually are.
export function campusOccupancy(t){
  const hour=t/60;
  if(hour>=5&&hour<20)return .04+.96*smooth(hour,5,8);
  const evening=hour<5?hour+24:hour;
  return 1-.35*smooth(evening,20,22.5)-.5*smooth(evening,22.5,25)-.11*smooth(evening,25,27);
}

// Local hour angle and solar declination, with +X east, +Y up and -Z north.
// The apparent disc is lifted close to the horizon to allow for refraction.
// Reference: gml.noaa.gov/grad/solcalc/solareqns.PDF, 1 May in Liverpool.
export function solarState(t,out={}){
  const angle=(t-noon)*Math.PI/720;
  const meridian=cosDec*Math.cos(angle);
  const y=sinLat*sinDec+cosLat*meridian;
  const altitude=Math.asin(y)/rad;
  out.x=-cosDec*Math.sin(angle);
  out.z=sinLat*meridian-cosLat*sinDec;
  out.y=y+.010*(1-smooth(Math.abs(altitude),1,8));
  out.altitude=altitude;
  out.dusk=smooth(angle,-.4,.4);
  out.rotation=t*Math.PI/720;
  out.night=1-smooth(altitude,-10,7);
  out.twilight=smooth(altitude,-11,-1)*(1-smooth(altitude,0,13));
  out.lamps=1-smooth(altitude,-4,2);
  out.rooms=1-smooth(altitude,-4,8);
  return out;
}
