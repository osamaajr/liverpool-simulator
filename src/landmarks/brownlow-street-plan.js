// Brownlow Street, north of the Quadrangle. z is the centreline station,
// east is the perpendicular offset in metres. Keep the Pembroke and Dover
// junctions on the mapped centreline even where the parking aisle widens.
const slope=17.3/215.6;
export const bearing=-Math.atan(slope);
export const at=(z,east=0)=>[-99.1-(z+248.2)*slope+east*Math.cos(bearing),z-east*Math.sin(bearing)];
export const span=(a,b,l,r)=>[at(a,l),at(a,r),at(b,r),at(b,l)];
export const wardDrive=[[-100.3,-136.8],[-89.6,-136],[-92.4,-99],[-103,-99.8]];
export const labs=[[-155,-105.4],[-121.3,-101.8],at(-101,-1),at(-86,-1),[-124,-82.3],[-155,-84.6]];
export const service=[[-157.8,-130.5],[-138.3,-128.8],[-137.3,-140.9],[-134.8,-140.8],[-139.5,-103.6],
  [-159.9,-104.88]];
export const westExit=[[-161.98,-106.12],[-148,-104.9],[-153.9,-83.95],[-165.5,-88.1],[-165.5,-80.1],
  [-174.3,-80.1],[-177.88,-93.11],[-182.23,-96.24],[-181.43,-101.26]];
export const lowerLane=[[-174.13,-18.35],[-160.4,-16.53],[-129.81,-13.68],
  [-119.71,-12.89],[-118.73,-4.51],[-159.62,-8.14],[-173.6,-10.49]];
export const southTurn=[[-126.14,-12.21],[-111.65,-8.11],[-114.31,3.21],[-116.34,26.49],[-130.47,24.38],[-129.52,15.94]];
export const link=[[-168.6,-188.8],[-112,-184.3],at(-184),at(-178),[-116.1,-177.7],[-155.5,-178.4],[-169,-182.9]];
// [first centre, pitch, lateral centre, diagonal offset, occupancy].
// Negative entries leave the bay vacant. The spaces south of Dover
// are marked off from the open visitor car park.
export const rows=[
  [-205.5,3.52,-5.21,1,[-1,-1,-1,6,2,3]],
  [-182.4,2.57,5.55,0,[2,5,1,-1,0,7,6,8,-1,3,2]],
  [-176,2.55,-5.13,0,[7,4,3,2,-1,-1,1,5,0,7,3]],
  [-144.5,2.54,-5.13,0,[6,5,-1,0,1,-1]],
  [-121.8,2.54,-5.13,0,[8,2,6,3,-1,0,5,7,1]],
  [-81.4,2.53,-5.14,0,Array(21).fill(-1)]
];
export const brownlowCars=rows.flatMap(([start,pitch,d,diagonal,cars])=>cars.flatMap((v,i)=>
  v<0?[]:[[...at(start+i*pitch,d),bearing-Math.atan(diagonal)+(i%3?Math.PI:0),v]]));
brownlowCars.push([-132.4,-100,-.10,4],[-124.8,-99.28,3.04,3],
  [-160.4,-97.78,-.095,1],[-166.44,-98.24,3.06,6],[-161.87,-92.23,3.04,4],
  [-143.48,-114.72,1.486,3],[-143.03,-121.27,1.486,2],[-159.46,-187.03,3.07,1],
  ...[0,1,2,4,7,8].map((i,j)=>[-124.43-i*.172,-4.97+2.61*i,-.06+(j%2?Math.PI:0),[7,4,6,3,5,2][j]]));
export const driveCars=[[-93.06,-109.92,1.49,5]];
export const brownlowLots=new Map([[126985273,brownlowCars],[264210355,driveCars]]);
export const brownlowTrees=[
  [-140.7,5.42,1.12,1.29],[-124.1,5.25,1.34,1.56],[-118.7,5.34,1.11,1.36],[-104.6,5.34,1.28,1.44]
].map(([z,d,w,h])=>[...at(z,d),0,w,h]);
brownlowTrees.push([-171.14,-23.37,0,1.15,1.23],[-176.34,-24.19,0,1.24,1.3],
  [-164,-21.01,0,1.16,1.1],[-171.51,-6.32,0,1.33,1.27],[-166.23,-4.13,0,1.41,1.45],
  [-158.3,-2.26,0,1.38,1.27],[-149.62,.09,0,1.34,1.36],[-139.71,1.48,0,1.34,1.23],
  [-165.38,-178.35,0,1.44,1.45],[-171.64,-169.08,0,1.36,1.54],
  [-169.26,-176.65,0,1.32,1.47],[-151.94,-125.19,0,1.04,1.32],[-68.17,-185.42,0,.74,.84],[-62.82,-179.3,0,.71,.95],[-63.21,-168.32,0,.92,1.04],
  [-68.9,-162,0,.9,1.07],[-76.4,-192.46,0,.94,.98]);
export const brownlowMap=[
  [span(-239.8,-11,-7.6,4.8),'#e7e3d8'],[span(-187,-154,4.8,8),'#e7e3d8'],
  [southTurn,'#d6d3ca'],[westExit,'#d6d3ca'],[lowerLane,'#dbd9d3'],[service,'#d5d0c6'],[wardDrive,'#d6d3ca'],[labs,'#e5e2da'],[link,'#dedbd2'],
  [span(-239.8,-10,-2.87,2.87),'#faf9f4'],[span(-228.3,-222.2,-.83,.09),'#aaa59d'],
  [span(-217.82,-215.55,-2.83,2.85),'#d5cfc3']
];
