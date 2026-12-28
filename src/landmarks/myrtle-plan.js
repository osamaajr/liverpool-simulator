// Projected street stations (metres). Distances to the north/south kerb and
// back of footway vary independently, particularly at the inset parking bays.
export const west=[
  [-238,541.4],[-223.6,545.8],[-202,552.4],[-158.7,565.7],[-120.4,577.4],
  [-78.6,590.3],[-40,602.4],[-31.8,604.9]
].map(([x,z])=>[x,z,5.19,5.19,16.6,16.5]);
export const main=[
  [-26.8,613.2,3.65,3.65,9,9],[-16,611.9,3.65,3.65,8.2,9],[-7.9,610.9,3.5,3.45,7.7,8],
  [14.6,612.8,3.45,3.45,7.65,8],[19.4,613.1,3.55,3.43,7.7,8],
  [21,613.25,3.55,5.15,7.7,8],[48,615.2,3.55,5.15,7.7,8],
  [50.3,615.4,3.55,3.55,7.7,8],[60.3,618.7,3.65,3.55,7.8,8],
  [68,619.24,4.56,3.6,7.97,7.25],[110.3,622.2,4.56,3.6,7.99,7.25],[136.6,624.2,4.56,3.6,7.99,7.25],
  [170,626.63,4.56,3.6,7.93,7.2],
  [175.1,627,3.65,3.6,7.5,7.2],[180.1,627.4,3.62,3.85,9,8],
  [191.8,628.1,3.58,3.94,11,14],[194.2,628.25,5.52,3.94,11,14],
  [216.51,629.55,5.52,3.94,11,14],[218.87,629.68,3.58,3.94,11,14],
  [248.3,631.3,3.58,3.94,11,14],[255.2,631.81,3.58,3.94,11,9.2],
  [257.3,631.97,5.45,3.94,11,8],[289.7,634.4,5.45,3.94,11,8],
  [292,634.55,3.9,3.94,11,8],[303.6,635.5,3.9,3.94,11,8],
  [315.4,636,4.55,4.18,10,9],[325.4,635.9,4.8,4.64,10.4,8.2],
  [338.8,635.9,4.6,4.37,10.5,8],[351.8,637.6,3.18,3.18,11,7.5],
  [360.2,639.4,3.13,3.13,12,7],[374.7,641.3,3.15,3.15,9,7],
  [390.6,641,3.1,3.1,11,7],[400.9,641.7,3.1,3.1,11,7],
  [410.5,642.9,3.1,3.1,11,7],[420.6,645,3.1,3.1,13,7],
  [428.7,645.9,3.1,3.1,13,7],[435.8,644.3,3.1,3.1,11,7],
  [442.1,644.2,3.1,3.1,11,7],[449.3,645.9,3.1,3.1,9,7],[452.3,648.7,3.45,3.8,9,7]
];
export const walk=[[454.9,646.4],[465.3,647],[546.7,651.3],[559,653.2],[596.7,656.6],[607.8,658]]
  .map(([x,z])=>[x,z,1.75,1.75,5.9,4.1]);
export const roads=[west,main,walk];
// The foyer steps back beneath the upper-floor curve at the east end.
export const receptionPaving=[[230,613.08],[242.34,613.82],[241.88,620.82],[230,620.04]];
export function section(x,stations=x< -30?west:x>453?walk:main){
  const i=stations.findIndex(p=>p[0]>x),j=i<0?stations.length-1:Math.max(1,i);
  const a=stations[j-1],b=stations[j],t=(x-a[0])/(b[0]-a[0]);
  return a.map((n,k)=>n+(b[k]-n)*t);
}
export const myrtleExtent=[[-241,514],[-26,582],[167,603],[180,617],[298,620],[327,604],[590,594],[641,608],[645,685],[310,678],[199,676],[171,718],[125,708],[46,700],[12,679],[-75,644],[-232,584]];
export function myrtleName(x,z){
  if(z>623&&z<714&&Math.abs(x-bedfordX(z))<5.93)return 'Bedford Street South';
  if(x< -235||x>622||z<522||z>682)return;
  if(x>600&&Math.abs(x-607.8-.28*(z-658))<8.8)return 'Crown Street';
  if(z>637&&Math.abs(x-248.3+.084*(z-631.3))<5.62)return 'Vine Street';
  if(x>59&&x<174&&z>paradeZ(x)-2.9&&z<paradeZ(x)+16.4)return 'Myrtle Parade';
  if(x> -40&&x< -21&&z>619&&z<658)return 'Catharine Street';
  if(x<609&&Math.abs(z-section(x)[1])<(x>453?6.6:9.4))return 'Myrtle Street';
  if(z>612&&Math.abs(x-315.4+.087*(z-636))<8.6)return 'Grove Street';
}
export const paradeZ=x=>632.3+(x-59.3)*7/119.7;
// The on-street parking strip is separate from the private court. The bay
// directly outside Unit 3 ends before the projecting KFC corner.
export const bedfordX=z=>60.3-.084*(z-618.7);
export const kerbRow=Array.from({length:16},(_,i)=>74.2+5.86*i);
export const bayWidth=2.51;
export const bayRows=[[66.48,13,5.66,bayWidth],[152.28,3,-4.81,3.6]];
export const innerRows=[[95.8,5],[111.55,1],[119.7,1],[131.11,1],[139,1],[147.11,2]]
  .map(([a,n])=>[a,n,-4.81,bayWidth]);
