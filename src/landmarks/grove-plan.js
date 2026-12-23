import {line} from './exterior.js';

// Campus metres, east / south. The kerbs and the car-park axis diverge
// slightly. Keep the westward dog-leg independent of both parking rows.
export const groveX=z=>330.1-(z-466.21)*.0876;
export const onGrove=(z,d=0)=>[groveX(z)+d,z];
export const parkOutline=[[316.38,523.28],[285.92,520.65],[287.62,505.78],
  [302.94,494.81],[304.85,472.89],[320.28,473.86]];
export const pathWest=[[300.65,467.18],[298.73,492.37],[283.23,504.47],[281.55,523.74]];
export const pathEast=[[306.94,468.26],[305.58,471.91],[304.46,474.73],
  [302.86,494.69],[287.04,506.9],[285.43,524.05]];
export const libraryPath=[...pathWest,...pathEast.slice().reverse()];
export const lawn=[[271.05,464.33],[277.12,464.98],[289,469.31],[300.44,470.89],
  ...pathWest.slice(1,3),[281.83,520.31],[242.76,516.59],[243.44,509.56],[267.34,511.61]];
export const garden=[[239.6,424],[269.4,426.52],[267.64,447.44],[237.91,444.96]];
export const delivery=[[231.91,447.39],[276.72,451.04],[291,457.58],[314.83,461.53],
  [323.02,461.86],[324.36,461.77],[325.36,461.26],[326.22,460.22],[327,458.86],
  [326,473.24],[325.17,471.56],[324,470.32],[322.42,469.71],[318.31,469.3],
  [317.07,469.65],[316.05,470.53],[315.32,474.22],[308.17,474],[308.46,470.51],
  [307.62,469.11],[306.55,468.41],[288.82,465.51],[274.77,457.26],[231.91,453.67]];
export const footway=[[308.51,412.51],[319.63,413.13],[315.76,459.28],[322,460.1],
  [321,472.66],[304.46,473.96],[301.14,471.82],[289.07,470.13],[271.09,464.1],
  [231.68,462],[232.8,446.37],[278.1,449.24],[285.72,449.8],[286.14,454.78],[304.02,456.06]];
export const inGrove=(x,z)=>(x>231&&x<groveX(z)+13&&z>419&&z<524)||
  (z>398&&z<560&&x>groveX(z)-24&&x<groveX(z)+12);
export const grovePaving=[footway,libraryPath,garden,delivery,[[229,419],[280,419],[280,450],[229,448]],
  [onGrove(400,-9),onGrove(400,9),onGrove(560,9),onGrove(560,-9)]]
  .map(p=>({k:'paving',rings:[p.flat()]}));
export const groveMap=[[footway,'#fffdf1'],[lawn,'#88ad83'],[parkOutline,'#c4c5bf'],
  [garden,'#88ad83'],[delivery,'#fffffb'],[libraryPath,'#fffdf1']];

// Explicit bays keep the diagonal aisle and both ticket islands clear.
// Each array runs along the back edge of the bays. Local +Z faces the aisle.
export const rows=[
  [[319.94,474.2],[316.08,522.24],[2,6,1,-1,7,8,3,6,-1,2,4,1,5,-1,7,0,8,3,-1]],
  [[286.49,519.98],[287.55,507.22],[1,0,-1,3,5]],
  [[301.15,521.39],[302.29,507.1],[2,-1,6,5,3]],
  [[300.7,507.4],[299.48,521.26],[-1,2,1,8,7]]
].map(([a,b,cars])=>{
  const frame=line(a,b);
  return {frame,cars,span:frame.len/cars.length};
});
export const badge=line([303.35,491.71],[304.43,479]);
export const streetBays=[407,413,419,448,454,488,494,500,506,512,535,541,547];
export const groveCars=rows.flatMap(({frame,cars,span})=>cars.flatMap((type,i)=>type<0?[]:
  [[...frame.xy((i+.5)*span,2.45+(i%3-1)*.1),frame.angle+(i%3?-1:1)*Math.PI/2+(i%4-1.5)*.012,type]]));
groveCars.push([...badge.xy(6.2,2.13),badge.angle+Math.PI/2,6]);
export const streetCars=streetBays.flatMap((z,i)=>[2,3,6,9,11].includes(i)?
  [[...onGrove(z,4.31),-Math.PI/2-.087,[1,4,2,3,0][i%5]]]:[]);

// The two large crowns over the grass are distinct from the avenue on the
// street edge by the bus stops.
export const groveTrees=[
  [285.84,483.94,2.86,1.695],[292.41,476.93,2.18,1.47],[276.17,498.77,2.36,1.82],
  [288.32,492.51,1.52,1.38],[270.79,461.68,1.45,1.5],[241.95,458.93,1.61,1.63],
  [279.14,466,.85,1.06],[321.19,475.49,1.9,1.84],[320.26,485.84,2.29,2.08],
  [319.38,495.7,2.12,1.79],[318.66,504.61,2.21,2.24],[317.81,514.17,2.15,2],
  [317.23,521.19,1.58,1.66],[305.47,471.19,.77,.96],
  ...[407.4,423.6,443.6,454.1,481,498,515.9,539.1,549.5].map((z,i)=>[...onGrove(z,9.91),1.04+i%3*.21,1.37+i%3*.15]),
  [242.46,436.37,1.01,1.21],[264.69,430.21,.82,1.1],[246.71,428.58,.65,.92],
  [260.92,439.1,.61,.78],[273.52,434.24,.84,1.21],[234.12,413.9,.75,1],
  [236.05,395.78,.83,1.11],[360.34,467.49,1.18,1.28],[368.19,472.65,1.06,1.22]
].map(([x,z,w,h])=>[x,z,w>=1.4?3:2,w,h]);
