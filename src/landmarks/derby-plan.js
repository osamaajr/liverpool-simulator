import {inside} from '../geom.js';

// Retained Brownlow Street frontages after the rear laboratories came down.
// Reuse the wall vertices in the works boundary so the clearance, walking
// collision hulls, map and visible shell agree at both returns.
export const derby=[[-128.9,-22.2],[-144.04,-23.56],[-145.81,-39.36],[-145.1,-39.3],
  [-142.6,-70.8],[-125,-69.4]];
export const hartley=[derby[4],[-153,-71.6],[-153.31,-67.9],[-163.39,-68.69],
  [-162.4,-81.8],[-155,-81.2],[-154.7,-84.6],[-124,-82.3],derby[5]];

// Two daylight openings on the Lime Street approach. The strip between
// them carries Great Newton Street and both of its footways.
export const westCut=[[-239.5,-41.6],[-221.45,-34.8],[-220.95,-27.03],[-213.85,-27.43],
  [-199.29,-28.79],[-197.94,-20.1],[-195.91,-2.09],[-238.1,-15.55]];
export const eastCut=[[-185.34,-18.9],[-171.5,-14.6],[-165.2,-15.4],[-162.9,-20.38],
  [-127.63,-8.35],[-129.5,16.8],[-137.3,16.1],[-182.95,2.5]];
export const railCuts=[westCut,eastCut];
export const cableBridge=[[-171.62,-18.3],[-167.78,-19.12],[-162.4,9.47],[-166.68,8.07]];
export const westBridge=[[-217.1,-27.12],[-212.91,-27.39],[-209.68,-6.31],[-213.8,-7.76]];
export const shelf=[eastCut[2],eastCut[3],eastCut[4],[-128,-1.26],[-164.42,-12.5]];
export const trackBed=-17.46;
// A drop from flight lands on a visible surface, including the two
// maintenance spans. The road deck itself stays at street level.
export function railLevel(x,z,y){
  if(x< -240||x> -127||z< -42||z>17||!railCuts.some(r=>inside([r],x,z)))return;
  if((y==null||y>-.6)&&inside([westBridge],x,z))return 0;
  if((y==null||y>-.6)&&inside([cableBridge],x,z))return .66;
  if((y==null||y> -7.6)&&inside([shelf],x,z))return -6.92;
  return trackBed+.18;
}
export const railMap=[...railCuts.map(r=>[r,'#584e48']),[cableBridge,'#aeaaa1'],[westBridge,'#858761']];
export function inDerbyWorks(x,z){
  return x> -241&&x< -127&&z> -42&&z<18 || x> -176&&x< -141&&z> -96&&z<=-42;
}
