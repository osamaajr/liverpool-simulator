import {road} from './pembroke-plan.js';
import {derby,signal as C,drop,exit,corner,split,busBays,northBays,taxiBay} from './west-derby-plan.js';

// Fine strips follow the same ground mesh as the rest of Pembroke Place.
// Offsets are across the street, so the islands and the kerbs stay parallel
// even through the two bends on the approach to Low Hill.
export function derbySurface(m,mat,{patch,ribbon,stripe}){
  const white=0xf1ede7,stone=0xb8b2a9,yellow=0xe8bc56,grey=0x565559;
  const band=(a,b,d,w,c=white,y=.053)=>patch(derby,a,b,d-w/2,d+w/2,y,c);
  const mark=(a,b,c,d,w=.113,t=white,y=.055)=>stripe(derby(a,b),derby(c,d),w,t,y);
  const dash=(a,b,d,len=2.91,period=5.98,w=.11,col=white)=>{
    for(let u=a;u<b-.12;u+=period)band(u,Math.min(u+len,b),d,w,col);
  };
  // Blend the resurfaced approach into the darker Low Hill carriageway.
  patch(derby,0,corner,-5.56,5.56,.018,0xd8dbe5,mat.asphalt);
  const tones=[0xd4d7e0,0xd0d2dc,0xccced7,0xc8cad2,0xc4c6cd,0xc0c1c9,0xbcbcc4,0xb8b9bf];
  const station=i=>corner+(split-corner)*i/tones.length;
  tones.forEach((t,i)=>patch(derby,station(i),station(i+1),-5.56,5.56,.018,t,mat.asphalt));
  for(const s of [-1,1]){
    patch(derby,0,split,5.5*s,9.1*s,.031,0xf2efea,mat.flags);
    for(const [a,b] of s<0?[[0,4.1],[13.8,C-2],[C+2,drop-1.77],[drop+9.22,exit-9.24],[exit+1.84,split]]:
        [[31.5,C-2],[C+2,split]]){
      band(a,b,s*5.49,.384,grey,.046);
      m.walks?.run(derby,a,b,s*5.45,s,{road:.018,width:2.48,base:.026,rise:.117});
    }
    for(const [a,b] of s<0?[[northBays[1][1],C-20.28],[exit+2,143.7],[174.5,split]]:
      [[31.5,C-20.28],[C+20.28,100.97],[139.2,142.41]]){
      for(const k of [5.217,5.376])band(a,b,s*k,.082,yellow);
      for(let u=a+1;u<b-.23;u+=3.21)for(const x of [u,u+.17])
        mark(x,5.43*s,x,5.67*s,.075,yellow,.07);
    }
    for(const u of [2.39,16.04,37.21,57.3,95.11,112.83,141.42,177.51]){
      if(s<0?u===95.11:u<31.5)continue;
      band(u-.285,u+.285,s*5.175,.344,0x232428,.066);
      for(let j=-4;j<=4;j++)band(u+j*.059-.013,u+j*.059+.013,s*5.175,.318,0x777777,.071);
    }
    for(const u of [15,54,78.34,103.17,145.45,171.7]){
      if(s>0&&u===15)continue;
      const v=s*(u===15?6.63:8.32);
      band(u-.42,u+.42,v,.612,0x49494a,.045);
      band(u-.376,u+.376,v,.535,0x888784,.049);
      for(let j=-3;j<=3;j++)band(u+j*.105-.007,u+j*.105+.007,v,.48,0x4e4d50,.054);
    }
  }
  // Cubic kerb returns end on the tangent of each side street. The paved
  // crossing of the driveway sits above both adjoining terrain strips.
  function mouth(at,l,r,a,b,da,db,colour){
    const pt=(k,t,off=0)=>{
      const u=k<0?l:r,A=at(u,5.49+off),B=at(u-k*2.16,5.49+off),D=k<0?a:b;
      const [dx,dz]=k<0?da:db,v=1-t;
      const X=D[0]-k*dz*off,Z=D[1]+k*dx*off;
      return [X,Z].map((p,i)=>A[i]*v*v*v+3*B[i]*t*v*v+3*(p-1.9*[dx,dz][i])*t*t*v+p*t*t*t);
    };
    for(let j=0;j<12;j++){
      const edge=n=>t=>{const A=pt(-1,t),B=pt(1,t);return A.map((x,i)=>x+(B[i]-x)*n/12)};
      ribbon(edge(j),edge(j+1),15,.052,colour,mat.asphalt);
    }
    for(const side of [-1,1]){
      const edge=d=>t=>pt(side,t,d);
      ribbon(edge(-.084),edge(.163),16,.063,stone);
      for(const v of [-.26,-.43])ribbon(edge(v-.04),edge(v+.04),16,.067,yellow);
    }
  }
  mouth(road,101.74,111.19,[102.82,-207.22],[108.47,-207.82],[.111,.994],[.111,.994],0xd0cfd2);
  // Clatterbridge delivery apron, taxi loop on West Derby Street.
  patch(derby,4.03,13.87,-5.48,-11.37,.047,0xc6c8ca,mat.asphalt);
  for(let j=0;j<7;j++)mark(4.32+j*1.38,-5.58,5.04+j*1.38,-5.58,.122);
  for(const [a,b,k] of [[drop-1.75,drop+9.22,1],[exit-9.24,exit+1.84,-1]]){
    const mid=(a+b)/2;
    const drive=(u,d)=>derby(mid+u*(1-.53*Math.min(1,(-5.5-d)/3.41))+k*(-5.5-d)*.47,d);
    patch(drive,-5.47,5.47,-5.46,-9.35,.047,0xc1c1c6,mat.asphalt);
    for(const side of [-1,1]){
      patch(drive,side*5.39,side*5.62,-5.49,-9.12,.069,stone);
      patch(drive,side*5.61,side*6.67,-6.07,-7.61,.072,0xdbbcb1,mat.crossDecals,mat.crossArt.tactile);
    }
    if(k<0){
      for(const d of [-5.62,-5.97])for(let i=0;i<11;i++)mark(a+.14+i*.99,d,a+.74+i*.99,d,.112,white,.072);
      mark(mid-.56,-7.34,mid+.92,-7.34,.096);
      for(const s of [-1,1])mark(mid+s*.74+.18,-7.34,mid+.18,-6.27,.09);
    }
  }
  dash(.97,59.9,0);
  dash(C+20.33,split,0);
  // Pairs of stub marks delineate the short parking bays. The centre of
  // the crossing and the ambulance entrance are kept completely clear.
  for(const [a,b,s] of [...northBays.map(([l,r])=>[l,r,-1]),[101.15,taxiBay[0]-.16,1]]){
    dash(a,b,s*3.32,.62,1.23,.08);
    for(const u of [a,b])if(u>0)mark(u,s*3.32,u,s*5.37,.087);
  }
  const [ta,tb]=taxiBay;
  dash(ta,tb,3.1,1.16,2.11,.108,yellow);
  for(const u of [ta,tb])mark(u,3.1,u,5.36,.113,yellow);
  band(ta,tb,5.26,.213,yellow);
  patch(derby,138.22,133.86,4.95,3.29,.056,yellow,mat.decals,mat.art.taxis);
  for(const s of [-1,1]){
    patch(derby,C-2.044,C+2.044,s*5.41,s*7.18,.065,0xe0b3a0,mat.crossDecals,mat.crossArt.tactile);
    for(let j=0;j<20;j++)mark(C+s*1.81,-5.32+j*.552,C+s*1.81,-5.16+j*.552);
    band(C+3.9*s-.124,C+3.9*s+.124,s*2.625,5.25);
    for(const off of [-5.04,0,5.04]){
      const at=i=>[C+s*(4.05+i*2),off+(i%2?.312:-.312)];
      for(let i=0;i<8;i++)mark(...at(i),...at(i+1));
    }
  }
  for(const {a,b,letter,side:s} of busBays){
    band(a,b,5.17*s,.461,grey,.044);
    band(a,b,5.26*s,.24,yellow,.051);
    dash(a,b,2.71*s,1.31,2.98,.109,yellow);
    for(const u of [a,b])mark(u,2.71*s,u,5.28*s,.112,yellow);
    patch(derby,letter+3.46*s,letter-3.46*s,4.93*s,3.14*s,.055,yellow,mat.decals,mat.art.bus);
  }
  // The second eastbound lane opens at the end of the north bus cage.
  dash(174.73,split,-2.78,1.57,2.99,.108);
  for(const d of [-4.07,-1.46]){
    band(177.91,182.04,d,.17);
    for(const s of [-1,1])mark(180.53,d+s*.55,182.1,d,.182);
  }
  mark(179.15,-1.46,180.18,-.49,.17);
  mark(180.18,-.49,179.94,-1.17,.158);
  mark(180.18,-.49,179.4,-.57,.158);
  m.finish('West Derby Street · Crown Street, the Royal and bus bays',238);
}
