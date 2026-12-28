import {line} from './exterior.js';
import {hillFront,newtonCentre} from './brownlow-plan.js';
import {road} from './pembroke-plan.js';
import {northEnd,southEnd,point,spine} from './newton-plan.js';

// Distances south from the end of the turn off Pembroke Place. Lose the
// skew of that junction gradually so the two cross sections meet exactly.
export const approachLength=38.9;
export function approach(u,e=0){
  const t=u/approachLength;
  const a=road(-224.4+e,9.2),b=point(northEnd,e);
  return a.map((v,i)=>v+(b[i]-v)*t);
}
export const dock=[-197.2,-195.4,-179.8,-177.9];
export function recess(z){
  const [a,b,c,d]=dock;
  return .24*Math.max(0,Math.min(1,(z-a)/(b-a),(d-z)/(d-c)));
}
export function newtonKerb(z,side){
  return side*3.34+(side>0?recess(z):0);
}
export function verge(a,b,side){
  const knots=[...spine.map(p=>p[1]),...dock].filter(z=>z>a&&z<b).sort((x,y)=>x-y);
  return [a,...knots,b].map(z=>point(z,newtonKerb(z,side)));
}

// The six short speed tables have pairs of triangles on the approach
// side of each lane. Keep the four corners square to the carriageway.
const crossSection=(z,k)=>(e,d)=>point(z+d-k*e,e);
export const tables=[
  (e,d)=>approach(14.3+d-.215*e,e),
  crossSection(-175.65,.109),crossSection(-124.45,.109),
  crossSection(-70.54,.154),crossSection(-4.66,.116),
  (e,d)=>hillFront.xy(newtonCentre(-20.38+d)+e,-20.38+d)
];
export function newtonWalks(walks,city){
  for(const side of [-1,1]){
    // The school approach meets the street at an angle. A single run
    // gives both sides of the bend the same mitre, UVs and walking plane.
    const start=[0,5,12,23,27,30,33,35].map(u=>approach(u,side*3.34));
    const options={...city,road:.059,base:.036};
    const north=verge(northEnd,side<0?-96.02:-97.04,side);
    walks.add([...start,...north],-side,{...options,startTaper:2.35,
      drop:(_,z)=>side<0?Math.max(.08,Math.min(1,(Math.abs(z+220.3)-1.52)/1.27)):
        Math.max(.09,Math.min(1,(Math.abs(z+202.4)-2.33)/.88))});
    const south=side<0?verge(-87.85,southEnd,side):verge(-89,26.18,side);
    walks.add(south,-side,options);
  }
}

// North of the original Great Newton Street mesh. Keep the loading access
// between the two school buildings and the flats clear on both pavements.
export function schoolApproach({m,p,unit,solid,mat}){
  const {fill,mark,edge}=p;
  const {box,rod,post,face,local}=m;
  const q=approach,L=approachLength,yellow=0xe3bd5c,white=0xe7e3d7,dark=0x373739;
  const band=(a,b,l,r,mat,y,c)=>fill([q(a,l),q(a,r),q(b,r),q(b,l)],mat,y,c,1.68);
  m.matrix.identity();
  band(0,L,-6.3,6.3,p.flags,.044,0xd9d6cd);
  band(0,L,-3.49,3.49,p.tar,.055,0xeeeef0);
  for(const s of [-1,1]){
    edge([q(0,s*3.44),q(L,s*3.44)],.198,.077);
    for(const e of [3.14,2.953])mark(q(0,e*s),q(L,e*s),.083,yellow,.071);
    band(1.43,3.48,3.26*s,2.82*s,p.tar,.062,0xb9b5b1);
    for(const a of [2.12,4.94,18.65,24.15,36.68]){
      const e=s*2.68;
      band(a,a+.42,e-.14,e+.14,p.paint,.078,0x403f3d);
      for(let i=0;i<6;i++)mark(q(a+.045+i*.067,e-.11),q(a+.045+i*.067,e+.11),.026,0x737472,.087);
    }
  }
  // Two different pedestrian crossovers. The west alley has a stone
  // threshold and posts, the eastern opening turns into the service yard.
  band(29.65,34.17,-8.1,-3.6,p.setts,.059,0xb5af9f);
  for(const u of [29.63,34.21])mark(q(u,-3.59),q(u,-7.26),.121,0xb6ac9c,.074);
  band(18.4,25.15,-2.23,.12,p.tar,.061,0xd0cdcb);
  band(26.4,28.37,.19,2.84,p.tar,.063,0xc5c2be);
  band(3.6,6.1,-2.31,1.83,p.tar,.062,0xd8d7d3);
  for(const u of [3.55,8.11,18.51,23.1,33.6])mark(q(u,0),q(u+2.16,0),.105,white,.079);
  mark(q(.23,-3.17),q(.23,.02),.211,white,.075);
  mark(q(.23,0),q(3.58,0),.102,white,.079);
  fill([point(-205.32,3.4),point(-205.32,8.45),point(-199.55,8.45),point(-199.55,3.4)],p.tar,.065,0xbbb9b6);
  for(const z of [-205.35,-199.56]){
    mark(point(z,3.28),point(z,7.97),.128,0xb8b0a8,.08);
    for(const k of [.29,.47])mark(point(z+(z< -203?k:-k),3.52),point(z+(z< -203?k:-k),7.85),.083,yellow,.084);
  }
  m.finish('Great Newton Street · school approach, crossings and ironwork');

  const axis=line(q(0,0),q(L,0));
  for(const [u,side] of [[9.61,-1],[34.91,-1]]){
    unit(q(u,3.56*side),axis.angle);
    post(0,3.88,0,.073,7.52,0x606569);
    post(0,.63,0,.105,1.06,dark);
    rod(0,7.55,0,0,7.78,-.52,.059,dark);
    box(0,7.78,-.77,.305,.104,.692,dark);
    box(0,7.718,-.807,.246,.025,.546,0xe9e2c8);
    solid(0,0,.182,.182,7.83);
  }
  for(const u of [30,33.78]){
    unit(q(u,-4.56));post(0,.56,0,.076,1.03,0x323237);post(0,.937,0,.079,.077,0xc9c9bb);
    solid(0,0,.15,.15,1.06);
  }
  unit(q(26.4,-3.43),axis.angle);
  post(0,1.297,0,.042,2.47,0x5b6062);
  local(0,0,Math.PI,()=>{
    box(0,2.22,0,.523,.452,.036,dark);
    face(0,2.22,.026,.5,.423,mat.art.parking);
  });
  solid(0,0,.09,.09,2.5);
  m.finish('Great Newton Street · pavement poles and alley bollards',165);
}
