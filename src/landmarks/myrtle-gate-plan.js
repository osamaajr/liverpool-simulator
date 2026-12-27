// Projected OSM ways 47122739, 264339729, 967884443 and 184572688.
// Local z runs across the rows. Clear all three rows at the footway, u = 18.9.
import {line} from './exterior.js';
import {greenMap,greenPaving,greenTrees,onGreen} from './rathbone-plan.js';
export const lot=line([120.5,584.4],[167.1,588.7]);
export const entrance=line([73.44,561.19],[111.8,564.2]);
export const gateway=line([181.2,615.7],[191.2,616.6]);
export const chatham=line([164.6,668.1],[159.1,732.9]);
export const eastTerrace='w271429682';
export const houses=[451,452,453,454,458,459,460,461,462,463].map(n=>'w432318'+n);
export const campusExtent=[[36,549],[53,526],[121,530],[146,535],[148,580],[182,586],[186,623],
  [189,635],[247,647],[242,682],[188,680],[177,736],[134,735],[45,695],[36,680]];
export const crossing=18.9,footWidth=3.64;
const left=crossing-footWidth/2,right=crossing+footWidth/2;
export const refuges=[[14.53,left],[right,23.31]];
export const aisles=[[5.06,10.7],[15.54,21.38]];
export const carRows=[
  // Start, centre depth, number of bays, spacing, empty bays, accessible
  [.1,2.53,7,(left-.1)/7,[0,1,3,4,5]],[right,2.53,7,(39.1-right)/7,[1,4,6]],
  [39.1,2.53,2,3.8,[0,1],true],
  [4.13,13.12,4,2.6,[1,3]],[23.31,13.12,8,2.47,[1,3,4,6]],
  [.1,23.91,7,(left-.1)/7,[1,2,3,4,5]],[right,23.91,10,2.585,[0,2,4,5,6,8,9]]
];
export const gateCars=carRows.flatMap(([a,v,n,d,empty],row)=>Array.from({length:n},(_,i)=>
  [...lot.xy(a+d*(i+.5),v),lot.angle+((i+row)%3===1?1:-1)*Math.PI/2,[6,5,7,3,2,8,0,1,4][(i+row*4)%9]]
).filter((_,i)=>!empty.includes(i)));
export const kerbCars=[[-22,7.67,7],[-15.5,7.68,6],[-8.8,7.63,2],[6.1,7.71,5],
  [17.2,7.68,3],[24,7.63,1],[38,7.72,2],[50.8,7.69,0]].map(([u,v,c])=>[...chatham.xy(u,-v),chatham.angle,c]);
export const planting=[
  [118.46,575.8],[117.84,586.7],[117.01,597.5],[115.87,607.6],
  [132.36,576.18],[144.94,577.6],[158.7,614.7],[124,611.9],[164.71,587.48],[170.75,609.39],
  [119.48,612.5],[128.04,613.4],[146.32,615.1],[164.12,616.11],
  [138.6,671.4],[138,679.4],[136,694.6],[145.5,709.3],[189.8,677.9],[187.4,686.6],[186.2,696.4],
  [192.5,708.9],[191.7,718.36],[191.1,731.8],[71.8,690.9],[103.3,691],[117.8,693.2]
].map(([x,z],i)=>z>605&&z<620?[x,z,3,1.8+.18*(i%4),1.86+.13*(i%3)]:[x,z,i%3===1?3:2,1.38+(i%4)*.16,1.65+(i%3)*.21]).concat(greenTrees);
// The south service block is set into the paved apron at the foot of Roxby.
// All local polygons share the parking grid, including the central refuge.
const polygon=points=>points.map(([x,z])=>lot.xy(x,z));
export const lotRect=(u,v,U,V)=>polygon([[u,v],[U,v],[U,V],[u,V]]);
export const tennis=lot.xy(8.26,-5.78);
export const terrace=polygon([[3.88,-11.1],[6.23,-11.1],[6.23,-8.07],[12.76,-8.07],
  [12.76,-5.55],[left,-5.55],[left,-3.16],[3.88,-3.16]]);
export const service=lotRect(3.9,-21.15,10.29,-13.54);
export const apron=polygon([[-6.48,-21.56],[12.47,-21.56],[12.47,-12.7],[left,-12.7],[left,-10.41],
  [.53,-10.41],[-4.59,-14.74],[-6.48,-14.74]]);