export const paradeBays=[...bayRows,...innerRows];
export const bayPoint=(x,v)=>[x-.058*v,paradeZ(x)+v];
const vacant=[[1,4,8,11,12],[0,1],[1],[],[],[0],[],[0]];
// Opposite the halls the private drive is behind the planted verge.
// The angled spaces follow the return to Vine Street, clear of the café.
export const coffeeEdge=x=>640.9+(x-186.2)*4.1/56.6;
export const coffeeLane=[[202.2,section(202.2)[1]+6.12],[205,section(205)[1]+7.16],
  [241.38,section(241.38)[1]+7.16],[244.46,section(244.46)[1]+6.06],[244.12,642.34],
  [242.51,coffeeEdge(242.51)-.87],[205.34,coffeeEdge(205.34)-.87],[201.64,639.57]];
export const coffeeBays=[209.8,213.96,218.12,222.28,226.44,230.6,234.76,238.92];
export const coffeeRow=x=>section(x)[1]+9.31;
export const coffeeTrees=[210.5,219.91,225.31,227.91,234.74,240.66].map(x=>[x,section(x)[1]+6.43]);
export const myrtleCars=[
  ...coffeeBays.flatMap((x,i)=>i===2||i===5?[]:[[x,coffeeRow(x),.592+(i===3||i===7?Math.PI:0),[6,0,0,3,6,3,0,3][i]]]),
  ...paradeBays.flatMap(([a,n,v,w],i)=>Array.from({length:n},(_,j)=>
    [...bayPoint(a+(j+.5)*w,v),(j%4?1:-1)*Math.PI/2-.058,(j*2+3*i)%9]
  ).filter((_,j)=>!vacant[i].includes(j))),
  ...kerbRow.filter((_,i)=>![1,3,4,6,8,13].includes(i)).map((x,i)=>[x,section(x)[1]+2.548,-.073,[7,0,8,1,3,5,2,0,4,3][i]]),
  ...[654,661.5,671,679,691].map((z,i)=>[bedfordX(z)-2.28,z,1.487,[0,5,3,8,7][i]]),
  [26,617.72,-.07,3],[31.9,618.17,-.07,2],[43.4,619,-.07,0],
  [198,623.91,3.08,2],[211.3,624.67,3.08,6],[261,627.82,3.07,0],
  [267.2,628.27,3.07,1],[286.85,629.75,3.07,7],
  [397,643.33,-.07,4],[408,644.47,-.12,5],[434.7,646.51,.08,8]
];
export const paradeTrees=[[72.9,626.5],[83.3,626.8],[93,627.3],[116.6,629.3],[126.3,630.1],[144.8,632.42],
  [164.4,633.9],[168.37,634.05]];
// Each run of the planted divider ends at a paved cut-through or a row of bays.
export const islands=[[64.89,95.12],[114.22,119.58],[122.49,131.08],[141.7,147.01],[163.6,170.45]];
export const southDoor=[70.145,596.574];
export const approach=[[65.7,611.6],[72.21,612.1],[73.39,596.79],[66.9,596.3]];
export const paradeMap=[
  [approach,'#f9f5ed'],[coffeeLane,'#c6c4bf'],
  [[[63,629],[172,636],[172,642],[63,636]],'#c9c6bd'],
  ...islands.map(([a,b])=>[[[a,section(a)[1]+5.63],[b,section(b)[1]+5.63],bayPoint(b,-2.5),bayPoint(a,-2.5)],'#739064']),
  ...paradeBays.map(([a,n,v,w])=>[[bayPoint(a,v-2.45),bayPoint(a+n*w,v-2.45),bayPoint(a+n*w,v+2.45),bayPoint(a,v+2.45)],'#dedbd1'])
];
// South of Myrtle the trees stand on open ground. The iron boundary
// turns the corner some fourteen metres behind the footway.
export const groveFlats=['w271429720','w271429725','w271429715'];
export const vineBoundary=[[248.6,684.24],[250.97,653.21],[305.56,657.18],[302.32,697.8],[294.29,697.07]];
export const vineWood=[[253.36,639.82],[255.6,639.81],[257.3,639.97],[289.7,642.4],[303.6,643.5],
  [306.71,644.88],vineBoundary[2],vineBoundary[1]];
