// OSM way 264210359 ends beside the break in the island. East is +x,
// south is +z. The car row and kerbs follow the same fall as Ashton Street.
import {ashtonRoad,westKerb} from './ashton-plan.js';
import {line} from './exterior.js';

export const along=(x,d=0)=>[x,-83.65+.089*x+d];
export const tangent=10;
const cubic=([a,b],[c,d],[e,f],[g,h])=>Array.from({length:33},(_,i)=>{
  const t=i/32,s=1-t;
  return [s**3*a+3*s*s*t*c+3*s*t*t*e+t**3*g,s**3*b+3*s*s*t*d+3*s*t*t*f+t**3*h];
});
export const outer=cubic(along(35,-3.02),[44.05,-82.83],[52.46,-85.19],ashtonRoad.xy(tangent,-westKerb+.11));
export const inner=cubic(along(35,3.04),[44.18,-76.71],[53.05,-83.66],[53.81,-73.24]);
export const crossing=line(outer[16],inner[20]);
export const stripes=Array.from({length:7},(_,i)=>.58+i*.824);
export const bollards=[
  [45.1,-85.72],[49.14,-88.33],[51.32,-77.09],[47.38,-78.56],
  [31.68,-77.39],[34.17,-77.21],[31.82,-85.06],[34.71,-84.89],
  [7.47,-86.95],[15.85,-85.73],[54.04,-63.42],[62.02,-63.99]
];
export const lane=line([13.07,-64.12],[57.88,-68.27]);
export const serviceWall=[[-5.28,-73.28],[10.21,-72.03],[29.1,-70.38],[51.62,-71.58]];
// The small plot behind the wall narrows towards the Johnston entrance.
// Leave the loading lane open at its eastern end.
export const serviceGrass=[[5.51,-72.12],[11.58,-71.64],[11.17,-67.83],[9.4,-64.82],[7.64,-64.71]];
export const serviceStore=line([-2.81,-67.97],[3.97,-68.58]);
export const storeDepth=3.053;
export const storeOutline=[[0,0],[serviceStore.len,0],[serviceStore.len,storeDepth],[0,storeDepth]]
  .map(([u,v])=>serviceStore.xy(u,v));
export const workBay=[[-13.02,-68.47],[-9.97,-68.13],[-9.76,-63.37],[-9.07,-62.49],
  [-9.47,-59.66],[-12.24,-59.97],[-12.09,-61.79],[-13.43,-62.1]];
export const island=[
  [34.58,-77.07],[39.02,-76.8],[45.98,-78.12],[48.74,-78.24],
  [50.38,-77.79],[51.52,-76.78],[52.02,-75.3],[52.08,-73.54],
  [34.49,-72.65]
];
export const pocket=[along(27.79,3.28),along(31.27,3.28),[31.16,-72.45],[27.63,-72.37]];
// The main laboratory outline ends at the shared wall. The museum
// and the low eastern annexe project north from that wall.
export const museum=[[-28,-62.7],[-26.9,-75.9],[-16.34,-75.07],[-17.3,-61.9]];
export const annexe=[museum[3],museum[2],[-5.2,-74.2],[-5.7,-68.7],[-13.18,-69.17],[-13.71,-61.58],[-15.1,-61.7]];
// From the hedge on Dover to the flagged path to Veterinary Science.
export const museumLawn=[[-36.78,-75.93],[-27.35,-75.16],[-28.05,-66.21],[-37.11,-66.98]];
// The grey entrance flags extend across the first two laboratory bays.
// One through walk shares its east edge with both lawns.
export const labLawn=[[-38.51,-53.55],[-33.72,-53.16],[-34.66,-41.93],[-37.47,-41.84]];
// Keep the Dover crossing and arch fixed. The wide central flags run
// continuously through the two aprons, with a grey cross-path to the lab.
export const passageWalk=[
  [-40.87,-84.24],[-41.99,-76.35],[-41.88,-66.48],[-41.76,-61.89],[-41.26,-53.78],
  [-40.23,-41.99],[-40.42,-36.14],[-39.47,-21.27],
  [-35.97,-21.51],[-36.96,-36.34],[-37.47,-41.84],[-37.32,-53.55],[-37.7,-61.68],
  [-37.79,-66.8],[-37.96,-76.03],[-37.26,-83.92]
];
export const crossWalk=[[-55.21,-68.18],[-28.06,-66.03],[-28.21,-64.18],[-55.36,-66.33]];
export const westLawn=[[-52.88,-53.92],[-41.26,-53.78],[-40.23,-41.99],[-51.62,-41.03]];
export const treeCourt=[[-52.45,-75.94],[-42.86,-75.1],[-42.65,-67.8],[-52.93,-68.71]];
export const runner=[-46.13,-59.6];
export const gravelCourt=[[-53,-66.4],[-40,-65.3],[-39.34,-54.42],
  ...cubic([-41.35,-54.43],[-45.32,-53.88],[-49.87,-53.32],[-50.48,-57.71]),
  ...cubic([-50.48,-57.72],[-50.81,-60.33],[-49.31,-63.49],[-53,-65.7])];
