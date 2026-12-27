// Metres along and normal to Chatham Street. The through footways meet
// at (67.7,52.4). The apartment courts are separate from the café plaza.
export const vineGrass=[
  [[32.02,25.6],[41.1,25.6],[41.47,47.45],[39.53,47.45],[32.02,37.55]],
  [[58.9,35.12],[86.4,34.72],[86.4,37.25],[71.5,37.5],[71.5,40.7],[58.9,40.7]],
  [[72.4,38.47],[87.7,38.27],[87.83,46.57],[74.65,46.76],[72.4,44.5]],
  [[95.16,38.88],[117.69,38.56],[117.69,39.24],[95.16,39.51]]
];
export const vineResin=[[32.02,37.55],[39.53,47.45],[32.02,47.45]];
export const vineGravel=[
  [[62.57,41.3],[66.86,41.3],[66.86,50.1],[62.57,50.1]]
];
// x, z, width, depth, offset of the trunk from centre, crown and height.
// The avenue trees sit in individual pits in the paving.
export const vineBeds=[
  [35.05,30.46,1.36,3.87,0,.66,.97,1.25],[38.57,36.47,3.61,1.3,.78,0,1.15,1.32],
  [34.42,38.33,1.14,3.84,0,-.84,.47,.65],[36.68,43.3,2.71,1.16,.64,0,.56,.72],
  [34.11,45.27,3.35,1.16,-.74,0,.55,.72],[39.52,45.48,1.17,3.64,0,-.92,.51,.68],
  [64.52,38.85,3.81,1.36,.46,0,.71,.91],[64.92,44.69,1.47,4.01,0,-.86,.67,.87],
  ...[56.8,62.7,68.9,75.14,81.47,87.99].map((z,i)=>[65.05,z,1.46,1.46,0,0,
    [.98,1.13,1.18,1.06,.95,.81][i],[1.14,1.31,1.45,1.23,1.13,1.02][i]]),
  [65.39,94.36,1.8,1.8,0,0,.85,1.12]
];
// The winter aerial resolves one continuous bed and an unobstructed
// western lane in each yard. Individual stems below the canopy are estimates.
export const courtIslands=[
  {bounds:[32.27,58.47,41.37,71.61],trees:[[34.45,61.24,1.28,1.52],[38.9,63.38,1.63,1.83],
    [34.69,67.48,1.49,1.72],[38.7,69.02,1.04,1.38]]},
  {bounds:[99.05,61.81,109.13,71.82],trees:[[101.83,64.14,1.51,1.69],
    [106.4,65.32,1.59,1.84],[103.99,69.47,1.19,1.47]]}
];
// Centre, long dimension, depth, rotation. Roof edges are estimated from
// aerial imagery, independently of the property lines of the tall wings.
export const courtShelters=[
  [23.68,63.98,11.42,3.13,Math.PI/2],
  [36.76,74.19,7.06,3.82,0],[36.76,79.03,7.06,4.49,Math.PI],
  [98.97,76.11,7.81,3.7,0],[105.97,76.11,6.03,3.7,0]
];
export const vineTrees=[
  ...vineBeds.filter(b=>b[6]>=.7).map(([x,z,,,u,v,w,h])=>[x+u,z+v,w>=1.1?3:2,w,h]),
  ...courtIslands.flatMap(b=>b.trees.map(([x,z,w,h])=>[x,z,3,w,h]))
];
// AccessAble specifies different clear widths, reader heights and swings.
// Both leaves are parked open. Negative swing opens towards the public path.
export const vineGates=[
  {left:21.42,right:46.02,z:57.82,opening:29.37,width:1.1,reader:.96,swing:-1},
  {left:90.42,right:94.18,z:53.77,opening:92.1,width:.85,reader:.85,swing:1}
];
function outline(a,b,c,d){return [[a,b],[c,b],[c,d],[a,d]]}
export const vineMap=[
  ...vineGravel.map(p=>[p,'#e1dccd']),...vineGrass.map(p=>[p,'#88ad83']),[vineResin,'#be8574'],
  ...vineBeds.map(([x,z,w,d])=>[outline(x-w/2,z-d/2,x+w/2,z+d/2),'#679364']),
  ...courtIslands.map(({bounds})=>[outline(...bounds),'#73916b']),
  ...courtShelters.map(([x,z,w,d,a])=>{if(a===Math.PI/2)[w,d]=[d,w];
    return [outline(x-w/2,z-d/2,x+w/2,z+d/2),'#7b848b']})
];