export const banks=[lotRect(-4.49,-9.98,3.82,-3.16),lotRect(-4.49,-3.16,left,-.12),
  lotRect(-4.49,0,-.12,26.36),lotRect(6.29,-10.35,left,-8.14),lotRect(12.82,-8.14,left,-5.61),
  ...refuges.map(([u,U])=>lotRect(u,10.7,U,15.54))];
export const walks=[
  ['tar',2.39,[25.6,548.5],[40.7,549.9]],
  ['tar',4.96,[110.74,615.11],[114.52,564.07]],
  ['flag',1.52,[117.58,565.76],[117.91,561.93]],
  ['flag',2.34,[137.6,543.2],[143.8,543.5]],
  ['flag',2.52,[141.7,565.3],[148.9,565.8]],
  ['flag',2.45,[143.4,547.1],[149.1,547.5]],
  ['flag',2.44,[144.6,535.6],[150,536.04]]
];
export function strip(a,b,w,overlap=0){
  const f=line(a,b);
  return [[-overlap,-w/2],[f.len+overlap,-w/2],[f.len+overlap,w/2],[-overlap,w/2]].map(p=>f.xy(...p));
}
export const paths=[
  ...walks.flatMap(([type,w,...p])=>p.slice(1).map((b,i)=>[strip(p[i],b,w,.62),type])),
  [apron,'apron'],[terrace,'terrace'],[lotRect(left,-58,right,33.12),'walk']
];
// Bell mouths on the two sides of the loop. The kerbs and double yellows
// use the same curves as the asphalt, including the island below the Hub.
export const upper=[[46.8,5.59],[47.02,6.8],[47.62,7.74],[48.51,8.4],[49.73,8.74],[54.86,8.74],
  [56.23,8.48],[57.38,7.82],[58.18,6.83],[58.63,5.41],[58.84,3.98],[58.84,-3.4]];
export const lower=[[46.8,21.34],[47.08,19.94],[47.78,18.81],[48.86,18.03],[50.22,17.73],
  [55.06,17.73],[56.32,18.03],[57.4,18.78],[58.27,19.92],[58.85,21.38],[59.27,23.24],[59.27,26.3]];
export const drive=polygon([[0,26.44],[0,0],[46.8,0],...upper,[67.09,-3.4],[67.09,26.3],
  ...lower.slice().reverse(),[46.8,26.44]]);
export const garden=[[74.4,543.9],[120.1,547.1],[118.6,562.3],[73.5,560.9]];
export const frontage=[[36,547.5],[75,550.4],[73.45,561.3],[37,558.5]];
export const precinctMap=[[drive,'#c7c6c2'],...greenMap,...paths.map(([p])=>[p,'#f8f4e8']),
  ...banks.map(p=>[p,'#75946b']),[service,'#425668'],[lotRect(6.89,-6.54,9.63,-5.02),'#297ba5']];
export const masks=[...paths.map(([r])=>r),...greenPaving,frontage,drive,...banks,
  [[170,592],[189,590],[187,624],[175,622],[175.7,604.6],[165,604.2],[147,586.5],[147.7,583],[172,585]],
  strip([180.1,627.4],[170.5,733],19),strip([55,682.2],[134,688.6],12),
  strip([125.4,688.2],[128,654],7),strip([135.5,666.8],[133.7,688.6],3),
  [[138,659],[175,660],[173,670],[137,667]],[[182,664],[244,669],[244,680],[182,675]]
].map(r=>({k:'paving',rings:[r.flat()]}));
export function precinctName(x,z){
  if(x<26||x>193||z<528||z>734)return;
  if(x>124&&x<138&&z>575&&z<583)return 'Roxby · Table Tennis';
  if(onGreen(x,z))return 'Eleanor Rathbone Green';
  if(z>632&&Math.abs(x-180.1+.091*(z-627.4))<8.65||z>587&&z<622&&x>177&&x<188)return 'Chatham Street';
  if(x>53&&x<136&&Math.abs(z-682.2-(x-55.4)*.082)<5)return 'Bedford Close';
  if(x>=118&&x<177&&z>584.4+.092*(x-120.5)&&z<610.3+.092*(x-118))return 'Chatham Street Car Park';
  if(x>36&&x<118&&z>544&&z<612)return 'Eleanor Rathbone Building';
}