export const museumApron=[[-38.79,-74.31],
  ...cubic([-36.64,-73.91],[-33.33,-75.77],[-28.73,-72.27],[-30.09,-69.41]),
  ...cubic([-30.1,-69.39],[-31.04,-67.28],[-32.33,-67.19],[-30.85,-64.94]),
  ...cubic([-30.86,-64.92],[-29.95,-62.36],[-32.08,-62.69],[-33.26,-61.02]),
  ...cubic([-33.27,-61],[-34.24,-59.39],[-36.62,-59.73],[-37.66,-56.76])];
// Narrow gravel and planted islands on either side of the central walk.
export const drifts=[
  [[-37.87,-75.77],[-35.32,-75.55],...cubic([-35.26,-75.5],[-37.86,-72.54],[-32.85,-70.34],[-35.34,-67.22]),[-37.78,-66.96]],
  [[-37.67,-64.73],...cubic([-35.27,-64.59],[-36.59,-63.12],[-34.64,-61.88],[-37.46,-59.18])],
  [[-41.91,-65.13],...cubic([-43.79,-65.26],[-45.28,-62.92],[-41.79,-61.65],[-43.33,-59.63]),
    ...cubic([-43.32,-59.61],[-44.2,-58.63],[-42.61,-56.42],[-41.49,-56.85])]
];
export const museumSign=[-35.91,-67.72];
export const garden=[
  [23.22,-89.98],[37.85,-88.59],[38.34,-92.53],[40.38,-92.31],
  [40.35,-95.6],[47.53,-95.01],[47.59,-92.38],[46.7,-89.84],
  [45.18,-88.19],[42.84,-86.86],[39.52,-86.23],[36.48,-86.16],[23.12,-87.41]
];
export const trees=[
  [29.64,-74.46],[36.89,-74.62],[41.89,-75.03],[47.63,-75.37],
  [25.91,-88.75],[32.31,-88.13],[39.76,-87.91],[43.96,-90.37]
];
export const directory=[52.22,-72.68,-.09];
export const pitch=2.57,bays=20;
export const bay=(i,d)=>along(27.56+(i-bays)*pitch-.089*d,3.04+d);
export const cars=[0,1,3,4,5,6,7,8,10,11,12,13,14,15,17,18,19].map((i,j)=>
  [...bay(i+.5,2.49),Math.PI/2-.0888+(i%4?0:Math.PI),[1,7,3,0,6,2,5,8,2,1,5,6,0,3,1,4,0][j]]);
export const paving={k:'paving',rings:[[-39.5,-93.2,17,-89,20.6,-94.4,40,-97.9,63,-88,69,-63,
  51,-58.7,35,-59,12,-55,7,-55,-9,-45,-17,-45,-18,-65,-27,-65,-31,-35,-55,-35,
  -58,-59,-66,-68,-55,-82,-41.3,-83.9]]};

const road=ashtonRoad.xy;
export const carriageway=[along(-41.3,-3.02),...outer,road(tangent,3.53),road(-18.65,3.53),
  road(-18.65,-3.48),...inner.slice().reverse(),along(-41.3,3.04)];
export const serviceLane=[[10.41,-59.31],[10.38,-68.41],[27.46,-69.52],road(-12.75,-3.52),road(-18.63,-3.5),
  [36.86,-65.31],[14.62,-63.46],[15.36,-57.39],[11.04,-57.12]];
export const parking=[bay(0,0),bay(bays,0),bay(bays,5.01),bay(0,5.01)];
export const doverMap=[[carriageway,'#fffffb'],[serviceLane,'#fffdf1'],[parking,'#c0bcb5'],
  [serviceGrass,'#92a76e'],[storeOutline,'#536d70'],[workBay,'#c4b8a0'],
  [museumLawn,'#89aa70'],[labLawn,'#89aa70'],[garden,'#88ad83'],[island,'#88ad83'],[pocket,'#88ad83'],
  [westLawn,'#89aa70'],[treeCourt,'#e8dfc7'],[gravelCourt,'#dbbb8e'],[museumApron,'#dbbb8e'],
  ...drifts.map(ring=>[ring,'#869560']),[crossWalk,'#b5b5b6'],[passageWalk,'#f9ead7']];
