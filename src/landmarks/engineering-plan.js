import {line} from './exterior.js';

export const brodieEast=line([-79.3,-11.9],[-76.5,-44.2]);
export const entryCentre=20.92,canopyReach=2.16;
// Cluster the small crowns within the pale gravel, off the grey paths.
export const courtPlanting=[[-45.68,-70.64,2,.68,.78],[-49.19,-71.54,2,.78,.86],
  [-46.33,-73.59,2,.66,.81],[-50.13,-74.15,2,.71,.87]];
// World coordinates, metres. The glass link spans the gap above head height.
// Use these same ground outlines for the minimap, walls and player collisions.
export const thompsonGround=[-36.9,-36,-35.8,-40.2,-32.1,-41.4,-30.4,-62.9,-28,-62.7,-17.3,-61.9,-15.1,-61.7,-16.6,-39.7,-6.4,-40.6,-6.8,-43.7,-2.7,-44.1,-.6,-25.9,-35.4,-22.8];
export const whelan=[[-41.5,-37.7],[-40.1,-22.5],[-55.9,-21.3],[-60.5,-19.7],
  [-65.9,-20.4],[-69.32,-22.82],[-71.8,-25.9],[-72.5,-30.3],[-71.4,-34],
  [-71.9,-38.8],[-70.5,-39],[-72.5,-56.8],[-55.8,-58.2],[-54,-39.9],[-51.8,-37]];
export const arch=[[-40.1,-22.5],[-35.4,-22.8]];
export const labParking=line([-43.99,-5.25],[-60.63,-4.98]);
// The transfer aisle at each building extends beyond the backs of the cars.
export const engineeringCars=[
  [-75.98,-14.18,.088,1],[-64.19,-7.37,-.014,2],
  ...[0,2.91,5.82,13.72].map((x,j)=>[...labParking.xy(x+1.455,2.38),labParking.angle+(j%2?-1:1)*Math.PI/2,[3,1,0,4][j]])
];
export const yard=[[-96,-45.9],[-76.5,-44.2],[-72,-43.7],[-70.25,-65.6],[-97.2,-68.2]];
export const approach=[[-112.4,-14.83],[-79.3,-11.9],[-76.5,-44.2],[-71.8,-45],
  [-70,-31],[-61.9,-24.2],[-39.8,-24],[-34.6,-23],[-35.8,-4],[-111.55,-2.7]];

// The paved space opens out behind the Active Learning Laboratory.
export const workshopCourt=[[-114.46,-4.97],[-110.76,-2.06],[-109.95,3.03],[-79.7,13.8],
  [-58.48,12.66],[-58.13,19.36],[-48.16,18.41],[-43.95,25.52],[-41.99,39.04],
  [-84.09,45.88],[-85.49,33.62],[-146.92,40.72],[-148.21,29.13],[-119.06,26.04],
  [-116.53,24.54],[-115.83,19.84]];
export const workshopRow=line([-144.51,39.97],[-116.3,36.73]);
for(const [j,colour] of [[0,1],[2,3],[3,5],[5,0],[6,6],[9,1]]){
  engineeringCars.push([...workshopRow.xy((j+.5)*2.64,-3.05),workshopRow.angle+Math.PI/2+(j%2)*Math.PI,colour]);
}
