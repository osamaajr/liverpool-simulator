// Distances run downhill from the Dover bend, positive offsets towards
// Sherrington. Blend the last few metres into Pembroke's angled bellmouth.
import {ashtonRoad as axis} from './ashton-plan.js';
import {gate} from './ashton-planting.js';
import {line} from './exterior.js';
export const approach=line(axis.xy(axis.len,0),[46.6,-230.5]),join=12.21;
export const mouth=axis.len+join;
export function street(u,d){
  if(u<=axis.len)return axis.xy(u,d);
  const [x,z]=axis.xy(axis.len,d),t=(u-axis.len)/(mouth-axis.len);
  const [X,Z]=approach.xy(join,d);
  return [x+(X-x)*t,z+(Z-z)*t];
}
export const path=(a,b,d)=>a<axis.len&&b>axis.len?
  [street(a,d),street(axis.len,d),street(b,d)]:[street(a,d),street(b,d)];
export const band=(a,b,l,r)=>[...path(a,b,l),...path(a,b,r).reverse()];

// Aerial photographs show the noses pointing up the hill. The wide
// spaces and the shared transfer strip stop before the entrance posts.
export const rowStart=17.65,rowPitch=3.315,depth=4.66,near=6.69-depth,slant=.91;
export const bay=(i,d)=>street(rowStart+i*rowPitch-slant*d,near+d);
export const count=16,accessStart=count+.44,accessEnd=accessStart+2.71;
export const apron=[bay(0,0),bay(accessEnd,0),bay(accessEnd,depth),bay(0,depth)];
export const fleet=[0,1,3,4,5,6,8,9,10,11,13,14,15].map((i,j)=>[
  ...bay(i+.5,depth/2),axis.angle-Math.PI/2-Math.atan(slant)+(i%4===1?Math.PI:0),
  [7,2,0,1,3,5,6,3,4,5,0,3,1][j],j%3!==2
]);
export const crossingU=104.41;
export const layby=[street(118.8,3.53),...path(120.81,130.08,5.62),street(132.16,3.53)];
export const ashtonStreetMap=[
  [band(10,mouth,-3.53,3.53),'#fffffb'],[apron,'#b9b7b0'],[layby,'#c2c1bc'],
  [band(8,gate[0],-11.35,-9.37),'#82a579'],[band(gate[1],42,-11.35,-9.37),'#82a579'],
  [band(107.13,111.07,.41,1.2),'#a59e94'],[band(102.84,105.98,-3.53,3.53),'#d7d4c6']
];
