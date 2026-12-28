import {chatham,mouth} from './chatham-lane-plan.js';

// Environment Agency 1 m composite DTM, SJ 360 903 (© Environment Agency
// 2022, Open Government Licence v3). Cross sections rounded to remove
// kerbs and parked cars. Blend the ends into the level campus model.
// Station south, east gutter, gate island, west gutter. The row of bays
// is nearly level even where the drive is still falling towards it.
export const section=[
  [8.6,.038,.038,.038],[10.6,-.057,-.065,-.044],
  [12.7,-.109,-.115,-.088],[14,-.162,-.15,-.116],
  [18,-.392,-.364,-.312],[22.3,-.64,-.619,-.521],
  [24.9,-.762,-.668,-.564],[27.6,-.819,-.688,-.603],
  [32,-.819,-.707,-.619],[57.32,-.819,-.707,-.619],
  [62.9,-.819,-.707,-.619],[65,-.732,-.635,-.53],
  [68.5,-.34,-.298,-.205],[71.4,.041,.041,.041]
];
export const lip=section[0][0],end=section.at(-1)[0],recess=-.819;
const {east,west}=mouth,centre=1.36,back=-7.7;
export const laneCut={ring:[[lip,east],[mouth.end,east],[mouth.end,back],
  [end,back],[end,west],[lip,west]].map(p=>chatham.xy(...p))};
const c=Math.cos(chatham.angle),s=Math.sin(chatham.angle);
export const station=(x,z)=>[(x-245.3)*c-(z-32)*s,(x-245.3)*s+(z-32)*c];

// Give the lowered triangles priority over the flat campus underneath.
// The raised walk and its outer edge are separate from the road.
export function inLane(x,z){
  if(x<233||x>253||z<39||z>105)return false;
  const [u,v]=station(x,z);
  return u>=lip&&u<=end&&v<=west&&v>=(u<mouth.end?east:back);
}
const mix=(a,b,t)=>a+(b-a)*t;
export function grade(u,v){
  let j=1;
  while(j<section.length-1&&section[j][0]<u)j++;
  const a=section[j-1],b=section[j],t=Math.max(0,Math.min(1,(u-a[0])/(b[0]-a[0])));
  const y=i=>mix(a[i],b[i],t);
  if(v<east&&u>=mouth.end&&u<27.6)return mix(recess,y(1),Math.max(0,(v+3.52)/(east+3.52)));
  if(v<=east)return y(1);
  return v<centre?mix(y(1),y(2),(v-east)/(centre-east)):mix(y(2),y(3),(v-centre)/(west-centre));
}

// Make the wearing course and the walk / tyre contacts from identical
// triangles. Never interpolate across the ledge at the cycle doors.
export function laneSurface(T,walks,type){
  const xyz=[],uv=[],indices=[];
  const finish=type==='soil'?'mulch':type==='asphalt'?'asphalt':'stone';
  function strip(a,b,l,r,h=0){
    const start=xyz.length/3;
    for(const u of [a,b])for(const v of [l,r]){
      const [x,z]=chatham.xy(u,v);
      const y=grade(u,v)+h;
      xyz.push(x,y,z);
      if(type==='asphalt')uv.push(x*.22,-z*.22);
      else uv.push(u,-v);
    }
    const p=i=>xyz.slice((start+i)*3,(start+i)*3+3);
    for(const [i,j,k] of [[0,1,2],[2,1,3]]){
      indices.push(start+i,start+j,start+k);
      walks.triangle(p(i),p(j),p(k),false,finish);
    }
  }
  // Only the narrow strip between the two kerbs is planted. Return
  // its edges to the paving at each end of the bank.
  if(type==='soil'){
    for(const [a,b] of [[12.9,14],[14,18],[18,21.99]])
      strip(a,b,-3.5,-1.76,.082);
  }
  const rows=[...section.map(r=>r[0]),26.92].sort((a,b)=>a-b);
  for(let j=1;j<rows.length;j++){
    const a=rows[j-1],b=rows[j],parking=a>=26.92&&a<57.32;
    if(type===(a<62.9?'asphalt':'court')){
      strip(a,b,east,centre);strip(a,b,centre,west);
    }
    if(a<mouth.end)continue;
    if(type==='check'){
      strip(a,b,back,parking?-6.24:-3.52,.018);
      if(!parking)strip(a,b,-3.52,east,.018);
    }
    if(parking&&type==='asphalt'){
      strip(a,b,-6.24,-3.52);strip(a,b,-3.52,east);
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setIndex(indices);g.computeVertexNormals();
  return g;
}
