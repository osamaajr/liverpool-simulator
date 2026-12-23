// Station zero is the northern Car Park 18 turn. Distances increase
// towards Brownlow Hill and positive offsets run towards the labs.
const axis=[[141.7,-174.5],[202,-87.7],[225.4,-52.6],[264,15],[266.1,21.1],[267.2,29.8]];
const legs=axis.slice(1).map(([X,Z],i)=>{
  const [x,z]=axis[i],len=Math.hypot(X-x,Z-z);
  return {x,z,len,dx:(X-x)/len,dz:(Z-z)/len};
});
export const northEnd=-legs[0].len,bend=legs[1].len,corner=bend+legs[2].len;
export const hillEnd=corner+legs[3].len;
const stations=[northEnd,0,bend,corner,hillEnd];
const width=s=>4+.118*Math.min(1,Math.max(0,(s-corner+9)/12));

// Replace the polyline corners with tangent arcs. The last point and
// normal match the existing Brownlow Hill junction exactly.
export function crownPoint(s,d=0){
  let i=0;
  while(i<3 && s>stations[i+1])i++;
  const L=legs[i],t=s-stations[i];
  let x=L.x+t*L.dx,z=L.z+t*L.dz,dx=L.dx,dz=L.dz;
  for(let k=1;k<=2;k++){
    const r=7,u=(s-stations[k]+r)/(2*r);
    if(u<0||u>1)continue;
    const a=legs[k-1],b=legs[k],v=1-u;
    x=b.x+r*(u*u*b.dx-v*v*a.dx);
    z=b.z+r*(u*u*b.dz-v*v*a.dz);
    dx=v*a.dx+u*b.dx;dz=v*a.dz+u*b.dz;
  }
  if(s>=hillEnd){
    const {x,z,dx,dz}=legs[4],u=s-hillEnd;
    return [x+u*dx+d*dz,z+u*dz-d*dx];
  }
  if(s>corner-7){
    const a=legs[2],b=legs[4],length=hillEnd-corner+7,t=(s-corner+7)/length,u=1-t;
    // Match the outgoing tangent at the first section of Brownlow Hill.
    const curve=(start,end,m,n)=>[
      start+(end-start)*t*t*(3-2*t)+length*t*u*(u*m-t*n),
      6*t*u*(end-start)/length+u*(1-3*t)*m+t*(3*t-2)*n
    ];
    [x,dx]=curve(264-7*a.dx,b.x,a.dx,b.dx);
    [z,dz]=curve(15-7*a.dz,b.z,a.dz,b.dz);
  }
  // The straight OSM chord leaves under half a metre by the corner
  // of the theatre. Ease west into the wide verge by the opposite lot.
  if(s>35&&s<77)d-=1.8*Math.sin(Math.PI*(s-35)/42)**2;
  const f=d/Math.hypot(dx,dz);
  return [x+f*dz,z-f*dx];
}
export const kerb=(s,side=1,extra=0)=>crownPoint(s,side*(width(s)+extra));
export function edge(a,b,side=1,extra=0){
  return stationsBetween(a,b).map(s=>kerb(s,side,extra));
}
// The gates are set back from the street, so each flared mouth is
// offset along the kerb from the centre of its barrier.
export const gates=[
  {a:-2.25,b:12.45,at:[220.7,-83.09],to:[235.86,-79.45]},
  {a:bend-7.65,b:bend+1.22,at:[229.96,-62.92],to:[235.86,-79.45]}
];
export const loading={a:bend+60.44,b:bend+70.38};
export const itEntry={a:bend+54.7,b:bend+62.5};
export const parkingEntry={a:bend-2.69,b:bend+5.26};
export const cuts=[...gates,loading],westCuts=[parkingEntry,itEntry];
const breaks=[...cuts,...westCuts].flatMap(({a,b})=>[a-1,a,b,b+1]);
export function stationsBetween(a,b){
  if(b<a)return stationsBetween(b,a).reverse();
  const out=[a,b,...breaks.filter(x=>x>a&&x<b)];
  if(a<hillEnd&&b>hillEnd)out.push(hillEnd);
  for(let t=Math.floor(a)+1;t<b;t++)out.push(t);
  return out.sort((x,y)=>x-y);
}
export const walkEnd=hillEnd+2.76;
export const crownSides=[-1,1].map(side=>[
  ...edge(northEnd,walkEnd,side),...edge(walkEnd,northEnd,side,2.82)]);
export const crownLane=[...edge(northEnd,hillEnd),...edge(hillEnd,northEnd,-1)];