const woodTrees=[
  [255.1,641.76],[260.88,643.02],[267.26,641.97],[271.44,643.28],[278.6,642.84],[284.07,643.09],
  [287.75,644.38],[293.23,645.38],[298.43,645.16],[303.63,645.84],
  [254.75,646.45],[258.91,647.03],[264.87,646.8],[269.83,648.55],[276.3,646.38],[281.44,647.13],
  [285.4,649.6],[290.81,648.25],[296.1,650.82],[301.27,648.71],[305.27,650.4],
  [255.93,651.67],[262.39,651.03],[266.78,652.16],[273.04,650.82],[277.92,652.72],
  [282.35,652.51],[288.5,653.93],[292.55,652.81],[297.8,654.2],[302.18,654.68],
  [254.76,659.58],[258.23,666.71],[252.27,672.6],[264.94,657.84],[295.02,662.18],
  [299.41,669.13],[302.63,661.77],[295.64,676.56],[301.02,681.02]
].map(([x,z],i)=>[x,z,3,1.02+.144*((i*3)%7),1.55+.135*((i*4)%9)]);
export const myrtleTrees=[
  [-144,558.7],[-128,563.8],[-118,567.8],[-92,576],[-54,609],[-46,612.7],[-39,615],
  [2,598],[10,596],[15,601],[17.45,595.34],[30.68,601.4],[40,603.5],[51.9,605.5],[61.7,606.1],[75.9,607.1],
  [78.47,608.07],[88,607.5],[102.2,608.8],[107.2,610],[131.4,613.2],[142.3,614.4],[151.3,615.1],...paradeTrees,
  [188,634.75],[198.43,635.13],...coffeeTrees,
  [249.5,624.18],[344,647],[351,648],[360,650],[373,652],[390,651],[410,653],[426,656],
  [461,637.8],[472,638.1],[487,639],[522,642.6],[560,644.8],[568,641],[573,633],[587,641],
  [581,664],[589,667],[597,667],[612,640],[619,659],[622,651],[620,668],[625,638],[628,647],
  [628,656],[628,665],[638,640],[637,657],[636,671],[617,675],[577,673],[588,675],[568,668]
].map(([x,z],i)=>{
  if(x>=0&&x<175&&z<637){
    // Spreading, high forks shade the roadway. Preserve the gap over the lawn.
    const large=z<section(x)[1]||x<119;
    return [x,z,3,(large?2.32:1.94)+.165*(i%4),1.86+.14*(i%5)];
  }
  if(x>187&&x<244)return [x,z,3,1.91+.19*(i%3),1.81+.15*(i%4)];
  const mature=x>565;
  return [x,z,2,(mature?1.46:.96)+.16*(i%4),(mature?1.62:1.22)+.19*(i%3)];
}).concat(woodTrees);

// Houses and pedestrian links just outside the original export. OSM way IDs
// are retained so collisions, minimap and the building models use one outline.
const homes=[
  [271735822,525.1,624.9,537.8,625.6,537,637.8,524.4,637],
  [271735823,510.5,638.3,524,639.4,524.9,627.8,511.4,626.7],
  [271735834,537.7,626.9,551.4,627.8,550.6,640.1,536.9,639.2],
  [271735841,551.6,625.6,565,626.4,564.2,638.1,550.8,637.3],
  [271735845,567.4,623.6,579.3,624.6,580.4,611.5,568.5,610.5],
  [271735832,566.6,597.1,578.1,598.1,577.1,611.2,565.5,610.3],
  [446528835,497.6,663.8,488.1,663.1,487.5,670.6,497,671.3],
  [446528847,546.1,658.7,539.2,658.2,538.2,671.1,545.1,671.6],
  [446528876,512.2,666.4,502.1,665.6,501.5,672.7,511.6,673.5]
].map(([id,...p])=>({id:'w'+id,h:8.2,rings:[p]}));
export const eastIds=[...groveFlats,...homes.map(b=>b.id),'w271431975','w271735828','w271735849',
  ...[732,783,793,834,897].map(n=>'w446528'+n)];
export const spur=[[546.7,651.3],[550.8,647.8],[566,646.4],[580,636.2],[591.4,601.7]];
export const crown=[[591.4,601.7],[603.9,638.2],[607.8,658],[617,696]];
export function myrtlePlan(data){
  const paths=[...data.paths,{k:'road',w:10.4,p:west.slice(0,4).flatMap(p=>p.slice(0,2))},
    {k:'road',w:11,p:crown.flat()},{k:'path',w:5,p:walk.flatMap(p=>p.slice(0,2))},{k:'path',w:3.5,p:spur.flat()}];
  const areas=[...data.areas,
    {k:'paving',rings:[vineWood.flat()]},
    {k:'paving',rings:[approach.flat()]},
    {k:'paving',rings:[[54,620,66,620,54.55,755,42.2,755]]},
    {k:'paving',rings:[[-44,598,-36,587,-20,595,-14,608,-31,599.4]]},
    {k:'paving',rings:[receptionPaving.flat()]},
    ...roads.map(r=>({k:'paving',rings:[[
    ...r.flatMap(([x,z,,,n])=>[x,z-n]),...r.slice().reverse().flatMap(([x,z,,,,s])=>[x,z+s])]]})),
    {k:'paving',rings:[[57,621,180,630,178,650,58,652]]}];
  return {...data,areas,paths,buildings:[...data.buildings,...homes.filter(h=>!data.buildings.some(b=>b.id===h.id))]};
}
